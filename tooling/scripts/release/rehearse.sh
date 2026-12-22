#!/usr/bin/env bash
# Input: verified ZIP, nonexistent checkout path, local PostgreSQL 17 test port.
set -euo pipefail
[[ "$#" = 3 && "$3" =~ ^[0-9]{1,5}$ ]]
archive="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
root="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"
[[ ! -e "$root" ]]
unset DATABASE_URL DIRECT_URL VERCEL_ENV E2E NODE_ENV
export CI=true NEXT_TELEMETRY_DISABLED=1 TURBO_TELEMETRY_DISABLED=1
export PGHOST=127.0.0.1 PGPORT="$3" PGUSER=postgres PGPASSWORD=local_test_only
test "$(psql -XAtq -d kit_migrations -c "SELECT current_setting('server_version_num')::int / 10000")" = 17
python3 -B tooling/scripts/release/pack.py --verify "$archive" --extract "$root"
cd "$root"
test "$(node -p 'process.versions.node')" = "$(cat .nvmrc)"
test "pnpm@$(pnpm --version)" = "$(node -p 'require("./package.json").packageManager')"
node tooling/scripts/src/init-project.ts kit-buyer --scope sample-team --keep-git
test "$(node -p 'require("./package.json").name')" = kit-buyer
test "$(node -p 'require("./packages/domain/package.json").name')" = @sample-team/domain
pnpm install --no-frozen-lockfile
pnpm format
pnpm install --frozen-lockfile
base="buyer_$(python3 -c 'import secrets; print(secrets.token_hex(8))')"
for database in "$base" "${base}_test" "${base}_e2e"; do
  createdb "$database"
done
python3 - "$base" <<'PY'
import os, re, sys
from pathlib import Path
for env,suffix in [("", ""), (".test", "_test"), (".e2e", "_e2e")]:
    file = Path(".env" + env + ".local")
    url = "postgresql://postgres:local_test_only@127.0.0.1:" + os.environ["PGPORT"] + "/" + sys.argv[1] + suffix
    text, count = re.subn(r"^(DATABASE_URL|DIRECT_URL)=.*$", lambda m: m[1] + "=" + url, file.read_text(), flags=re.M)
    if count != 2:
        raise SystemExit("Missing database examples")
    file.write_text(text)
PY
unset PGUSER PGPASSWORD PGHOST PGPORT
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm db:test:push
pnpm check
pnpm test
pnpm test:integration
pnpm build --force
node tooling/scripts/release/smoke.mjs
pnpm exec playwright install chromium
pnpm test:e2e
pnpm demo:check
python3 - "$archive" <<'PY'
from pathlib import Path
from hashlib import sha256
import sys, json, zipfile, platform
archive = Path(sys.argv[1])
with zipfile.ZipFile(archive) as src:
    manifest = json.loads(src.read("RELEASE_MANIFEST.json"))
    for name in src.namelist():
        if name.startswith("third-party/") or name in ("LICENSE", "THIRD_PARTY_NOTICES.md", "PURCHASE_TERMS.md", "RELEASE_MANIFEST.json"):
            if Path(name).read_bytes() != src.read(name):
                raise SystemExit("Evidence changed during setup: " + name)
system = platform.system().lower()
evidence = dict(commit=manifest["sourceCommit"], system=system, archiveSha256=sha256(archive.read_bytes()).hexdigest(), passed=True)
Path("../" + system + ".json").write_text(json.dumps(evidence, indent=2) + "\n")
print(system + " archive rehearsal passed")
PY
