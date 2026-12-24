import { copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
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

if (process.env.VERCEL === "1" && ["production", "preview"].includes(process.env.VERCEL_ENV)) {
  const alias = process.env.VERCEL_ENV === "production"
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
    : process.env.VERCEL_BRANCH_URL;
  const hosts = [...new Set([process.env.VERCEL_URL, alias]
    .filter(Boolean)
    .map((host) => host.toLowerCase())
    .filter((host) => /^[a-z0-9.-]+$/.test(host) && host.includes(".") && !/^[0-9.]+$/.test(host) &&
      host !== "github.io" && !host.endsWith(".github.io") && !host.endsWith(".localhost")))];
  if (hosts.length) {
    const indexPath = join(output, "index.html");
    const html = readFileSync(indexPath, "utf8");
    const marker = '<meta name="vercel-analytics-hosts" content="">';
    if (!html.includes(marker)) throw new Error("Missing Vercel analytics build marker");
    writeFileSync(indexPath, html.replace(marker, `<meta name="vercel-analytics-hosts" content="${hosts.join(",")}">`));
  } else {
    console.warn("Vercel analytics disabled: deployment host variables are unavailable.");
  }
}
console.log(`Built ${assets.length} static files in dist/`);
