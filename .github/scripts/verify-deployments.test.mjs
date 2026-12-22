import assert from "node:assert/strict";
import test from "node:test";

import { verifyDeployments } from "./verify-deployments.mjs";

const env = {
  GITHUB_SHA: "a".repeat(40),
  TARGET: "staging",
  WEB_APP_URL: "https://www.example.test",
  ADMIN_APP_URL: "https://admin.example.test",
  WEB_PROJECT_ID: "prj_web",
  ADMIN_PROJECT_ID: "prj_admin",
  VERCEL_TEAM_ID: "team_test",
  VERCEL_TOKEN: "test-only",
};

function vercel({ aliasPatch, deploymentPatch } = {}) {
  return async (url, options) => {
    assert.equal(url.origin, "https://api.vercel.com");
    assert.equal(options.headers.Authorization, "Bearer test-only");
    assert.equal(options.redirect, "error");
    assert.equal(url.searchParams.get("teamId"), env.VERCEL_TEAM_ID);
    const alias = url.pathname.split("/").pop();
    const data = url.pathname.startsWith("/v4/")
      ? {
          alias,
          projectId: url.searchParams.get("projectId"),
          deploymentId: alias.startsWith("www.") ? "dpl_web" : "dpl_admin",
          ...aliasPatch,
        }
      : {
          id: alias,
          readyState: "READY",
          gitSource: { sha: env.GITHUB_SHA },
          ...deploymentPatch,
        };
    return Response.json(data);
  };
}

test("matches two distinct live aliases and only returns evidence fields", async () => {
  assert.deepEqual(await verifyDeployments(env, vercel()), {
    commit: env.GITHUB_SHA,
    target: "staging",
    web: "dpl_web",
    admin: "dpl_admin",
  });
});

test("fails closed on an old SHA, wrong alias, unready deployment or invalid ID", async () => {
  for (const deploymentPatch of [
    { gitSource: { sha: "b".repeat(40) } },
    { readyState: "BUILDING" },
    { id: "other" },
  ]) {
    await assert.rejects(verifyDeployments(env, vercel({ deploymentPatch })));
  }
  for (const aliasPatch of [
    { alias: "other" },
    { deploymentId: "dpl_same" },
    { deploymentId: "../other" },
    { projectId: "wrong" },
  ]) {
    await assert.rejects(verifyDeployments(env, vercel({ aliasPatch })));
  }
});

test("rejects invalid origins and project reuse before making requests", async () => {
  for (const patch of [
    { WEB_APP_URL: "http://example.test" },
    { WEB_APP_URL: env.ADMIN_APP_URL },
    { ADMIN_PROJECT_ID: env.WEB_PROJECT_ID },
    { WEB_APP_URL: "https://user:pass@example.test" },
  ]) {
    await assert.rejects(verifyDeployments({ ...env, ...patch }, vercel()));
  }
});

test("does not expose API failures", async () => {
  await assert.rejects(
    verifyDeployments(env, async () => new Response("private-response", { status: 401 })),
    /deployment mismatch/,
  );
});
