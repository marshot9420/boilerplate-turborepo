import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { exists, findRepositoryRoot, isNodeError } from "./project-setup.ts";

const examples = [".env.example", ".env.test.example", ".env.e2e.example"];

export async function prepareLocalEnv(rootPath: string, dryRun = false): Promise<string[]> {
  const created: string[] = [];

  for (const example of examples) {
    const target = example.replace(/\.example$/, ".local");
    const targetPath = path.join(rootPath, target);
    if (await exists(targetPath)) continue;

    const source = await readFile(path.join(rootPath, example), "utf8");
    if (!dryRun) {
      const content =
        example === ".env.e2e.example"
          ? source.replace(
              /^E2E_AUTH_SECRET=.*$/m,
              () => `E2E_AUTH_SECRET="${randomBytes(32).toString("hex")}"`,
            )
          : source;

      try {
        // A second setup process may have created the file since the existence check.
        await writeFile(targetPath, content, { flag: "wx", mode: 0o600 });
      } catch (error) {
        if (isNodeError(error) && error.code === "EEXIST") continue;
        throw error;
      }
    }

    created.push(target);
  }

  return created;
}

async function main() {
  const { values } = parseArgs({
    options: { help: { type: "boolean", short: "h" }, "dry-run": { type: "boolean" } },
  });
  if (values.help) {
    console.info(
      "Usage: pnpm setup:env [--dry-run]\nPrepare missing local files from the three environment examples.",
    );
    return;
  }
  const rootPath = await findRepositoryRoot(process.cwd());
  const dryRun = values["dry-run"];
  const created = await prepareLocalEnv(rootPath, dryRun);
  console.info(
    created.length
      ? `${dryRun ? "Would create" : "Created"} ${created.join(", ")}`
      : "Local environment files already exist.",
  );
  console.info(
    "Check your local PostgreSQL settings before running database commands. See docs/15_프로젝트_초기화.md.",
  );
}

if (import.meta.main) {
  await main();
}
