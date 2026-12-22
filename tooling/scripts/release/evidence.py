"""Check seller decisions and match independent evidence to the exact candidate."""
import datetime as dt
import json
import re

from inventory import digest, require

FIELDS = {
    "rightsHolder": "권리자",
    "supportPeriod": "지원 기간",
    "supportScope": "지원 범위와 제외 항목",
    "responseTime": "응답 기준",
    "updates": "수정과 업데이트",
    "cancellationRefund": "취소와 환불",
}
REVIEWS = {"rightsReviewed", "noticesReviewed", "termsApproved"}
MANUAL = ("google", "naver", "kakao", "kakaoOptionalConsent", "cancellationAndState",
          "emailConflict", "session", "roles", "crud", "privateInquiries", "redeployment", "consoleMail", "logs")


def terms_document(terms):
    if terms is None:
        return "# 검증 전용 미리보기\n\n권리자 및 판매 조건이 확정되지 않았습니다. 판매·납품용이 아닙니다.\n".encode()
    require(set(terms) == FIELDS.keys() | REVIEWS, "Check the seller terms template")
    lines = ["# 구매 조건", "", "소스의 이용 범위는 [이용허락](LICENSE)을 확인하세요.", ""]
    for key, title in FIELDS.items():
        value = terms[key]
        require(isinstance(value, str) and 0 < len(value.strip()) <= 1500
                and not re.search(r"미정|미확정|추후|입력하세요|TODO|TBD|placeholder|^[-?.\s]+$|[\r\n<>]", value, re.I),
                "Unconfirmed seller field: " + key)
        lines.append(f"- **{title}** {value.strip()}")
    require(all(terms[k] is True for k in REVIEWS), "Seller approval or license review missing")
    return ("\n".join(lines) + "\n").encode()


def attestation_template(manifest, archive_hash, deployments=None):
    return {
        "commit": manifest["sourceCommit"],
        "archiveSha256": archive_hash,
        "web": (deployments or {}).get("web", ""),
        "admin": (deployments or {}).get("admin", ""),
        "reviewReference": "",
        "checks": {key: False for key in MANUAL},
    }


def validate_evidence(folder, manifest, archive_hash):
    def read(name):
        path = folder / (name + ".json")
        require(path.is_file() and not path.is_symlink(), "Missing evidence: " + name)
        data = json.loads(path.read_bytes())
        require(data["commit"] == manifest["sourceCommit"], "Mismatched commit in " + name)
        return data

    for system in ("darwin", "linux"):
        run = read(system)
        require(run["archiveSha256"] == archive_hash and run["system"] == system
                and run["passed"] is True, "Unverified archive on " + system)
    audit = read("dependency-audit")
    require(audit["passed"] is True and audit["lockfileSha256"] == manifest["lockfileSha256"]
            and audit["policySha256"] == manifest["files"]["tooling/scripts/config/audit-exceptions.json"]
            and audit["pnpm"] == manifest["pnpm"], "Mismatched dependency audit")
    deployed = read("deployments")
    require(deployed["target"] == "staging" and deployed["lockfileSha256"] == manifest["lockfileSha256"]
            and deployed["web"] != deployed["admin"] and str(deployed["run"]).isdigit()
            and all(re.fullmatch("dpl_[A-Za-z0-9]+", deployed[app]) for app in ("web", "admin")),
            "Unverified staging deployment")
    manual = read("acceptance")
    require(manual["archiveSha256"] == archive_hash and manual["web"] == deployed["web"]
            and manual["admin"] == deployed["admin"] and manual["reviewReference"].strip()
            and all(manual["checks"].get(key) is True for key in MANUAL),
            "Manual acceptance missing or different deployments")
    return {p: digest((folder / (p + ".json")).read_bytes()) for p in manifest["evidence"]}


def check_exceptions(payload):
    today = dt.datetime.now(dt.timezone.utc).date()
    for item in json.loads(payload)["exceptions"]:
        require(dt.date.fromisoformat(item["expiresOn"]) > today, "Audit exception expired")
