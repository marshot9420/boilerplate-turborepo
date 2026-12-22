import { spawnSync } from "node:child_process";

const commands = {
  deploy: ["deploy"],
  status: ["status"],
  check: ["diff", "--from-config-datasource", "--to-schema", "prisma/schema.prisma", "--exit-code"],
};
const operation = process.argv[2];
if (process.argv.length !== 3 || !Object.hasOwn(commands, operation)) {
  throw new Error("Expected deploy, status or check.");
}

// pnpm run resolves the package-local CLI. Never print raw Prisma output (target and SQL).
const result = spawnSync(
  "prisma",
  ["migrate", ...commands[operation], "--config", "prisma.deploy.config.ts"],
  {
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  },
);
if (result.status === 0) {
  console.log(`Migration ${operation} passed.`);
} else if (operation === "check" && result.status === 2) {
  console.error(
    "Schema drift detected. Stop promotion and review the database against schema.prisma.",
  );
  process.exitCode = 2;
} else {
  const detail = `${result.stdout}\n${result.stderr}`;
  const code = detail.match(/\bP\d{4}\b/)?.[0];
  if (operation === "status" && /following migrations have not yet been applied/i.test(detail)) {
    console.error("Pending migrations. Apply the reviewed migration set before promotion.");
  } else {
    console.error(
      `Migration ${operation} failed${code ? " (" + code + ")" : ""}. Check DIRECT_URL, execution mode and migration history.`,
    );
  }
  process.exitCode = 1;
}
