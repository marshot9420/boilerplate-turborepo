import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";

import {
  collectProjectTextFiles,
  replaceProjectText,
  replaceScopeReferences,
} from "./project-setup.ts";
import { prepareLocalEnv } from "./setup-env.ts";

const LOCAL_ENV_MARKER = "fixture-only-local-env";

const editableFiles = {
  ".env.example": "PROJECT_NAME=boilerplate-turborepo\n",
  ".env.test.example": "DATABASE_NAME=boilerplate-turborepo-test\n",
  ".env.e2e.example": "DATABASE_NAME=boilerplate-turborepo-e2e\n",
  ".npmrc": "@repo:registry=https://example.invalid\n",
  "package.json": '{ "name": "boilerplate-turborepo" }\n',
  "pnpm-workspace.yaml": 'packages:\n  - "apps/*"\n',
  "apps/web/src/config.ts": 'export const projectName = "boilerplate-turborepo";\n',
};

const localEnvFiles = Object.fromEntries(
  [
    ".env",
    ".env.local",
    ".env.test.local",
    ".env.e2e.local",
    ".env.production",
    ".env.production.local",
    ".env.custom.example",
    ".env.local.json",
    ".env.local.ts",
    ".env.example.json",
    "apps/web/.env.local",
  ].map((filePath) => [
    filePath,
    `${LOCAL_ENV_MARKER}=${filePath}\r\nPROJECT_NAME=boilerplate-turborepo\r\n`,
  ]),
);

const ignoredFiles = Object.fromEntries(
  [
    "pnpm-lock.yaml",
    "LICENSE",
    "THIRD_PARTY_NOTICES.md",
    "PURCHASE_TERMS.md",
    "RELEASE_MANIFEST.json",
    "third-party/licenses/boilerplate.txt",
    "third-party/registry.json",
    ".git/config.json",
    ".claude/settings.local.json",
    ".vercel/project.json",
    "CLAUDE.local.md",
    "secrets/service.json",
    ".next/config.json",
    ".turbo/config.json",
    "coverage/config.json",
    "dist/config.json",
    "node_modules/example/config.json",
    "out/config.json",
    "apps/web/.next/config.json",
    "apps/web/e2e/.auth/session.json",
    "apps/web/storybook-static/config.json",
    "image.png",
  ].map((filePath) => [filePath, "boilerplate-turborepo\n"]),
);

const fixtureFiles = { ...editableFiles, ...localEnvFiles, ...ignoredFiles };

async function buildProjectFixture(t: TestContext): Promise<string> {
  const rootPath = await mkdtemp(path.join(tmpdir(), "project-setup-test-"));

  t.after(async () => {
    await rm(rootPath, { recursive: true, force: true });
  });

  for (const [relativePath, content] of Object.entries(fixtureFiles)) {
    const filePath = path.join(rootPath, relativePath);

    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, content);
  }

  return rootPath;
}

function renameProject(content: string): string {
  return content.replaceAll("boilerplate-turborepo", "buyer-project").replaceAll("@repo", "@buyer");
}

test("collects project sources and the three environment examples while excluding local files and generated output", async (t) => {
  const rootPath = await buildProjectFixture(t);

  const files = await collectProjectTextFiles(rootPath);

  assert.deepEqual(
    files.map((filePath) => path.relative(rootPath, filePath)).sort(),
    Object.keys(editableFiles).sort(),
  );
});

test("renames project references without exposing or changing existing local environment files", async (t) => {
  const rootPath = await buildProjectFixture(t);
  const transformedContents: string[] = [];

  const result = await replaceProjectText({
    rootPath,
    dryRun: false,
    transform(content) {
      transformedContents.push(content);

      return renameProject(content);
    },
  });

  for (const [relativePath, content] of Object.entries(editableFiles)) {
    assert.equal(await readFile(path.join(rootPath, relativePath), "utf8"), renameProject(content));
  }

  for (const [relativePath, content] of Object.entries({ ...localEnvFiles, ...ignoredFiles })) {
    assert.deepEqual(
      await readFile(path.join(rootPath, relativePath)),
      Buffer.from(content),
      relativePath,
    );
  }

  assert.equal(
    transformedContents.some((content) => content.includes(LOCAL_ENV_MARKER)),
    false,
    "local environment contents must never reach the transform callback",
  );

  const changedFiles = Object.entries(editableFiles)
    .filter(([, content]) => content !== renameProject(content))
    .map(([relativePath]) => relativePath)
    .sort((a, b) => a.localeCompare(b));

  assert.deepEqual(result, {
    checkedFileCount: Object.keys(editableFiles).length,
    changedFileCount: changedFiles.length,
    changedFiles,
  });
});

