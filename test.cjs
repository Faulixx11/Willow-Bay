"use strict";
const assert = require("node:assert/strict");
require("./hotel.js");
require("./landscape.js");
require("./diving.js");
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
  JSON.stringify({ ...state, stage: 13 }),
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
require("./calendar.js");
const legacy = fresh("Mia");
for (const k of ["skin", "hat", "hairStyle", "errand", "trips"])
  delete legacy[k];
for (const k of ["friends", "lastGift", "met", "lastTalk"])
  legacy[k].length = 6;
legacy.friends[2] = 45;
const migrated = load(JSON.stringify(legacy));
assert.equal(migrated.friends.length, 12);
assert.equal(migrated.friends[2], 45);
assert.equal(load(JSON.stringify({ ...legacy, hat: "other" })), null);
const event = BayCalendar.info();
play("gather", event.request);
play("errand");
unchanged("errand");
for (let route = 0; route < 3; route++) {
  if (route < 2) unchanged("explore", route + 1 + ":0");
  const type = ["sea", "fossil", "forest"][route];
  for (let i = 0; i < 6; i++) {
    play("explore", route + ":" + i);
    unchanged("explore", route + ":" + i);
    play("donate", type + i);
  }
  advance();
}
for (const [id, [, , ingredients]] of Object.entries(Bay.dishes)) {
  for (const [key, n] of Object.entries(ingredients))
    for (let i = 0; i < n; i++) play("gather", key);
  play("cook", id);
  assert.equal(state.bag[id], 1);
}
advance();
state.placed.push({ id: "piano", inside: false, x: 1, z: 1, rotation: 0 });
advance();
for (let i = 6; i < 10; i++) {
  play("talk", i);
  play("gather", Bay.npcs[i].request);
  play("gift", i);
}
advance();
assert.equal(state.stage, 12);
assert.deepEqual(load(JSON.stringify(state)), state);
console.log(
  "Legacy migration, errands, 18 discoveries, cooking and all 12 story goals passed",
);
const estate = fresh("Anker");
act(estate, "deposit", "all");
assert.equal(estate.bank, 35);
act(estate, "withdraw", "all");
act(estate, "finance");
act(estate, "finance");
assert.equal(estate.house, 1);
act(estate, "repay", "all");
assert.equal(estate.debt, 85);
estate.coins = 20000;
act(estate, "repay", "all");
for (let i = 1; i < 10; i++) act(estate, "upgrade");
assert.equal(estate.house, 9);
assert.equal(
  estate.spent,
  Bay.upgrades.reduce((a, b) => a + b),
);
estate.stage = 6;
estate.collection = ["shell", "wood", "apple", "stone", "flower"];
estate.bag.pie = 1;
for (const k of [
  "toolpiano",
  "tile0",
  "toollamp",
  "tile1",
  "toolbed",
  "tile2",
  "wall",
  "plot",
  "finish",
  "welcome",
  "serve",
  "expand",
])
  act(estate, "hotelAction", k);
assert.equal(estate.hotel.done, 1);
assert.deepEqual(load(JSON.stringify(estate)), estate);
estate.bag.stone = 1;
BayLand.act(estate, "path", { x: 0, z: 0 }, 0, () => true);
assert.equal(estate.land.length, 1);
assert.deepEqual(load(JSON.stringify(estate)), estate);
BayLand.act(estate, "undo", { x: 0, z: 0 }, 0, () => true);
assert.equal(estate.bag.stone, 1);
assert.equal(estate.land.length, 0);
const previous = fresh("0.2");
for (const k of ["land", "hotel", "walls", "debt", "earned", "spent", "bank"])
  delete previous[k];
assert.deepEqual(load(JSON.stringify(previous)), fresh("0.2"));
assert.equal(new Set(BayDive.species).size, 34);
console.log("Bank, expansions, design, landscape, save upgrade passed");
const newcomer = Bay.arrive({
  ...fresh("Uma"),
  island: "Flieder",
  layout: 2,
  region: "south",
  climate: "mild",
  clock: "real",
  birthday: "02-29",
});
assert.deepEqual(load(JSON.stringify(newcomer)), newcomer);
act(newcomer, "camp", "2");
act(newcomer, "quest");
assert.equal(newcomer.stage, 0);
for (const [feature, level] of Object.entries(Bay.locks)) {
  newcomer.stage = level - 1;
  assert.equal(Bay.open(newcomer, feature), false);
  newcomer.stage = level;
  assert.equal(Bay.open(newcomer, feature), true);
}
newcomer.stage = 0;
act(newcomer, "feast");
assert.equal(newcomer.story.ready, false);
for (const i of [0, 1]) act(newcomer, "talk", i);
for (const id of ["apple", "wood"]) act(newcomer, "gather", id);
act(newcomer, "feast");
assert.equal(newcomer.story.ready, true);
assert.deepEqual(load(JSON.stringify(newcomer)), newcomer);
console.log("New story gates and saved profile passed");
