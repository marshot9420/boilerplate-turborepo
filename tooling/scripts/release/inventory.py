"""Read only reviewed blobs, never a recursive copy of a developer's checkout."""
import hashlib
import io
import json
import posixpath
import re
import subprocess
import unicodedata
from urllib.parse import unquote, urlsplit

POLICY = "tooling/scripts/config/release-files.json"
EXAMPLES = {".env.example", ".env.test.example", ".env.e2e.example"}
FORBIDDEN = {".git", ".aws", ".ssh", ".auth", ".npmrc", "node_modules", "dist", ".turbo",
             ".vercel", ".next", "out", "build", "storybook-static", "coverage", "test-results",
             "playwright-report", "__pycache__", "secrets", ".ds_store"}
SECRET = re.compile(
    rb"-----BEGIN (?:[A-Z0-9 ]* )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|sk_live_|rk_live_|"
    rb"xox[baprs]-|sk-proj-)[a-zA-Z0-9_-]{16,}|AKIA[A-Z0-9]{16}|AIza[0-9A-Za-z_-]{35}|"
    rb"postgres(?:ql)?://[^/\s:@]+:[^/\s@]+@(?!(?:localhost|127\.0\.0\.1)[:/])"
    rb"[A-Za-z0-9.-]+\.[A-Za-z]{2,}[:/]"
)
MAX_FILE = 8 * 1024 * 1024
MAX_TOTAL = 96 * 1024 * 1024


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def git(*args, stdin=None):
    result = subprocess.run(["git", *args], input=stdin, capture_output=True)
    require(result.returncode == 0, "Git read failed. Run from a clean repository root.")
    return result.stdout


def safe_path(name):
    parts = name.split("/")
    for part in parts:
        require(part not in {"", ".", ".."} and not part.endswith((".", " "))
                and not re.search(r'[\x00-\x1f<>:"\\|?*\x7f]', part), "Unsafe archive path")
        require(part.casefold() not in FORBIDDEN, "Forbidden archive path")
        require(not re.search(r"(^\.env|\.local(?:\.|$)|\.(?:key|pem|p12|pfx|log|pyc)$)", part, re.I)
                or name in EXAMPLES | {".claude/settings.local.example.json", "CLAUDE.local.example.md"},
                "Private configuration in archive")


def check_names(names):
    seen = set()
    for name in names:
        safe_path(name)
        normalized = unicodedata.normalize("NFC", name).casefold()
        require(normalized not in seen, "Duplicate or colliding path")
        seen.add(normalized)
    for name in seen:
        parts = name.split("/")
        require(not any("/".join(parts[:i]) in seen for i in range(1, len(parts))),
                "File shadows a directory")


def include(name, policy):
    if name in policy["exclude"] or any(name.startswith(d + "/") for d in policy["excludeDirectories"]):
        return False
    if name in policy["include"]:
        return True
    if re.fullmatch(r"packages/database/prisma/migrations/\d{14}_[a-z0-9_]+/migration.sql", name):
        return True
    for root in policy["sourceRoots"]:
        if name.startswith(root + "/") and re.fullmatch(
                r"(?:[a-zA-Z0-9_@().\[\]-]+/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:tsx?|css|svg)",
                name[len(root) + 1:]):
            return True
    raise ValueError("Unclassified source path: " + name)


