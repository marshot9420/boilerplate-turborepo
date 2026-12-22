import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

function requireMatch(condition) {
  if (!condition) throw new Error("Invalid release settings or deployment mismatch.");
}

export async function verifyDeployments(env, request = fetch) {
  const { VERCEL_TOKEN, VERCEL_TEAM_ID, GITHUB_SHA, TARGET } = env;
  requireMatch(VERCEL_TOKEN && VERCEL_TEAM_ID && /^[a-f0-9]{40}$/.test(GITHUB_SHA));
  requireMatch(["staging", "production"].includes(TARGET));
  const apps = ["WEB", "ADMIN"].map((name) => {
    const origin = env[name + "_APP_URL"];
    const project = env[name + "_PROJECT_ID"];
    const url = new URL(origin);
    requireMatch(origin === url.origin && url.protocol === "https:" && !url.port);
    requireMatch(/^prj_[A-Za-z0-9]+$/.test(project));
    return { host: url.hostname, project };
  });
  requireMatch(apps[0].host !== apps[1].host && apps[0].project !== apps[1].project);

  async function vercel(path, query) {
    const url = new URL(path, "https://api.vercel.com");
    url.search = new URLSearchParams({ ...query, teamId: VERCEL_TEAM_ID });
    const response = await request(url, {
      headers: { Authorization: "Bearer " + VERCEL_TOKEN },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    requireMatch(response.ok);
    return response.json();
  }

  async function verify({ host, project }) {
    const alias = await vercel("/v4/aliases/" + host, { projectId: project });
    const id = alias.deploymentId;
    requireMatch(
      alias.alias === host && alias.projectId === project && /^dpl_[A-Za-z0-9]+$/.test(id),
    );
    const deployment = await vercel("/v13/deployments/" + id, { withGitRepoInfo: "true" });
    requireMatch(deployment.id === id && deployment.readyState === "READY");
    const sha = deployment.gitSource?.sha ?? deployment.meta?.githubCommitSha;
    requireMatch(sha === GITHUB_SHA);
    return id;
  }

  const [web, admin] = await Promise.all(apps.map(verify));
  requireMatch(web !== admin);
  return { target: TARGET, commit: GITHUB_SHA, web, admin };
}

if (import.meta.main) {
  try {
    const result = await verifyDeployments(process.env);
    const evidence = {
      ...result,
      run: process.env.GITHUB_RUN_ID,
      lockfileSha256: createHash("sha256").update(readFileSync("pnpm-lock.yaml")).digest("hex"),
      verifiedAt: new Date().toISOString(),
    };
    writeFileSync("deployments.json", JSON.stringify(evidence, null, 2) + "\n");
    console.log("Verified both live aliases, deployment IDs and commit.");
  } catch {
    console.error(
      "Could not verify the release. Check environment, aliases, team, deployment state and commit.",
    );
    process.exitCode = 1;
  }
}
