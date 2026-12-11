"use strict";
const assert = require("node:assert/strict");
require("./logic.js");
const { fresh, load, act, items, recipes, goal } = globalThis.Bay;
const state = fresh("Vale");
const play = (action, key) => act(state, action, key);
const unchanged = (action, key) => {
  const snapshot = structuredClone(state);
  play(action, key);
  assert.deepEqual(
    state,
    snapshot,
    action + " should have failed without changing the state",
  );
};
const advance = () => {
  const stage = state.stage;
  play("quest");
  assert.equal(state.stage, stage + 1);
};
assert.deepEqual(load(JSON.stringify(state)), state);
for (const invalid of [
  "null",
  "{",
  '{"version":42}',
  JSON.stringify({ ...state, bag: { wood: -2 } }),
  JSON.stringify({ ...state, harvested: { 0: null } }),
  JSON.stringify({ ...state, stage: 9 }),
  JSON.stringify({
    ...state,
    placed: [{ id: "shell", inside: true, x: 0, z: 1, rotation: 0 }],
  }),
]) {
  assert.equal(load(invalid), null);
}
play("daily");
unchanged("daily");
unchanged("sell", "honey");
unchanged("donate", "seed");
unchanged("buy", "koi");
unchanged("upgrade");
play("gather", "wood");
unchanged("craft", "stool");
unchanged("quest");
play("gather", "wood");
play("gather", "stone");
advance();
assert.deepEqual(state.bag, { seed: 3 });
play("talk", 0);
unchanged("talk", 0);
unchanged("quest");
play("talk", 1);
advance();
play("buy", "stool");
unchanged("quest");
play("sell", "stool");
play("buy", "wood");
play("buy", "wood");
play("craft", "stool");
assert.equal(state.bag.stool, 1);
assert.ok(!state.bag.wood);
advance();
for (const id of ["bass", "bee"]) {
  play("gather", id);
  play("gather", id);
  play("donate", id);
  unchanged("donate", id);
  assert.equal(state.bag[id], 1);
}
advance();
unchanged("gift", 0);
play("gather", "shell");
play("gift", 0);
unchanged("gift", 0);
assert.equal(state.friends[0], 10);
advance();
for (const [id, n] of Object.entries(recipes.lamp)) {
  for (let i = 0; i < n; i++) play("gather", id);
}
play("craft", "lamp");
unchanged("quest");
play("gather", "shell");
play("gather", "shell");
advance();
assert.equal(state.stage, 6);
assert.match(goal(state), /Archiv/);
unchanged("quest");
play("upgrade");
assert.equal(state.house, 1);
const before = state.coins;
play("sell", "bee");
assert.equal(state.coins, before + items.bee.price);
state.placed.push({ id: "stool", inside: true, x: 0, z: 1, rotation: Math.PI });
delete state.bag.stool;
state.garden.push({ x: 1, z: 3, at: Date.now() });
assert.deepEqual(load(JSON.stringify(state)), state);
for (const [id, ingredients] of Object.entries(recipes)) {
  const s = fresh("Vale");
  s.bag = { ...ingredients };
  act(s, "craft", id);
  assert.deepEqual(s.bag, { [id]: 1 });
  const result = items[id];
  const purchaseCost = Object.entries(ingredients).reduce(
    (sum, [key, count]) => sum + items[key].buy * count,
    0,
  );
  assert.ok(result.price < purchaseCost, "buy/craft/sell loop: " + id);
}
console.log(
  "Willow Bay • save validation, transactions, crafting, friendship, six story goals and house progress passed.",
);
