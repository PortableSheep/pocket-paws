const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { existsSync, mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { createServer } = require("node:http");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

const chrome = [
  process.env.CHROME_BIN,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].find((path) => path && existsSync(path));

test("preview and adjustment stay usable while scrolling", { skip: !chrome, timeout: 30000 }, async (t) => {
  const harness = `<!doctype html><body data-result="running"><script>
    const check = (condition, message) => { if (!condition) throw new Error(message); };
    async function run() {
      for (const [width, height] of [[390, 700], [320, 568], [844, 390], [1365, 768]]) {
        const frame = document.createElement("iframe");
        frame.style.cssText = \`width:\${width}px;height:\${height}px;border:0\`;
        frame.src = "/index.html";
        document.body.append(frame);
        await new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
        const doc = frame.contentDocument, win = frame.contentWindow;
        [...doc.querySelectorAll(".category")].find((button) => button.textContent.includes("Held items")).click();
        [...doc.querySelectorAll(".option")].find((button) => button.getAttribute("aria-label") === "Boba").click();
        const slider = doc.querySelector("#adjustments input");
        slider.focus();
        await new Promise((resolve) => setTimeout(resolve, 50));
        const preview = doc.querySelector("#preview").getBoundingClientRect();
        const control = slider.getBoundingClientRect();
        check(win.scrollY > 0, width + ": did not scroll");
        check(preview.top >= 0 && preview.bottom <= win.innerHeight, width + ": preview is offscreen");
        check(control.top >= 0 && control.bottom <= win.innerHeight, width + ": slider is offscreen");
        check(doc.activeElement === slider, width + ": slider lost keyboard focus");
        check(doc.elementFromPoint(control.left + control.width / 2, control.top + control.height / 2) === slider,
          width + ": slider is covered");
        const before = doc.querySelector("#preview").innerHTML;
        slider.stepUp();
        slider.dispatchEvent(new win.Event("input", { bubbles: true }));
        check(doc.querySelector("#preview").innerHTML !== before, width + ": adjustment did not update preview");
        frame.remove();
      }
      const frame = document.createElement("iframe");
      frame.src = "/index.html";
      document.body.append(frame);
      await new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
      const win = frame.contentWindow;
      const doc = frame.contentDocument;
      const shared = win.Avatar.palettes.fur;
      for (const [index, category] of win.Avatar.categories.entries()) {
        doc.querySelectorAll(".category")[index].click();
        if (category.noColor) {
          check(doc.querySelector("#color-section").hidden, category.id + ": unexpected color picker");
          continue;
        }
        if (category.options[0] === "None" || category.id === "eyeRight") {
          doc.querySelectorAll(".option")[1].click();
        }
        check(!doc.querySelector("#color-section").hidden, category.id + ": color picker hidden");
        const colors = doc.querySelectorAll("#colors .color");
        check(colors.length >= shared.length, category.id + ": missing expanded colors");
        for (const [i, color] of shared.entries()) {
          const sample = doc.createElement("span");
          sample.style.backgroundColor = color;
          check(colors[i].style.backgroundColor === sample.style.backgroundColor,
            category.id + ": incorrect shared color " + i);
        }
        colors[9].click();
        const current = JSON.parse(win.localStorage.getItem("pocket-paws-v1"));
        check(current.draft[category.id].color === shared[9], category.id + ": color was not selected");
      }
      const previous = frame.contentWindow.Avatar.defaultState();
      previous.ears.option = 4;
      delete previous.otherEar;
      frame.contentWindow.localStorage.setItem("pocket-paws-v1", JSON.stringify({
        version: 2, draft: previous, saves: [{ id: "saved-cat", name: "Saved cat", state: previous }]
      }));
      frame.contentWindow.location.reload();
      await new Promise((resolve) => frame.addEventListener("load", resolve, { once: true }));
      const reloaded = frame.contentDocument;
      [...reloaded.querySelectorAll(".category")].find((button) => button.textContent.includes("Other ear")).click();
      [...reloaded.querySelectorAll(".option")].find((button) => button.getAttribute("aria-label") === "Round").click();
      const saved = JSON.parse(frame.contentWindow.localStorage.getItem("pocket-paws-v1"));
      check(saved.version === 3 && saved.draft.ears.option === 4 && saved.draft.otherEar.option === 2,
        "previous draft did not migrate correctly");
      check(saved.saves.length === 1 && saved.saves[0].name === "Saved cat" && saved.saves[0].state.ears.option === 4,
        "previous saved cat did not migrate correctly");
      frame.remove();
    }
    run().then(() => { document.body.dataset.result = "pass"; },
      (error) => { document.body.dataset.result = "fail"; document.body.textContent = error.stack; });
  </script></body>`;
  const assets = {
    "/index.html": ["index.html", "text/html"],
    "/styles.css": ["styles.css", "text/css"],
    "/avatar.js": ["avatar.js", "text/javascript"],
    "/app.js": ["app.js", "text/javascript"]
  };
  const server = createServer((request, response) => {
    const path = new URL(request.url, "http://localhost").pathname;
    if (path === "/probe") {
      response.writeHead(200, { "Content-Type": "text/html" });
      response.end(harness);
    } else if (assets[path]) {
      response.writeHead(200, { "Content-Type": assets[path][1] });
      response.end(readFileSync(join(__dirname, assets[path][0])));
    } else {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const profile = mkdtempSync(join(tmpdir(), "pocket-paws-chrome-"));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  t.after(() => rmSync(profile, { recursive: true, force: true }));
  const args = ["--headless=new", "--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage",
    "--no-first-run", "--no-default-browser-check", `--user-data-dir=${profile}`,
    "--virtual-time-budget=5000", "--dump-dom", `http://127.0.0.1:${server.address().port}/probe`];
  const result = await new Promise((resolve, reject) => {
    const browser = spawn(chrome, args);
    let stdout = "", stderr = "";
    browser.stdout.on("data", (chunk) => { stdout += chunk; });
    browser.stderr.on("data", (chunk) => { stderr += chunk; });
    browser.on("error", reject);
    browser.on("close", (code) => resolve({ code, stdout, stderr }));
  });
  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /data-result="pass"/, result.stdout);
});
