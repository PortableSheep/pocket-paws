const test = require("node:test");
const assert = require("node:assert/strict");
const Avatar = require("./avatar.js");

test("validates and copies complete character data", () => {
  const state = Avatar.defaultState();
  const copy = Avatar.validateState(state);
  copy.hair.transform.x = 12;
  assert.equal(state.hair.transform.x, 0);
  assert.throws(() => Avatar.validateState({ ...state, hair: { ...state.hair, option: 99 } }));
  assert.throws(() => Avatar.validateState({ ...state, hair: { ...state.hair, color: '"><script>' } }));
  assert.throws(() => Avatar.validateState({ ...state, hair: { ...state.hair, transform: { ...state.hair.transform, x: 31 } } }));
});

test("every color picker accepts the same expanded colors", () => {
  const shared = Avatar.palettes.fur;
  for (const category of Avatar.categories.filter((part) => !part.noColor)) {
    assert.deepEqual(Avatar.palettes[category.id].slice(0, shared.length), shared, category.id);
    const state = Avatar.defaultState();
    state[category.id].color = shared[9];
    if (category.options[0] === "None" || category.id === "eyeRight") state[category.id].option = 1;
    assert.doesNotThrow(() => Avatar.validateState(state), category.id);
    assert.ok(Avatar.render(state).includes(shared[9]), category.id);
  }
});

test("previous part colors and defaults remain valid", () => {
  const previous = {
    ears: ["#d9989d", "#d5a77f", "#b792ab", "#a6c3b4", "#e8c1be", "#8d7584"],
    markings: ["#d88d66", "#f8f2e7", "#a87560", "#776c7d", "#e4a4b1", "#c5a77f"],
    hair: ["#77545a", "#ba7e69", "#e9c88f", "#594e69", "#c795b2", "#a5bdab", "#efe8df"],
    eyes: ["#7d9d90", "#7896b3", "#b7889b", "#bb955e", "#8d7ba3", "#70595e"],
    eyeRight: ["#7d9d90", "#7896b3", "#b7889b", "#bb955e", "#8d7ba3", "#70595e"],
    mouth: ["#a2686c", "#c47e86", "#71545c", "#d79992", "#98617f"],
    outfit: ["#ae7480", "#87a797", "#d6ac72", "#8d8ca9", "#6f8797", "#efe8df"],
    accessory: ["#e6b968", "#d8959b", "#8a9eae", "#a28dae", "#8ba994", "#faf1df"],
    hat: ["#775f71", "#bd8290", "#8ca399", "#d6ac72", "#8a9bad", "#f0e2d4"],
    paws: ["#d9989d", "#d28f78", "#b7899f", "#a78984", "#e4bcc0"],
    wings: ["#f6eadb", "#c8bfdc", "#b6d6cf", "#e9b5c3", "#8d869c"],
    background: ["#e3e7d6", "#f2ddd6", "#e1dded", "#d6e8e7", "#f1e4c9", "#dcdfe6"]
  };
  for (const [id, colors] of Object.entries(previous)) {
    assert.equal(Avatar.defaultState()[id].color, colors[0], id);
    for (const color of colors) {
      const state = Avatar.defaultState();
      state[id].color = color;
      assert.equal(Avatar.validateState(state)[id].color, color, `${id}: ${color}`);
    }
  }
});

test("shuffle look preserves adjustments and changes items and colors", () => {
  const state = Avatar.defaultState();
  state.hair.transform = { x: 9, y: -7, scale: 110, rotation: 5 };
  const result = Avatar.randomize(state, false, () => 0.99);
  assert.deepEqual(result.hair.transform, state.hair.transform);
  assert.equal(result.hair.option, Avatar.categories.find((category) => category.id === "hair").options.length - 1);
  assert.equal(result.hair.color, Avatar.palettes.hair.at(-1));
  assert.equal(state.hair.option, 0);
});

test("shuffle all changes adjustable transforms within their supported bounds", () => {
  const result = Avatar.randomize(Avatar.defaultState(), true, () => 0.99);
  assert.deepEqual(result.hair.transform, { x: 30, y: 30, scale: 130, rotation: 20 });
  assert.deepEqual(result.fur.transform, Avatar.transformDefaults());
  assert.doesNotThrow(() => Avatar.validateState(result));
});

