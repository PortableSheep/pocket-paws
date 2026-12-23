const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

const source = readFileSync(require.resolve("./analytics.js"), "utf8");

function setup(id, origin = "https://portablesheep.github.io", pathname = "/pocket-paws/") {
  const scripts = [];
  const warnings = [];
  const context = {
    URL,
    location: { origin, pathname },
    document: {
      querySelector: () => ({ content: id }),
      createElement: () => ({
        addEventListener(event, callback) { this[event] = callback; }
      }),
      head: { append: (script) => scripts.push(script) }
    },
    window: {},
    console: { warn: (...args) => warnings.push(args) }
  };
  vm.runInNewContext(source, context);
  return { ...context, scripts, warnings };
}

test("analytics is disabled without an ID and outside the production page", () => {
  for (const [id, origin, path] of [
    ["", undefined, undefined],
    ["pa-example", "http://localhost:8000", "/pocket-paws/"],
    ["pa-example", undefined, "/other/"],
    ["pa-example", undefined, "/pocket-paws-elsewhere/"]
  ]) {
    const result = setup(id, origin, path);
    assert.equal(result.scripts.length, 0);
    assert.equal(result.window.PocketPawsAnalytics, undefined);
  }
  const invalid = setup("pa-example.js?tracking");
  assert.equal(invalid.scripts.length, 0);
  assert.equal(invalid.warnings.length, 1);
});

test("configured site ID loads only the intended production script", () => {
  const html = readFileSync(require.resolve("./index.html"), "utf8");
  const matches = [...html.matchAll(/<meta name="plausible-script-id" content="([^"]*)">/g)];
  assert.equal(matches.length, 1);
  const id = matches[0][1];
  assert.equal(id, "pa-uQqzE8H3C5YAph6Fsd0yv");
  assert.equal(setup(id).scripts[0].src, `https://plausible.io/js/${id}.js`);
  assert.equal(setup(id, "http://localhost:8000").scripts.length, 0);
});

test("enabled analytics queues only named events and redacts request payloads", () => {
  const { window, scripts } = setup("pa-example");
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, "https://plausible.io/js/pa-example.js");
  assert.equal(scripts[0].referrerPolicy, "no-referrer");
  assert.equal(window.plausible.o.formSubmissions, false);
  assert.equal(window.plausible.o.fileDownloads, false);
  assert.equal(window.plausible.o.outboundLinks, false);
  for (const event of ["save_cat", "download_png", "share_cat", "shuffle_all"]) {
    window.PocketPawsAnalytics.track(event);
  }
  window.PocketPawsAnalytics.track("pageview");
  window.PocketPawsAnalytics.track("save-name");
  assert.deepEqual(Array.from(window.plausible.q, (call) => Array.from(call)), [
    ["save_cat"], ["download_png"], ["share_cat"], ["shuffle_all"]
  ]);
  const transform = window.plausible.o.transformRequest;
  for (const event of ["pageview", "save_cat", "download_png", "share_cat", "shuffle_all"]) {
    const payload = transform({
      n: event, u: "https://portablesheep.github.io/pocket-paws/?name=private#secret",
      r: "https://example.com/private?name=private", p: { cat: "private" }
    });
    assert.equal(payload.u, "https://portablesheep.github.io/pocket-paws/");
    assert.equal(payload.r, "https://example.com");
    assert.equal("p" in payload, false);
  }
  assert.equal(transform({ n: "Form: Submit", p: { name: "private" } }), null);
  assert.equal(transform({ n: "pageview", r: "not a URL" }).r, null);
  scripts[0].error();
  assert.equal(window.PocketPawsAnalytics, undefined);
});