def read_commit(commit):
    require(re.fullmatch(r"[0-9a-f]{40}", commit), "Full commit SHA required")
    require(git("rev-parse", "HEAD").decode().strip() == commit, "Commit differs from HEAD")
    require(not git("status", "--porcelain=v1", "-z"), "Commit or move pending changes first")
    entries = {}
    for line in git("ls-tree", "-rlz", commit).split(b"\0")[:-1]:
        header, path = line.split(b"\t", 1)
        mode, kind, oid, length = header.split()
        require(kind == b"blob" and mode in {b"100644", b"100755"}, "Links and submodules prohibited")
        entries[path.decode("utf-8")] = (oid, int(length))
    check_names(entries)
    policy = json.loads(git("show", commit + ":" + POLICY))
    selected = {k: v for k, v in entries.items() if include(k, policy)}
    require(all(size <= MAX_FILE for _, size in selected.values())
            and sum(s for _, s in selected.values()) < MAX_TOTAL, "Archive input too large")
    source = io.BytesIO(git("cat-file", "--batch", stdin=b"".join(k + b"\n" for k, _ in selected.values())))
    files = {}
    for name, (oid, size) in selected.items():
        require(source.readline().split() == [oid, b"blob", str(size).encode()], "Bad blob")
        files[name] = source.read(size)
        require(source.read(1) == b"\n", "Short blob")
    # The seller's GitHub account must never own a buyer's repository.
    files[".github/CODEOWNERS"] = b"# Set an independent reviewer with write access in this repository.\n"
    return files


def validate_contents(files):
    check_names(files)
    policy = json.loads(files[POLICY])
    required = set(policy["include"]) | EXAMPLES | {
        "LICENSE", "PURCHASE_TERMS.md", "THIRD_PARTY_NOTICES.md", "pnpm-lock.yaml",
        "packages/database/prisma/schema.prisma", ".github/CODEOWNERS", "README.md",
    }
    require(required <= set(files), "Missing reviewed files: " + ", ".join(sorted(required - files.keys())))
    require(any(n.endswith("/migration.sql") for n in files), "Missing migrations")
    for name, data in files.items():
        require(name in {".github/CODEOWNERS", "PURCHASE_TERMS.md"} or include(name, policy),
                "Unexpected excluded content")
        require(not SECRET.search(data), "Possible credential in " + name)
        require(b"\x00" not in data, "Unexpected binary content in " + name)
    require(set(policy["noticeInputs"]) == {"third-party/packages.tsv", "third-party/direct-licenses.txt",
                                           "pnpm-lock.yaml"}, "Incomplete license review")
    for name, expected in policy["noticeInputs"].items():
        require(digest(files[name]) == expected, "Refresh license inventory and review " + name)
    locked = files["pnpm-lock.yaml"].decode().split("\npackages:\n", 1)[-1].split("\nsnapshots:", 1)[0]
    packages = set(re.findall(r"^  '?([^' \n]+)'?:\s*$", locked, re.M))
    rows = [s.split("\t") for s in files["third-party/packages.tsv"].decode().splitlines()[1:]]
    require(packages and len(rows) == len(packages) and {r[0] for r in rows} == packages
            and all(len(row) == 4 and row[1].lower() not in {"", "unknown", "unlicensed"} for row in rows),
            "Unreviewed packages in license inventory")
    check_links(files)


def check_links(files):
    documents = {}
    for name, data in files.items():
        if name.lower().endswith(".md"):
            documents[name] = re.sub(r"^```.*?^```[ \t]*$", "", data.decode("utf-8"), flags=re.S | re.M)
    directories = {n[:i] for n in files for i, char in enumerate(n) if char == "/"}
    for name, body in documents.items():
        for link in re.findall(r"(?:\]\(|^\[[^\]]+\]:\s*)<?([^\s)>]+)", body, flags=re.M):
            url = urlsplit(link)
            if url.scheme in {"http", "https", "mailto", "tel"} or url.netloc:
                continue
            path = unquote(url.path)
            if path.startswith("/"):
                target = posixpath.normpath(path.lstrip("/"))
            elif path:
                target = posixpath.normpath(posixpath.join(posixpath.dirname(name), path))
            else:
                target = name
            require(target in files or target in directories or target == ".", "Broken document link in " + name + " to " + target)
            if url.fragment and target in documents:
                headings = re.findall(r"^#+[ \t]+(.+?)\s*$", documents[target], flags=re.M)
                anchors = {re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings}
                require(unquote(url.fragment) in anchors, "Broken heading in " + name + " to " + target)
