const test = require("node:test");
const assert = require("node:assert/strict");
const { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

test("static build copies only public assets and refuses unexpected output", (t) => {
  const root = mkdtempSync(join(tmpdir(), "pocket-paws-build-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "scripts"));
  const assets = ["index.html", "privacy.html", "styles.css", "analytics.js", "avatar.js", "app.js"];
  for (const asset of assets) copyFileSync(join(__dirname, asset), join(root, asset));
  copyFileSync(join(__dirname, "scripts", "build.mjs"), join(root, "scripts", "build.mjs"));

  const build = join(root, "scripts", "build.mjs");
  const env = { ...process.env };
  delete env.VERCEL;
  delete env.VERCEL_ENV;
  delete env.VERCEL_URL;
  delete env.VERCEL_BRANCH_URL;
  delete env.VERCEL_PROJECT_PRODUCTION_URL;
  execFileSync(process.execPath, [build], { cwd: join(root, "scripts"), env });
  assert.deepEqual(readdirSync(join(root, "dist")).sort(), [...assets].sort());
  for (const asset of assets) {
    assert.deepEqual(readFileSync(join(root, "dist", asset)), readFileSync(join(root, asset)));
  }
  const html = readFileSync(join(root, "dist", "index.html"), "utf8");
  const refs = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)];
  assert.ok(refs.length > 0);
  const base = new URL("https://example.test/project/");
  for (const [, ref] of refs) {
    const url = new URL(ref, base);
    assert.equal(url.origin, base.origin);
    assert.ok(url.pathname.startsWith(base.pathname), `${ref} escapes the project path`);
  }
  const vercelEnv = { ...env, VERCEL: "1", VERCEL_ENV: "production",
    VERCEL_URL: "generated.vercel.app", VERCEL_PROJECT_PRODUCTION_URL: "cats.example.com" };
  execFileSync(process.execPath, [build], { env: vercelEnv });
  assert.match(readFileSync(join(root, "dist", "index.html"), "utf8"),
    /name="vercel-analytics-hosts" content="generated\.vercel\.app,cats\.example\.com"/);
  execFileSync(process.execPath, [build], { env: { ...vercelEnv, VERCEL_ENV: "preview",
    VERCEL_BRANCH_URL: "branch.vercel.app" } });
  assert.match(readFileSync(join(root, "dist", "index.html"), "utf8"),
    /name="vercel-analytics-hosts" content="generated\.vercel\.app,branch\.vercel\.app"/);
  execFileSync(process.execPath, [build], { env: { ...vercelEnv, VERCEL_ENV: "development" } });
  assert.match(readFileSync(join(root, "dist", "index.html"), "utf8"),
    /name="vercel-analytics-hosts" content=""/);
  execFileSync(process.execPath, [build], { env: { ...vercelEnv,
    VERCEL_URL: "127.0.0.1", VERCEL_PROJECT_PRODUCTION_URL: "PORTABLESHEEP.GITHUB.IO" } });
  assert.match(readFileSync(join(root, "dist", "index.html"), "utf8"),
    /name="vercel-analytics-hosts" content=""/);
  execFileSync(process.execPath, [build], { env });
  writeFileSync(join(root, "dist", "unexpected.txt"), "keep me");
  const result = spawnSync(process.execPath, [build], { encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /dist contains unexpected/);
  assert.equal(readFileSync(join(root, "dist", "unexpected.txt"), "utf8"), "keep me");
});
