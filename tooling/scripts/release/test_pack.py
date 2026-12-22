import io
import json
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

from evidence import FIELDS, REVIEWS, attestation_template, terms_document, validate_evidence
from inventory import SECRET, check_links, check_names, digest, include, read_commit
from pack import PROOF, inspect_archive, package

SHA = "1" * 40
ARCHIVE = "2" * 64
LOCK = "3" * 64
POLICY = "4" * 64


class ReleaseTest(unittest.TestCase):
    def test_reject_unclassified_and_private_paths(self):
        policy = {"include": ["LICENSE"], "sourceRoots": ["apps/web/src"],
                  "exclude": ["TODO.md"], "excludeDirectories": ["docs/seller"]}
        self.assertTrue(include("apps/web/src/app/[id]/page.tsx", policy))
        self.assertFalse(include("docs/seller/draft.md", policy))
        for path in ("notes.md", "apps/web/src/public.zip", "apps/draft/src/note.ts"):
            with self.assertRaises(ValueError):
                include(path, policy)
        for path in ("/abc", "../bad", "c:\\file", "apps/.env", "apps/.env.example",
                     ".aws/key", "a/.git/config", "apps/web/e2e/.auth/state.json", "auth.PEM",
                     "config.local.ts", "docs/.env.e2e.local", "path//foo"):
            with self.assertRaises(ValueError):
                check_names([path])
        for pair in (["a", "A"], ["a", "a/b"], ["é", "e\u0301"]):
            with self.assertRaises(ValueError):
                check_names(pair)

    def test_refuse_links_before_reading_content(self):
        for mode in (b"120000 blob", b"160000 commit"):
            with patch("inventory.git", side_effect=[SHA.encode(), b"", mode + b" sha 5\tlink\0"]):
                with self.assertRaisesRegex(ValueError, "Links"):
                    read_commit(SHA)

    def test_check_local_links_anchors_and_escaped_traversal(self):
        files = {"docs/page.md": b"## Hello World\n[entry](../src) [here](#hello-world)",
                 "src/foo.ts": b""}
        check_links(files)
        for target in ("missing", "../%2e%2e/file", "#missing"):
            with self.assertRaises(ValueError):
                check_links({**files, "test.md": f"[ref]({target})".encode()})

    def test_secret_detector(self):
        for data in (b"ghp_" + b"a" * 28, b"-----BEGIN " + b"PRIVATE KEY-----",
                     b"postgresql://a:" + b"pass@db.example.org/db"):
            self.assertTrue(SECRET.search(data))

    def test_approval_fields_cannot_be_blank_or_pending(self):
        decisions = {**dict.fromkeys(REVIEWS, True), **dict.fromkeys(FIELDS, "reviewed")}
        self.assertIn(b"LICENSE", terms_document(decisions))
        self.assertNotEqual(terms_document(None), terms_document(decisions))
        for key in decisions:
            with self.assertRaises(ValueError):
                terms_document({**decisions, key: "미정" if key in FIELDS else False})

    @patch("pack.validate_contents")
    def test_archive_reproducible_and_tampering_detected(self, _check):
        files = {".nvmrc": b"24", "pnpm-lock.yaml": b"locked", "package.json": b'{"packageManager":"pnpm@11"}'}
        data, encoded = package(files, "1.0.0", SHA, None)
        reversed_files = dict(reversed(list(files.items())))
        self.assertEqual(encoded, package(reversed_files, "1.0.0", SHA, None)[1])
        self.assertEqual(inspect_archive(encoded)[0], data)
        self.assertNotIn("RELEASE_MANIFEST.json", data["files"])
        tampered = io.BytesIO()
        with zipfile.ZipFile(io.BytesIO(encoded)) as source, zipfile.ZipFile(tampered, "w") as out:
            for info in source.infolist():
                out.writestr(info, b"other" if info.filename == ".nvmrc" else source.read(info))
        with self.assertRaisesRegex(ValueError, "hashes"):
            inspect_archive(tampered.getvalue())

    def test_mismatched_or_missing_evidence(self):
        manifest = {"sourceCommit": SHA, "lockfileSha256": LOCK, "pnpm": "pnpm@11",
                    "files": {"tooling/scripts/config/audit-exceptions.json": POLICY}, "evidence": PROOF}
        deployed = dict(commit=SHA, web="dpl_w", admin="dpl_a", target="staging", run="12", lockfileSha256=LOCK)
        manual = attestation_template(manifest, ARCHIVE, deployed)
        manual["reviewReference"] = "private-review-id"
        manual["checks"] = dict.fromkeys(manual["checks"], True)
        records = {
            "acceptance": manual,
            "deployments": deployed,
            "dependency-audit": dict(commit=SHA, lockfileSha256=LOCK, passed=True,
                                     policySha256=POLICY, pnpm="pnpm@11"),
            **{os: dict(system=os, commit=SHA, archiveSha256=ARCHIVE, passed=True)
               for os in ("linux", "darwin")},
        }
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            with self.assertRaisesRegex(ValueError, "Missing evidence"):
                validate_evidence(folder, manifest, ARCHIVE)
            for key, value in records.items():
                (folder / (key + ".json")).write_text(json.dumps(value))
            self.assertEqual(len(validate_evidence(folder, manifest, ARCHIVE)), 5)
            for key, invalid in [("linux", {"commit": "0" * 40}), ("darwin", {"archiveSha256": LOCK}),
                                 ("deployments", {"target": "production"}), ("acceptance", {"checks": {}}),
                                 ("dependency-audit", {"policySha256": SHA})]:
                file = folder / (key + ".json")
                file.write_text(json.dumps({**records[key], **invalid}))
                with self.assertRaises(ValueError):
                    validate_evidence(folder, manifest, ARCHIVE)
                file.write_text(json.dumps(records[key]))
