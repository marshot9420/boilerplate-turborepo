import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout } from "node:timers/promises";

async function smoke(app, path, expected) {
  const cwd = new URL("../../../apps/" + app + "/", import.meta.url);
  const next = createRequire(new URL("package.json", cwd)).resolve("next/dist/bin/next");
  const reservation = createServer();
  reservation.listen(0, "127.0.0.1");
  await once(reservation, "listening");
  const { port } = reservation.address();
  await new Promise((done) => reservation.close(done));
  const child = spawn(
    process.execPath,
    [next, "start", "-H", "127.0.0.1", "--port", String(port)],
    { cwd, stdio: "ignore" },
  );
  try {
    for (let retry = 0; retry < 60 && child.exitCode === null; retry++) {
      const response = await fetch("http://127.0.0.1:" + port + path, {
        signal: AbortSignal.timeout(5000),
        redirect: "manual",
      }).catch(() => null);
      if (response) {
        if (response.ok && (await response.text()).includes(expected)) {
          console.info(app + " production smoke passed.");
          return;
        }
        break;
      }
      await setTimeout(500);
    }
    throw new Error(app + " production smoke failed.");
  } finally {
    if (child.exitCode === null && child.signalCode === null) {
      const stopped = once(child, "exit");
      child.kill();
      await stopped;
    }
  }
}

await smoke("web", "/contents", "동네 책방 지도를 만든 주말");
await smoke("admin", "/login", "관리자 로그인");