test("renders selected parts, colors and transforms in the exported SVG", () => {
  const state = Avatar.defaultState();
  const initial = Avatar.render(state);
  state.hair.option = 4;
  state.hair.color = Avatar.palettes.hair[2];
  state.hair.transform.x = 15;
  state.accessory.option = 1;
  const rendered = Avatar.render(state);
  assert.notEqual(rendered, initial);
  assert.match(rendered, /xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(rendered, /translate\(15 0\)/);
  assert.ok(rendered.includes(Avatar.palettes.hair[2]));
  assert.match(rendered, /<circle cx="274" cy="117" r="10"/);
});

test("each cat feature changes the character when a different item is selected", () => {
  const initial = Avatar.defaultState();
  for (const category of Avatar.categories) {
    const changed = Avatar.defaultState();
    changed[category.id].option = 1;
    if (category.id === "eyeRight") changed.eyeRight.color = Avatar.palettes.eyeRight[1];
    const baseline = structuredClone(initial);
    if (category.id === "otherEar") baseline.ears.option = changed.ears.option = 1;
    assert.notEqual(Avatar.render(changed), Avatar.render(baseline), `${category.id} should change the SVG`);
  }
});

test("right eye follows the left until two-tone is selected", () => {
  const state = Avatar.defaultState();
  state.eyeRight.color = Avatar.palettes.eyeRight[1];
  assert.match(Avatar.render(state), new RegExp(`cx="258" cy="209" rx="21" ry="29" fill="${state.eyes.color}"`));
  state.eyeRight.option = 1;
  assert.match(Avatar.render(state), new RegExp(`cx="258" cy="209" rx="21" ry="29" fill="${state.eyeRight.color}"`));
});

test("all selectable options render distinct, complete SVG content", () => {
  for (const category of Avatar.categories) {
    const variants = new Set();
    for (let option = 0; option < category.options.length; option++) {
      const state = Avatar.defaultState();
      state[category.id].option = option;
      if (category.id === "eyeRight") state.eyeRight.color = Avatar.palettes.eyeRight[1];
      if (category.id === "otherEar") state.ears.option = 1;
      const svg = Avatar.render(state);
      assert.doesNotMatch(svg, /undefined|NaN/, `${category.id}: ${category.options[option]}`);
      variants.add(svg);
    }
    assert.equal(variants.size, category.options.length, `${category.id} has duplicate renderings`);
  }
});

test("other ear follows the selected ears or uses its own style", () => {
  const state = Avatar.defaultState();
  state.ears.option = 4;
  const matching = Avatar.render(state);
  assert.match(matching, /M91 159 Q70 114 83 36/);
  state.otherEar.option = 3;
  const different = Avatar.render(state);
  assert.match(different, /viewBox="0 0 200 400"/);
  assert.match(different, /viewBox="200 0 200 400"/);
  assert.match(different, /M88 160 Q63 129 75 84/);
  assert.notEqual(different, matching);
});

test("new fur colors and playful items validate, render, and preserve adjustments", () => {
  const state = Avatar.defaultState();
  state.fur.color = Avatar.palettes.fur.at(-1);
  state.held.option = Avatar.categories.find((category) => category.id === "held").options.indexOf("Boba");
  state.held.transform.x = 12;
  state.accessory.option = Avatar.categories.find((category) => category.id === "accessory").options.indexOf("Headband");
  const copy = Avatar.validateState(state);
  const svg = Avatar.render(copy);
  assert.ok(svg.includes(state.fur.color));
  assert.match(svg, /M312 307h36l-4 40h-28Z/);
  assert.match(svg, /translate\(12 0\)/);
  assert.match(svg, /M119 150 Q124 67 200 67/);
});

test("independent cat layers combine and other eye can differ", () => {
  const state = Avatar.defaultState();
  state.otherEye.option = 3;
  state.horns.option = 4;
  state.facewear.option = 2;
  state.held.option = 3;
  state.tail.option = 2;
  const svg = Avatar.render(state);
  assert.match(svg, /viewBox="200 0 200 400"/);
  assert.match(svg, /M184 99 L200 30 L216 99/);
  assert.match(svg, /M317 361l27-45/);
  assert.match(svg, /M276 393 Q344 385 360 322/);
});

test("older cat saves migrate without losing their choices or accepting invalid data", () => {
  const oldKeys = ["fur", "ears", "markings", "hair", "eyes", "eyeRight", "mouth", "outfit", "accessory", "hat", "paws", "wings", "background"];
  const state = Avatar.defaultState();
  state.ears.option = 3;
  state.hair.option = 5;
  state.hair.transform.x = -12;
  const legacy = Object.fromEntries(oldKeys.map((key) => [key, state[key]]));
  const migrated = Avatar.migrateLegacyState(legacy);
  for (const key of oldKeys) assert.deepEqual(migrated[key], legacy[key]);
  assert.equal(migrated.horns.option, 0);
  assert.equal(migrated.otherEye.option, 0);
  assert.throws(() => Avatar.migrateLegacyState({ ...legacy, hair: { ...legacy.hair, option: 6 } }));
  const missing = { ...legacy };
  delete missing.ears;
  assert.throws(() => Avatar.migrateLegacyState(missing));
});

test("previous cat saves retain their choices and gain matching ears", () => {
  const state = Avatar.defaultState();
  state.ears.option = 5;
  state.held.option = 9;
  delete state.otherEar;
  const migrated = Avatar.migratePreviousState(state);
  assert.equal(migrated.ears.option, 5);
  assert.equal(migrated.held.option, 9);
  assert.equal(migrated.otherEar.option, 0);
  assert.throws(() => Avatar.migratePreviousState({ ...state, held: undefined }));
  assert.throws(() => Avatar.migratePreviousState(migrated));
});
