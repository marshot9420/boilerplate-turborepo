import fs from "node:fs";
import path from "node:path";

import dotenv from "dotenv";

function resolveWorkspaceRoot(startDir: string): string {
  let currentDir = startDir;

  while (true) {
    const workspaceFile = path.join(currentDir, "pnpm-workspace.yaml");

    if (fs.existsSync(workspaceFile)) {
      return currentDir;
    }

    const parentDir = path.dirname(currentDir);

    if (parentDir === currentDir) {
      throw new Error("pnpm-workspace.yaml을 찾을 수 없습니다.");
    }

    currentDir = parentDir;
  }
}

function e2eDatabaseName(key: "DATABASE_URL" | "DIRECT_URL"): string {
  try {
    const url = new URL(process.env[key] ?? "");
    const pathName = url.pathname.slice(1);
    const name = decodeURIComponent(pathName);

    if (
      ["postgres:", "postgresql:"].includes(url.protocol) &&
      url.hostname &&
      name === decodeURI(pathName) &&
      !name.includes("/") &&
      !name.includes("\0") &&
      name.endsWith("_e2e")
    ) {
      return name;
    }
  } catch {
    // Invalid URL errors can include the connection string.
  }

  throw new Error(`${key} must point to a PostgreSQL database ending in _e2e.`);
}

export function loadPlaywrightEnv(): void {
  if (process.env.VERCEL_ENV === "preview" || process.env.VERCEL_ENV === "production") {
    throw new Error("Playwright E2E cannot run in a Vercel deployment environment.");
  }

  const root = resolveWorkspaceRoot(process.cwd());

  for (const name of [".env.local", ".env", ".env.e2e.local"]) {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) continue;

    for (const [key, value] of Object.entries(dotenv.parse(fs.readFileSync(file)))) {
      if (["NODE_ENV", "E2E", "VERCEL_ENV"].includes(key)) continue;

      if (name === ".env.e2e.local" || process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }

  if (e2eDatabaseName("DATABASE_URL") !== e2eDatabaseName("DIRECT_URL")) {
    throw new Error("DATABASE_URL and DIRECT_URL must name the same E2E database.");
  }

  process.env.E2E = "true";
}

function demoDatabase(value: string | undefined): URL {
  try {
    const url = new URL(value ?? "");
    if (
      ["postgresql:", "postgres:"].includes(url.protocol) &&
      ["127.0.0.1", "localhost"].includes(url.hostname) &&
      (!url.port || Number(url.port) > 0) &&
      /^\/[a-zA-Z0-9_-]+_e2e$/.test(url.pathname) &&
      (!url.search || url.search === "?schema=public") &&
      !url.hash
    ) {
      url.hostname = "127.0.0.1";
      url.port ||= "5432";
      return url;
    }
  } catch {
    // Connection strings may contain credentials.
  }
  throw new Error("데모에는 localhost 또는 127.0.0.1의 PostgreSQL _e2e DB가 필요합니다.");
}

export function loadLocalDemoEnv(): void {
  if (process.env.VERCEL_ENV || process.env.VERCEL || process.env.NODE_ENV === "production") {
    throw new Error("로컬 개발 환경에서만 데모를 시작할 수 있습니다.");
  }

  const file = path.join(resolveWorkspaceRoot(process.cwd()), ".env.e2e.local");
  if (!fs.existsSync(file)) throw new Error("pnpm setup:env 실행 후 .env.e2e.local을 설정하세요.");

  const values = dotenv.parse(fs.readFileSync(file));
  const database = demoDatabase(values.DATABASE_URL);
  const direct = demoDatabase(values.DIRECT_URL);
  if (database.pathname !== direct.pathname || database.port !== direct.port) {
    throw new Error("데모의 DATABASE_URL과 DIRECT_URL은 같은 포트와 DB를 가리켜야 합니다.");
  }

  // Let Next inherit only the selected local settings without reloading E2E overrides.
  Object.assign(process.env, {
    E2E: "false",
    DATABASE_URL: database.href,
    DIRECT_URL: direct.href,
    WEB_APP_URL: "http://127.0.0.1:3100",
    ADMIN_APP_URL: "http://127.0.0.1:3101",
    WEB_E2E_BASE_URL: "http://127.0.0.1:3100",
    ADMIN_E2E_BASE_URL: "http://127.0.0.1:3101",
    AUTH_SESSION_COOKIE_NAME: "local_demo_session",
    AUTH_SESSION_MAX_AGE_SECONDS: "3600",
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
    NAVER_CLIENT_ID: "",
    NAVER_CLIENT_SECRET: "",
    KAKAO_CLIENT_ID: "",
    KAKAO_CLIENT_SECRET: "",
    MAIL_PROVIDER: "console",
    MAIL_FROM: "",
    RESEND_API_KEY: "",
    NEXT_TELEMETRY_DISABLED: "1",
  });
}
