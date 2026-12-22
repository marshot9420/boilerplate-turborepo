import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("./cli.ts", import.meta.url));

async function workspace(t: TestContext) {
  const root = await mkdtemp(path.join(tmpdir(), "generator-"));
  t.after(() => rm(root, { recursive: true, force: true }));

  async function write(relative: string, content: string) {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }

  await write("pnpm-workspace.yaml", "packages: []\n");
  await write("packages/domain/package.json", "{}");
  await write("apps/web/package.json", "{}");

  return {
    write,
    read: (relative: string) => readFile(path.join(root, relative), "utf8"),
    run(...args: string[]) {
      return spawnSync(process.execPath, ["--import", import.meta.resolve("tsx"), cli, ...args], {
        cwd: root,
        encoding: "utf8",
      });
    },
  };
}

test("DB 모델 없이 도메인과 테스트를 만들고 공개 경로를 등록한다", async (t) => {
  const { read, run } = await workspace(t);
  const result = run("domain", "order");
  assert.equal(result.status, 0, result.stderr);
  const folder = "packages/domain/src/order";
  assert.doesNotMatch(await read(`${folder}/order.mapper.ts`), /@prisma/);
  assert.doesNotMatch(await read(`${folder}/__test__/order.mapper.test.ts`), /@prisma/);
  assert.doesNotMatch(await read(`${folder}/order.permission.ts`), /return true/);
  assert.deepEqual(JSON.parse(await read("packages/domain/package.json")).exports, {
    "./order/client": "./src/order/client.ts",
    "./order/server": "./src/order/server.ts",
  });
});

test("기존 공개 API와 주석을 보존하고 컴포넌트를 한 번만 내보낸다", async (t) => {
  const { read, write, run } = await workspace(t);
  const folder = "apps/web/src/features/order";
  const existing =
    '// API\nexport type { State as OrderState } from "./model";\nexport * from "./list";\n';
  await write(`${folder}/index.ts`, existing);
  const args = [
    "feature",
    "create-order",
    "--app",
    "web",
    "--domain",
    "order",
    "--ui",
    "order-form",
  ];
  const result = run(...args);
  assert.equal(result.status, 0, result.stderr);
  const barrel = await read(`${folder}/index.ts`);
  assert.ok(barrel.includes(existing));
  assert.ok(barrel.includes('export { OrderForm } from "./create-order"'));

  const form = `${folder}/create-order/ui/order-form/order-form.tsx`;
  await write(form, "// edited");
  assert.notEqual(run(...args, "--force=false").status, 0);
  assert.equal(await read(form), "// edited");
  assert.equal(run(...args, "--force").status, 0);
  assert.equal(await read(`${folder}/index.ts`), barrel);
});

test("잘못된 경로와 지원하지 않는 옵션은 파일 생성 전에 거절한다", async (t) => {
  const { read, run } = await workspace(t);
  assert.notEqual(run("domain", "../outside").status, 0);
  assert.notEqual(run("domain", "order", "--repo").status, 0);
  assert.equal(await read("packages/domain/package.json"), "{}");
});
