import { copyFileSync, lstatSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "dist");
const assets = ["index.html", "privacy.html", "styles.css", "analytics.js", "avatar.js", "app.js"];

mkdirSync(output, { recursive: true });
if (!lstatSync(output).isDirectory()) throw new Error("dist must be a real directory, not a symlink");
const unexpected = readdirSync(output, { withFileTypes: true })
  .filter((entry) => !assets.includes(entry.name) || !entry.isFile());
if (unexpected.length) {
  throw new Error(`dist contains unexpected files or directories: ${unexpected.map((entry) => entry.name).join(", ")}. Move them before building.`);
}

for (const asset of assets) copyFileSync(join(root, asset), join(output, asset));
console.log(`Built ${assets.length} static files in dist/`);
