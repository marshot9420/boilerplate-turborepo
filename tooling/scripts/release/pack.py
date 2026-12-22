"""Create a reproducible, uncompressed source ZIP from a clean, pinned Git commit."""
import argparse
import io
import json
import os
import re
import stat
import sys
import tempfile
import zipfile
from pathlib import Path

from evidence import attestation_template, check_exceptions, terms_document, validate_evidence
from inventory import MAX_FILE, MAX_TOTAL, check_names, digest, read_commit, require, validate_contents

MANIFEST = "RELEASE_MANIFEST.json"
PROOF = ["darwin", "linux", "dependency-audit", "deployments", "acceptance"]


def encode(value):
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2) + "\n").encode()


def package(files, version, commit, terms):
    require(re.fullmatch(r"\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?", version), "Invalid release version")
    files = {**files, "PURCHASE_TERMS.md": terms_document(terms)}
    validate_contents(files)
    data = {
        "sourceCommit": commit,
        "version": version,
        "preview": terms is None,
        "node": files[".nvmrc"].decode().strip(),
        "pnpm": json.loads(files["package.json"])["packageManager"],
        "targetSystems": ["darwin", "linux"],
        "lockfileSha256": digest(files["pnpm-lock.yaml"]),
        "evidence": {key: f"{commit}/{version}/{key}.json" for key in PROOF},
        "files": {name: digest(content) for name, content in files.items()},
    }
    files[MANIFEST] = encode(data)
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        for name, content in sorted(files.items()):
            info = zipfile.ZipInfo(name)
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            archive.writestr(info, content)
    return data, output.getvalue()


def inspect_archive(payload):
    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        check_names(archive.namelist())
        require(sum(i.file_size for i in archive.infolist()) <= MAX_TOTAL, "ZIP exceeds limit")
        for item in archive.infolist():
            require(stat.S_ISREG(item.external_attr >> 16) and item.file_size <= MAX_FILE
                    and item.compress_type == zipfile.ZIP_STORED, "Unsupported ZIP entry")
        files = {name: archive.read(name) for name in archive.namelist()}
    data = json.loads(files.pop(MANIFEST))
    require(data["files"] == {k: digest(v) for k, v in files.items()}, "Archive hashes differ")
    validate_contents(files)
    return data, files


def verify(path, extract):
    require(path.stat().st_size <= MAX_TOTAL * 2, "Archive too large")
    payload = path.read_bytes()
    expected = checksum(path.name, payload)
    require(Path(str(path) + ".sha256").read_bytes() == expected, "Archive checksum mismatch")
    data, files = inspect_archive(payload)
    if extract:
        extract.mkdir(mode=0o700, parents=False, exist_ok=False)
        for name, content in {**files, MANIFEST: encode(data)}.items():
            target = extract / name
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as writer:
                writer.write(content)
    return data


def checksum(name, data):
    return f"{digest(data)}  {name}\n".encode()


def write(folder, name, content):
    target = folder / name
    if target.exists():
        require(not target.is_symlink() and target.read_bytes() == content,
                "Output exists with different contents. Use a new version or move it aside.")
    else:
        with tempfile.NamedTemporaryFile(dir=folder, delete=False) as tmp:
            tmp.write(content)
        try:
            os.link(tmp.name, target)
        finally:
            os.unlink(tmp.name)


def build(args):
    require(args.commit and args.version, "Pass --commit and --version")
    files = read_commit(args.commit)
    base = Path("dist/release")
    require(not base.parent.is_symlink() and not base.is_symlink(), "Unsafe release output directory")
    inputs = Path("dist/release-input")
    terms = None
    kind = "preview"
    if not args.preview:
        path = inputs / "terms.json"
        require(not inputs.is_symlink() and path.is_file() and not path.is_symlink(),
                "Set seller decisions in dist/release-input/terms.json or use --preview")
        terms = json.loads(path.read_bytes())
        require(isinstance(terms, dict), "Invalid seller terms")
        kind = "candidate" if args.candidate else "approved"
    data, payload = package(files, args.version, args.commit, terms)
    require(inspect_archive(payload)[0] == data, "Manifest does not match package")
    filename = "starter-" + args.version + "-" + args.commit[:12] + ("-preview" if args.preview else "") + ".zip"
    folder = base / kind
    require(not folder.is_symlink(), "Unsafe output directory")
    if kind == "approved":
        check_exceptions(files["tooling/scripts/config/audit-exceptions.json"])
        evidence = inputs / args.commit / args.version
        proofs = validate_evidence(evidence, data, digest(payload))
        reviewed = base / "candidate" / filename
        require(reviewed.is_file() and reviewed.read_bytes() == payload, "Rehearse this candidate first")
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    if kind == "approved":
        write(folder, filename + ".evidence.json", encode(proofs))
    if kind == "candidate":
        write(folder, filename + ".acceptance.example.json", encode(attestation_template(data, digest(payload))))
    write(folder, filename + ".manifest.json", encode(data))
    write(folder, filename + ".sha256", checksum(filename, payload))
    write(folder, filename, payload)
    print(folder / filename)


def main():
    parser = argparse.ArgumentParser()
    flags = parser.add_mutually_exclusive_group()
    flags.add_argument("--preview", action="store_true", help="Unsellable local rehearsal, no terms needed")
    flags.add_argument("--candidate", action="store_true", help="Freeze terms and prepare for testing")
    flags.add_argument("--verify", type=Path, help="Check ZIP, checksum, inventory, notices and links")
    parser.add_argument("--extract", type=Path, help="Extract verified files to a new directory")
    parser.add_argument("--commit")
    parser.add_argument("--version")
    args = parser.parse_args()
    if args.verify:
        data = verify(args.verify, args.extract)
        print(f"Verified {len(data['files'])} files at {data['sourceCommit']}")
    else:
        require(not args.extract, "--extract requires --verify")
        build(args)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, AttributeError, zipfile.BadZipFile) as err:
        # Do not print API results, tokens, arbitrary JSON inputs or database URLs.
        print("Release blocked:", str(err) if type(err) is ValueError else type(err).__name__, file=sys.stderr)
        sys.exit(1)
