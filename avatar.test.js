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
    assert.notEqual(Avatar.render(changed), Avatar.render(initial), `${category.id} should change the SVG`);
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
      const svg = Avatar.render(state);
      assert.doesNotMatch(svg, /undefined|NaN/, `${category.id}: ${category.options[option]}`);
      variants.add(svg);
    }
    assert.equal(variants.size, category.options.length, `${category.id} has duplicate renderings`);
  }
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
