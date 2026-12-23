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
  execFileSync(process.execPath, [build], { cwd: join(root, "scripts") });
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
  execFileSync(process.execPath, [build]);
  writeFileSync(join(root, "dist", "unexpected.txt"), "keep me");
  const result = spawnSync(process.execPath, [build], { encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /dist contains unexpected/);
  assert.equal(readFileSync(join(root, "dist", "unexpected.txt"), "utf8"), "keep me");
});