test("dry run reports intended changes while leaving every fixture file byte-identical", async (t) => {
  const rootPath = await buildProjectFixture(t);

  const result = await replaceProjectText({
    rootPath,
    dryRun: true,
    transform: renameProject,
  });

  for (const [relativePath, content] of Object.entries(fixtureFiles)) {
    assert.deepEqual(
      await readFile(path.join(rootPath, relativePath)),
      Buffer.from(content),
      relativePath,
    );
  }

  assert.deepEqual(
    result.changedFiles,
    Object.entries(editableFiles)
      .filter(([, content]) => content !== renameProject(content))
      .map(([relativePath]) => relativePath)
      .sort((a, b) => a.localeCompare(b)),
  );
});

test("환경 파일 준비는 미리보기와 중복 실행에서 기존 설정을 보존한다", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "setup-env-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(path.join(root, ".env.example"), "EXAMPLE=true\n");
  await writeFile(path.join(root, ".env.test.example"), "EXAMPLE=true\n");
  await writeFile(path.join(root, ".env.e2e.example"), 'E2E_AUTH_SECRET="placeholder"\n');
  await writeFile(path.join(root, ".env.test.local"), LOCAL_ENV_MARKER);

  const expected = [".env.local", ".env.e2e.local"];
  assert.deepEqual(await prepareLocalEnv(root, true), expected);
  const created = await Promise.all([prepareLocalEnv(root), prepareLocalEnv(root)]);
  assert.deepEqual(created.flat().sort(), expected.sort());
  assert.deepEqual(await prepareLocalEnv(root), []);
  assert.equal(await readFile(path.join(root, ".env.test.local"), "utf8"), LOCAL_ENV_MARKER);
  assert.equal(await readFile(path.join(root, ".env.local"), "utf8"), "EXAMPLE=true\n");
  const secret = await readFile(path.join(root, ".env.e2e.local"), "utf8");
  assert.ok(/^E2E_AUTH_SECRET="[a-f0-9]{64}"\n$/.test(secret));
});

test("setup:env 도움말과 미리보기, 잘못된 옵션은 파일을 생성하지 않는다", async (t) => {
  const root = await buildProjectFixture(t);
  const missing = path.join(root, ".env.local");
  await rm(missing);
  const cli = fileURLToPath(new URL("./setup-env.ts", import.meta.url));

  for (const flag of ["--help", "--dry-run", "--unknown"]) {
    const result = spawnSync(process.execPath, [cli, flag], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, flag === "--unknown" ? 1 : 0);
    if (flag === "--dry-run") assert.match(result.stdout, /Would create \.env\.local/);
    assert.doesNotMatch(result.stdout, /fixture-only-local-env/);
    await assert.rejects(readFile(missing), { code: "ENOENT" });
  }
});

test("같은 접두어를 쓰는 다른 패키지와 이메일은 스코프 치환에서 제외한다", () => {
  assert.equal(
    replaceScopeReferences("@kit/core @kit:registry @kit-ui/core a@kit.example", "kit", "demo"),
    "@demo/core @demo:registry @kit-ui/core a@kit.example",
  );
});

test("프로젝트 초기화는 루트와 워크스페이스 생성물만 정리하고 소스와 Git을 보존한다", async (t) => {
  const root = await buildProjectFixture(t);
  const cli = fileURLToPath(new URL("./init-project.ts", import.meta.url));
  await writeFile(path.join(root, "apps/web/package.json"), '{"name":"web"}');
  const nested = path.join(root, "apps/web/src/out");
  const source = path.join(root, "apps/web/src/example.ts");
  await mkdir(nested);
  await writeFile(path.join(nested, "keep.ts"), "// keep this file\n");
  await writeFile(source, 'import "@kit/core";\n');
  const args = [cli, "sample-work", "--from-scope", "kit", "--scope", "demo", "--keep-git"];

  const preview = spawnSync(process.execPath, [...args, "--dry-run"], {
    cwd: root,
    encoding: "utf8",
  });
  assert.equal(preview.status, 0, preview.stderr);
  assert.match(preview.stdout, /apps\/web\/\.next/);
  assert.equal(await readFile(source, "utf8"), 'import "@kit/core";\n');
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  for (const output of ["dist/config.json", "apps/web/.next/config.json"]) {
    await assert.rejects(readFile(path.join(root, output)), { code: "ENOENT" });
  }
  assert.equal(await readFile(path.join(nested, "keep.ts"), "utf8"), "// keep this file\n");
  assert.equal(await readFile(source, "utf8"), 'import "@demo/core";\n');
  assert.equal(
    await readFile(path.join(root, ".git/config.json"), "utf8"),
    ignoredFiles[".git/config.json"],
  );
  assert.equal(await readFile(path.join(root, ".env.local"), "utf8"), localEnvFiles[".env.local"]);
});
