#!/usr/bin/env bash
# Only the disposable loopback CI instance. Never reuse a deployment URL.
set -euo pipefail
port="${1:-5432}"
[[ "$port" =~ ^[0-9]{1,5}$ ]]
export DIRECT_URL="postgresql://postgres:local_test_only@127.0.0.1:$port/kit_migrations"
sql() { psql -X -Atq -v ON_ERROR_STOP=1 "$DIRECT_URL" -c "$1"; }
test "$(sql "SELECT count(*) FROM pg_tables WHERE schemaname='public'")" = 0

# A pending history isn't an execution error. The diff contract reserves 2 for drift.
status=0
pending="$(pnpm db:deploy:status 2>&1)" || status=$?
test "$status" = 1 && [[ "$pending" == *"Pending migrations"* ]] || exit 1
status=0
pnpm db:deploy:check || status=$?
test "$status" = 2
status=0
DIRECT_URL=invalid pnpm db:deploy:check || status=$?
test "$status" = 1

deploy() {
  pnpm db:deploy
  pnpm db:deploy:status
  pnpm db:deploy:check
}
deploy
history="$(sql 'SELECT id FROM _prisma_migrations ORDER BY id')"
test -n "$history"
sql "INSERT INTO users (id, email, nickname, updated_at)
     VALUES ('8f8b36b2-d7a9-4d97-94a7-19cf05a33cd0', 'migration@example.invalid', 'migration-check', now())"
deploy
test "$(sql 'SELECT id FROM _prisma_migrations ORDER BY id')" = "$history"
test "$(sql "SELECT nickname FROM users WHERE id='8f8b36b2-d7a9-4d97-94a7-19cf05a33cd0'")" = migration-check
echo "Migration history and application data preserved."
