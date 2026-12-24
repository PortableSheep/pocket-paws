const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const vm = require("node:vm");

const source = readFileSync(require.resolve("./analytics.js"), "utf8");

function setup(hosts, hostname = "cats.vercel.app", protocol = "https:") {
  const scripts = [];
  const warnings = [];
  const context = {
    URL,
    location: { hostname, protocol },
    document: {
      querySelector: () => ({ content: hosts }),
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

test("analytics loads only on configured HTTPS deployment hosts", () => {
  for (const [hosts, host, protocol] of [
    ["", undefined, undefined],
    ["cats.vercel.app", "localhost", "http:"],
    ["cats.vercel.app", "portablesheep.github.io", "https:"],
    ["cats.vercel.app", "cats.vercel.app", "http:"],
    ["cats.vercel.app", "other.vercel.app", "https:"]
  ]) {
    const result = setup(hosts, host, protocol);
    assert.equal(result.scripts.length, 0);
    assert.equal(result.window.va, undefined);
  }
  const result = setup("generated.vercel.app,cats.example.com", "cats.example.com");
  assert.equal(result.scripts[0].src, "/_vercel/insights/script.js");
});

test("analytics permits only pageviews and removes URL details", () => {
  const { window, scripts, warnings } = setup("cats.vercel.app");
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].defer, true);
  const [command, beforeSend] = window.vaq[0];
  assert.equal(command, "beforeSend");
  const result = beforeSend({ type: "pageview", url: "https://cats.vercel.app/private?name=cat#secret" });
  assert.equal(result.url, "https://cats.vercel.app/");
  assert.equal(beforeSend({ type: "event", url: "https://cats.vercel.app/" }), null);
  assert.equal(beforeSend({ type: "other", url: "https://cats.vercel.app/" }), null);
  assert.equal(window.vaq.length, 1);
  assert.equal(window.PocketPawsAnalytics, undefined);
  scripts[0].error();
  assert.equal(warnings.length, 1);
});
