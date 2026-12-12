"use strict";
const $ = (id) => document.getElementById(id),
  T = THREE,
  B = Bay;
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(39, 1, 0.1, 110);
const renderer = new T.WebGLRenderer({ canvas: $("world"), antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const sky = new T.HemisphereLight(0xfff8df, 0xb6c4ac, 1.8),
  sun = new T.DirectionalLight(0xffedcd, 2);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -20,
  right: 20,
  top: 20,
  bottom: -20,
  near: 0.1,
  far: 90,
});
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.normalBias = 0.035;
scene.add(sky, sun, sun.target);
scene.background = new T.Color("#9cdded");
scene.fog = new T.FogExp2(0xade1ec, 0.023);
let quality = 1.5;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, quality));
  renderer.setSize(innerWidth, innerHeight, false);
}
onresize = resize;
resize();
const world = makeWorld(scene),
  panel = $("panel"),
  key = location.hash === "#reise" ? "willow-bay:reise" : "willow-bay:v1";
const voyages = makeVoyages(scene);
let route = -1,
  today = BayCalendar.info(),
  stamp = B.dayKey();
function travel(index) {
  if (index < 0 || index >= B.routes.length || data.stage < 6 + index) return;
  teleport(false, 0, 7);
  route = index;
  voyages.show(index);
  world.outside.visible = false;
  voyages.group.visible = true;
  refresh();
  notify(
    B.routes[index] +
      " · Sammle die Lichtpunkte. Rückfahrt am Steg oder im Journal.",
  );
}
let data,
  inside = false,
  playing = false,
  player,
  mode = "",
  current,
  focusNpc,
  toastId,
  fishing,
  audio,
  music = true,
  weather = "auto",
  hour = "day",
  zoom = 1,
  yaw = 0,
  angle = Math.PI,
  turn = 0,
  lastSave = "";
try {
  lastSave = localStorage.getItem(key) || "";
  data = B.load(lastSave) || B.load(localStorage.getItem(key + "-backup"));
} catch {}
const saved = !!data;
if (saved || location.hash === "#reise") {
  const other = document.createElement("button");
  other.textContent =
    location.hash === "#reise"
      ? "Zum ersten Spielstand"
      : "Zweite Insel · eigener Spielstand";
  other.style.cssText = "display:block;margin:12px auto;font-size:14px";
  other.onclick = () => {
    location.hash = location.hash === "#reise" ? "" : "reise";
    location.reload();
  };
  $("play").after(other);
}
data ||= B.fresh("Sam");
if (saved) $("play").textContent = "Weiterspielen　→";
const keys = new Set(),
  stick = { x: 0, z: 0 },
  pos = { x: 0, z: 4 };
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function notify(msg) {
  clearTimeout(toastId);
  $("toast").textContent = msg;
  toastId = setTimeout(() => ($("toast").textContent = ""), 3800);
}
function save() {
  const raw = JSON.stringify(data);
  try {
    if (localStorage.getItem(key) !== (lastSave || null)) {
      notify("Anderer Spielstand aktiv. Bitte exportieren und neu laden.");
      return;
    }
    if (B.load(lastSave)) localStorage.setItem(key + "-backup", lastSave);
    localStorage.setItem(key, raw);
    lastSave = raw;
  } catch {
    notify("Speicher nicht verfügbar. Bitte Spielstand exportieren.");
  }
}
function tone(hz, d = 0.24, volume = 0.04) {
  if (!audio || !music) return;
  let o = audio.createOscillator(),
    g = audio.createGain(),
    now = audio.currentTime;
  o.frequency.value = hz;
  o.connect(g).connect(audio.destination);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(volume, now + 0.025);
  g.gain.exponentialRampToValueAtTime(0.0001, now + d);
  o.start();
  o.stop(now + d);
}
const scores = [
  [294, 440, 554, 659, 0, 494, 440, 370, 330, 494, 587, 740, 659, 554, 440, 0],
  [392, 494, 587, 784, 740, 587, 494, 0, 440, 523, 659, 880, 784, 659, 523, 0],
  [
    330, 392, 494, 587, 494, 392, 370, 330, 294, 370, 440, 554, 494, 440, 370,
    0,
  ],
  [220, 330, 392, 494, 440, 392, 330, 0, 247, 370, 440, 554, 494, 370, 330, 0],
];
let note = 0;
setInterval(() => {
  if (playing && !document.hidden)
    tone(scores[route + 1][note++ % 16] || 220, 1.6, 0.012);
}, 850);
function makePlayer() {
  if (player) {
    player.userData.dispose?.();
    scene.remove(player);
  }
  player = actor(-1, data.color, data.hair, data);
  scene.add(player);
}
makePlayer();
const people = [
  [-2, 1],
  [4, 5],
  [-3, 13],
  [9, 1],
  [-9, 6],
  [3, -7],
  [-5, 8],
  [6, 10],
  [-12, 0],
  [1, 17],
  [10, -6],
  [-8, -10],
].map(([x, z], i) => {
  if (!clearAt({ x, z })) {
    outer: for (let r = 1; r < 10; r++)
      for (let a = 0; a < 6.28; a += 0.4) {
        const point = { x: x + r * Math.cos(a), z: z + r * Math.sin(a) };
        if (clearAt(point)) {
          x = point.x;
          z = point.z;
          break outer;
        }
      }
  }
  const model = actor(i);
  world.outside.add(model);
  model.position.set(x, 0, z);
  return { x, z, baseX: x, baseZ: z, model, i, type: "npc" };
});
const titles = {
  home: "Dein Haus",
  shop: "Markt",
  archive: "Archiv",
  workbench: "Werkbank",
  beacon: "Leuchtturm",
  fish: "Angeln",
  hotel: "Rezeption",
  exit: "Nach draußen",
  garden: "Beet",
  placed: "Möbel",
};
const entries = Object.entries(B.items),
  name = (id) => B.items[id].name;
function clearAt(p, r = 0.32) {
  return (
    Math.hypot(p.x, p.z) < 23.8 &&
    world.blocks.every((b) => distance(b, p) > b.r + r)
  );
}
const resources = [];
function addResource(id, x, z) {
  const p = { x, z, type: "resource", id, i: resources.length };
  if (
    !clearAt(p, 0.55) ||
    world.spots.some((b) => distance(b, p) < 1.9) ||
    resources.some((b) => distance(b, p) < 1.6)
  )
    return;
  p.model = world.resource(id);
  p.model.position.set(x, 0, z);
  world.outside.add(p.model);
  resources.push(p);
}
addResource("wood", 1.6, 4);
addResource("stone", -1, 6);
addResource("wood", 3, 2);
let seed = 72;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bugs = entries.filter(([, a]) => a.kind === "bug").map(([id]) => id);
for (let i = 0; i < 110; i++) {
  let a = rand() * 6.283,
    r = i < 22 ? 21 + rand() * 2 : 3 + rand() * 17;
  addResource(
    i < 22
      ? "shell"
      : [
          "wood",
          "apple",
          "stone",
          "flower",
          "honey",
          bugs[Math.floor(rand() * bugs.length)],
        ][i % 6],
    Math.sin(a) * r,
    Math.cos(a) * r,
  );
}
for (const id of bugs) {
  for (
    let attempt = 0;
    attempt < 80 && !resources.some((p) => p.id === id);
    attempt++
  )
    addResource(id, rand() * 30 - 15, rand() * 26 - 13);
}
const props = new Map();
const dyes = ["Natur", "Lagune", "Koralle", "Lavendel"],
  paint = new Map();
function recolor(mesh, dye = 0) {
  mesh.traverse((obj) => {
    if (!obj.isMesh || !obj.material.color) return;
    const base = (obj.userData.base ??= obj.material);
    if (!dye) {
      obj.material = base;
      return;
    }
    const key = base.uuid + ":" + dye;
    if (!paint.has(key)) {
      const material = base.clone();
      const hsl = base.color.getHSL({});
      material.color.setHSL([0, 0.48, 0.02, 0.74][dye], 0.54, hsl.l);
      paint.set(key, material);
    }
    obj.material = paint.get(key);
  });
}
let roomIndex = 0;
const reception = new T.Group();
world.inside.add(reception);
const lobbyFurniture = [
  ["table", 0, -1.7],
  ["sofa", -3, 0],
  ["planter", 3, 2],
  ["shelf", 3, -3],
  ["lamp", -2, -2],
  ["rug", 0, 1],
];
for (const [id, x, z] of lobbyFurniture) {
  const part = world.furniture(id);
  part.position.set(x, 0, z);
  reception.add(part);
}
const host = actor(9);
host.position.set(0, 0, -2.8);
reception.add(host);
const lobbyOpen = () =>
  data.stage >= 6 && data.house >= 1 && data.collection.length >= 5;
const lobby = () => inside && roomIndex === 6;
const rooms = [
  "Wohnzimmer",
  "Wintergarten",
  "Atelier",
  "Gästezimmer",
  "Dachstudio",
  "Keller",
];
const palettes = [
  "Sand",
  "Salbei",
  "Lavendel",
  "Rosenholz",
  "Lagune",
  "Abendgold",
];
const wall = new T.Mesh(
  new T.BoxGeometry(10.55, 3.98, 0.01),
  new T.MeshStandardMaterial(),
);
wall.position.set(0, 2.1, -4.4);
world.inside.add(wall);
function sameRoom(p) {
  return p.inside === inside && (!inside || (p.room || 0) === roomIndex);
}
const hearth = new T.Group();
world.outside.add(hearth);
const flame = new T.Mesh(
  new T.IcosahedronGeometry(0.42, 1),
  new T.MeshBasicMaterial({ color: 0xffae33 }),
);
flame.position.y = 0.57;
hearth.add(flame);
for (let i = 0; i < 8; i++) {
  const rock = new T.Mesh(
    new T.DodecahedronGeometry(0.24),
    new T.MeshStandardMaterial({ color: 0x806758 }),
  );
  rock.position.set(
    Math.sin((i * Math.PI) / 4) * 0.68,
    0.16,
    Math.cos((i * Math.PI) / 4) * 0.68,
  );
  hearth.add(rock);
}
const firelight = new T.PointLight(0xff9c45, 4, 5);
firelight.position.y = 1.1;
hearth.add(firelight);
let setupKey = "",
  crossing = 0;
const escapeText = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const campNames = ["Westwiese", "Sonnenhang", "Strandhain"];
const unlocks = [
  "Angel, Insekten und Archiv",
  "Küstenmarkt",
  "Wohnhaus und Inselbank",
  "Küche",
  "Tauchbucht",
  "Fähre und Designstudio",
  "Inselgestaltung und Bernsteinstrand",
  "Nebelwald",
];
const activePeople = () => people.filter((p) => p.model.visible);
function campSpot() {
  if (!data.story || data.story.camp < 0 || data.stage >= 3) return null;
  const c = world.camps[data.story.camp];
  return { x: c.x, z: c.z + 2, type: "tent" };
}
function refresh() {
  const story = data.story;
  hearth.visible = !!story && !story.ready && story.camp >= 0;
  const nextKey = story
    ? [story.camp, story.layout, data.stage, story.region, story.climate].join(
        ":",
      )
    : "legacy";
  if (nextKey !== setupKey) {
    if (!setupKey) hour = story ? "auto" : "day";
    setupKey = nextKey;
    world.setup(
      story?.layout ?? 0,
      story?.camp ?? null,
      story ? data.stage : 12,
    );

    stamp = "";
  }
  people.forEach(
    (p, i) => (p.model.visible = !story || i < 2 + Math.min(10, data.stage)),
  );

  reception.visible = lobby();
  wall.material.color.set(
    [0xf8ddaa, 0xaad7af, 0xb6ade8, 0xed9b99, 0x83ccda, 0xe9aa57][
      lobby() ? 4 : data.walls[roomIndex]
    ],
  );
  const day = B.dayKey();
  if (stamp !== day) {
    stamp = day;
    today = BayCalendar.info();
    if (story?.region === "south")
      today.season =
        {
          Winter: "Sommer",
          Sommer: "Winter",
          Frühling: "Herbst",
          Herbst: "Frühling",
        }[today.season] || today.season;
    if (story?.climate === "warm" && today.weather === "Schneefall")
      today.weather = "Regen";
  }
  if (route >= 0)
    voyages.points.forEach(
      (p, i) => (p.model.visible = data.trips[route + ":" + i] !== day),
    );
  const all = new Set([...data.placed, ...data.garden]);
  for (let [p, mesh] of props)
    if (!all.has(p)) {
      mesh.removeFromParent();
      props.delete(p);
    }
  for (let p of all) {
    const id =
      p.id || (Date.now() - p.at >= 120000 ? p.crop || "carrot" : "sprout");
    if (props.get(p)?.name === id) continue;
    props.get(p)?.removeFromParent();
    const mesh = p.id ? world.furniture(id) : world.resource(id);
    if (p.id) recolor(mesh, p.dye);
    mesh.name = id;
    mesh.position.set(p.x, 0, p.z);
    mesh.rotation.y = p.rotation || 0;
    (p.inside ? world.inside : world.outside).add(mesh);
    props.set(p, mesh);
  }
  for (const [p, mesh] of props) {
    mesh.visible = !p.inside || (p.room || 0) === roomIndex;
    if (!p.inside) mesh.position.y = BayLand.height(data, p);
  }
  for (let r of resources)
    r.model.visible =
      (!story || data.stage >= 1 || B.items[r.id].kind !== "bug") &&
      (!campSpot() || distance(r, world.camps[story.camp]) > 1.8) &&
      !(Date.now() - data.harvested[r.i] < 90000);
  if (world.beaconLight) world.beaconLight.visible = data.stage >= 6;
  $("coins").textContent = "◉  " + data.coins;
  const [title, goal] = B.goal(data).split(" · ");
  $("goal").innerHTML =
    "<small>✦ Journal · " +
    (route >= 0 ? B.routes[route] : title) +
    "</small>" +
    (route >= 0
      ? voyages.points.filter((p) => p.model.visible).length +
        " Fundorte übrig · Steg im Süden"
      : goal);
}
function act(action, id) {
  const stage = data.stage;
  let msg = B.act(data, action, id);
  if (data.stage > stage && data.story && unlocks[stage])
    msg += " Neu: " + unlocks[stage] + ".";
  save();
  refresh();
  tone(660);
  return msg;
}
const btn = (a, label, id = "", cls = "") =>
  !B.open(data, a)
    ? ""
    : '<button class="' +
      cls +
      '" data-do="' +
      a +
      '" data-key="' +
      id +
      '">' +
      label +
      "</button>";
function show(title, body, feedback = "") {
  keys.clear();
  stick.x = stick.z = 0;
  panel.innerHTML =
    (playing ? btn("close", "×", "", "close") : "") +
    "<h2>" +
    title +
    "</h2>" +
    body +
    '<div id="feedback"></div>';
  $("feedback").textContent = feedback;
  if (!panel.open) panel.showModal();
}
function close() {
  if (hearth.visible && data.story?.ready) {
    hour = "auto";
    hearth.visible = false;
  }
  panel.close();
  mode = "";
  keys.clear();
}
const row = (text, action, detail = "") =>
  '<div class="line"><span>' +
  text +
  "<small>" +
  detail +
  "</small></span>" +
  action +
  "</div>";
function menu(kind, msg = "") {
  if (!B.open(data, kind))
    return notify(
      "Freischaltung: Kapitel " + (B.locks[kind] || "Willkommensabend"),
    );
  mode = kind;
  if (kind === "camp" || (kind === "journal" && data.story?.camp === -1)) {
    return show(
      "Willkommen auf " + escapeText(data.story.island),
      "<p>Mira wartet am Dorfplatz. Wo möchtest du dein Zelt aufstellen?</p>" +
        campNames
          .map((label, i) =>
            row(
              label,
              btn("camp", "Hier wohnen", i),
              ["Westlich vom Platz", "Am östlichen Weg", "Nah am Anleger"][i],
            ),
          )
          .join(""),
    );
  }
  if (kind === "journal" && data.story && !data.story.ready)
    return show(
      "Der erste Abend",
      "<p>" +
        B.goal(data) +
        "</p><p>Gehe mit WASD oder dem Stick. Nähere dich einem Ziel und drücke E oder tippe auf die Aktion. Am Kompass findet das Treffen statt.</p>" +
        btn("map", "Karte") +
        btn("bag", "Tasche"),
    );

  const bag = Object.entries(data.bag).filter(([, n]) => n > 0);
  const goods =
    bag
      .map(([id, n]) =>
        row(
          name(id) + " × " + n,
          kind === "shop"
            ? btn("sell", "+" + B.items[id].price + " ◉", id)
            : B.items[id].kind === "furniture"
              ? btn("place", "Stellen", id)
              : B.items[id].kind === "seed"
                ? btn("plant", "Säen", id)
                : "",
          kind === "bag" ? "Wert " + B.items[id].price + " ◉" : "",
        ),
      )
      .join("") || "<p>Die Tasche ist leer.</p>";
  if (kind === "dive")
    return show(
      "Tauchbucht",
      BayDive.render(data, btn, row) + btn("journal", "Journal"),
      msg,
    );
  if (kind === "hotel")
    return show(
      "Hafenhotel · Designstudio",
      data.stage >= 6
        ? (lobbyOpen() && !lobby()
            ? btn("lobby", "Zur Rezeption", "", "primary")
            : "") + BayHotel.render(data, btn, row)
        : "<p>Eröffne die Abendfähre in Kapitel 6.</p>",
      msg,
    );
  if (kind === "land")
    return show(
      "Inselgestaltung",
      inside || route !== -1
        ? "<p>Gehe zurück auf die Hauptinsel.</p>"
        : BayLand.render(data, btn, row),
      msg,
    );
  if (kind === "bank")
    return show(
      "Inselbank",
      '<section class="postcard">Tasche · ' +
        data.coins +
        " ◉<br>Sparbuch · " +
        data.bank +
        " ◉<br>Hausrate offen · " +
        data.debt +
        " ◉</section>" +
        [
          ["deposit", "Einzahlen"],
          ["withdraw", "Abheben"],
          ["repay", "Tilgen"],
        ]
          .map(([a, label]) =>
            row(label, btn(a, "Bis 25") + btn(a, "Alles", "all")),
          )
          .join("") +
        "<p>Seit Kontoeröffnung · Einnahmen " +
        data.earned +
        " ◉ · Ausgaben " +
        data.spent +
        " ◉</p><p>Keine Zinsen oder Fristen. Die nächste Erweiterung ist nach der Tilgung möglich.</p>" +
        btn("journal", "Journal"),
      msg,
    );
  if (kind === "journal" || (kind === "map" && route >= 0)) {
    const remaining = B.routes
      .map((label, i) =>
        row(
          label,
          data.stage >= 6 + i
            ? btn("travel", "Ablegen", i)
            : "🔒 Kapitel " + (6 + i),
          data.stage >= 6 + i
            ? Array.from(
                { length: 6 },
                (_, j) => data.trips[i + ":" + j] === B.dayKey(),
              ).filter(Boolean).length + " / 6 heute"
            : "Am Leuchtturm freischalten",
        ),
      )
      .join("");
    show(
      data.story
        ? escapeText(data.story.island) + " · Journal"
        : "Inseljournal",
      '<section class="postcard"><strong>' +
        today.season +
        " · " +
        today.weather +
        "</strong><h3>" +
        today.event +
        "</h3>" +
        today.forecast +
        "</section>" +
        row(
          name(today.request) + " liefern",
          data.errand === B.dayKey()
            ? "✓ Erledigt"
            : btn("errand", "+" + today.reward + " ◉"),
          "Tagesauftrag",
        ) +
        "<h3>Abendfähre · " +
        data.stage +
        " / " +
        B.quests.length +
        "</h3><p>" +
        B.goal(data) +
        "</p>" +
        btn("kitchen", "Küche") +
        btn("catalog", "Fundbuch") +
        btn("neighbors", "Nachbarn") +
        "<h3>Inselprojekte</h3>" +
        btn("dive", "Tauchen") +
        btn(
          "hotel",
          data.stage >= 6 ? "Hafenhotel & Studio" : "Hotel · Kapitel 6",
        ) +
        btn("land", "Gestalten") +
        btn("bank", "Inselbank") +
        btn("photo", "Foto speichern") +
        (inside && !lobby() ? btn("home", "Zimmer wechseln") : "") +
        (data.story && data.stage < 6
          ? "<p>Als Nächstes: " + unlocks[data.stage] + "</p>"
          : "<h3>Fahrplan</h3>") +
        (route >= 0
          ? btn("return", "Zurück nach Willow Bay", "", "primary")
          : data.story && data.stage < 6
            ? ""
            : remaining),
      msg,
    );
    return;
  }
  if (kind === "neighbors")
    return show(
      "Nachbarschaft",
      B.npcs
        .slice(0, activePeople().length)
        .map((n, i) =>
          row(
            n.name,
            "♡ " + data.friends[i],
            data.lastGift[i] === B.dayKey()
              ? "Heute beschenkt"
              : data.met[i]
                ? "Wünscht sich " + name(n.request)
                : "Noch nicht vorgestellt",
          ),
        )
        .join("") + btn("journal", "Zurück"),
    );
  if (kind === "kitchen")
    return show(
      "Inselküche",
      "<p>Kaufe Saat am Markt. Pflanze draußen und ernte nach zwei Minuten.</p>" +
        Object.entries(B.dishes)
          .map(([id, [label, value, cost]]) =>
            row(
              label,
              btn("cook", "Kochen", id),
              Object.entries(cost)
                .map(([k, n]) => name(k) + " " + (data.bag[k] || 0) + "/" + n)
                .join(" · ") +
                " · Wert " +
                value +
                " ◉",
            ),
          )
          .join("") +
        btn("journal", "Zurück"),
      msg,
    );
  if (kind === "bag")
    show(
      "Deine Tasche",
      btn("journal", "Inseljournal") +
        btn("kitchen", "Küche") +
        goods +
        "<p>Am Markt kannst du deine Funde verkaufen. Säe draußen und ernte nach zwei Minuten.</p>" +
        btn("style", "Aussehen") +
        btn("catalog", "Fundbuch"),
      msg,
    );
  if (kind === "shop")
    show(
      "Küstenmarkt · " + data.coins + " ◉",
      "<h3>Verkaufen</h3>" +
        goods +
        "<h3>Kaufen</h3>" +
        entries
          .filter(([, v]) => v.buy)
          .map(([id, v]) => row(v.name, btn("buy", v.buy + " ◉", id)))
          .join(""),
      msg,
    );
  if (kind === "workbench")
    show(
      "Werkbank",
      Object.entries(B.recipes)
        .map(([id, cost]) =>
          row(
            name(id),
            btn("craft", "Bauen", id),
            Object.entries(cost)
              .map(([k, n]) => name(k) + " " + (data.bag[k] || 0) + "/" + n)
              .join(" · "),
          ),
        )
        .join(""),
      msg,
    );
  if (kind === "archive" || kind === "catalog")
    show(
      "Fundbuch · " +
        data.collection.length +
        " / " +
        entries.filter(([, v]) => !["seed", "furniture"].includes(v.kind))
          .length,
      entries
        .filter(([, v]) => !["seed", "furniture"].includes(v.kind))
        .map(([id, v]) =>
          row(
            v.name,
            data.collection.includes(id)
              ? "✓"
              : kind === "archive" && data.bag[id]
                ? btn("donate", "Spenden", id)
                : "—",
          ),
        )
        .join(""),
      msg,
    );
  if (kind === "npc") {
    let i = focusNpc,
      n = B.npcs[i];
    show(
      n.name + "　♡ " + data.friends[i],
      "<p>" +
        msg +
        "</p>" +
        btn("talk", "Plaudern") +
        btn("gift", name(n.request) + " schenken"),
    );
  }
  if (kind === "beacon")
    show(
      "Die Abendfähre",
      "<p>" +
        B.goal(data) +
        "</p>" +
        (data.stage < B.quests.length
          ? btn("quest", "Aufgabe abschließen", "", "primary")
          : "✦ Das Leuchtfeuer brennt."),
      msg,
    );
  if (kind === "home")
    show(
      "Dein Zuhause",
      "<p>Stufe " +
        data.house +
        " · Platz für " +
        (6 + data.house * 6) +
        " Möbelstücke</p>" +
        btn("enter", "Eintreten", "", "primary") +
        rooms
          .slice(1, 1 + Math.min(5, Math.max(0, data.house - 2)))
          .map((n, i) => btn("enter", n, i + 1))
          .join("") +
        (inside
          ? row(
              rooms[roomIndex],
              btn(
                "wall",
                "Wandfarbe · " + palettes[lobby() ? 4 : data.walls[roomIndex]],
              ),
            )
          : "") +
        btn("bank", "Inselbank") +
        (data.debt
          ? "Offene Rate: " + data.debt + " ◉"
          : data.house < B.upgrades.length
            ? btn("finance", "Zinsfrei finanzieren") +
              btn("upgrade", "Ausbauen · " + B.upgrades[data.house] + " ◉")
            : ""),
      msg,
    );
  if (kind === "map") {
    const dot = (p, label, color) =>
      '<circle cx="' +
      (155 + p.x * 5.4) +
      '" cy="' +
      (146 + p.z * 5.4) +
      '" r="5" fill="' +
      color +
      '"/><text x="' +
      (155 + p.x * 5.4) +
      '" y="' +
      (137 + p.z * 5.4) +
      '" text-anchor="middle">' +
      label +
      "</text>";
    show(
      "Inselkarte",
      '<svg viewBox="0 0 310 295"><rect width="310" height="295" rx="24" fill="#9adbd8"/><circle cx="155" cy="146" r="132" fill="#fbe4a6"/><circle cx="155" cy="146" r="113" fill="#a5ce8a"/>' +
        world.spots
          .filter((p) => p.type !== "exit" && B.open(data, p.type))
          .map((p) => dot(p, titles[p.type], "#47625a"))
          .join("") +
        activePeople()
          .map((p) =>
            dot(p, data.story && !data.story.ready ? B.names[p.i] : "", "#fff"),
          )
          .join("") +
        (campSpot() ? dot(campSpot(), "Zelt", "#ae642a") : "") +
        dot(
          inside
            ? campSpot() || world.spots.find((p) => p.type === "home")
            : pos,
          "Du",
          "#dc5241",
        ) +
        "</svg><p>" +
        B.goal(data) +
        "</p><small>Weiße Punkte zeigen deine Nachbarn. Am südlichen Steg kannst du angeln.</small>",
    );
  }
  if (kind === "style") {
    show(
      playing ? "Dein Stil" : "Willkommen in der Bucht",
      (!playing
        ? '<p>Seit einem Sturm bleibt der Leuchtturm dunkel. Bring mit deinen neuen Nachbarn die Abendfähre zurück.</p><label>Name<input id="name" maxlength="24" value="Sam"></label>'
        : "") +
        '<label>Jacke<input type="color" id="color" value="' +
        data.color +
        '"></label><label>Haare<input type="color" id="hair" value="' +
        data.hair +
        '"></label><label>Hautton<input id="skin" type="color" value="' +
        data.skin +
        '"></label>' +
        ["hairStyle", "hat"]
          .map(
            (key, i) =>
              "<label>" +
              (i ? "Hut" : "Frisur") +
              '<select id="' +
              key +
              '">' +
              Object.entries(
                i
                  ? { none: "Keiner", straw: "Strohhut", cap: "Kappe" }
                  : { classic: "Klassisch", bun: "Dutt", curls: "Locken" },
              )
                .map(
                  ([v, n]) =>
                    '<option value="' +
                    v +
                    '" ' +
                    (data[key] === v ? "selected" : "") +
                    ">" +
                    n +
                    "</option>",
                )
                .join("") +
              "</select></label>",
          )
          .join("") +
        "<p>WASD oder Pfeiltasten zum Laufen, E zum Interagieren. Auf dem Handy nutzt du den Kreis links unten.</p>" +
        btn("begin", playing ? "Übernehmen" : "Einziehen", "", "primary"),
    );
  }
  if (kind === "settings") {
    show(
      "Inselmenü",
      "<p>WASD / Pfeile · Laufen<br>Shift · Rennen　 E · Aktion<br>Q / R · Kamera drehen　 Mausrad · Zoom<br>J · Inseljournal　 I · Tasche　 M · Karte　 Esc · Zurück</p>" +
        btn("sound", music ? "Ton ausschalten" : "Ton einschalten") +
        btn("quality", quality === 1.5 ? "Grafik reduzieren" : "Hohe Grafik") +
        btn("rotate", "Kamera ↻") +
        btn("zoom", "Zoom") +
        '<label>Licht<select id="hour"><option value="auto">Ortszeit</option><option value="day">Tag</option><option value="sunset">Abend</option><option value="night">Nacht</option></select></label><label>Wetter<select id="weather"><option value="auto">Automatisch</option><option value="clear">Klar</option><option value="rain">Regen</option></select></label><p>Automatisches Speichern in diesem Browser</p>' +
        btn("export", "Sicherung herunterladen") +
        '<label>Sicherung laden<input type="file" id="file" accept=".json"></label>' +
        btn("return", "Zum Dorfplatz"),
    );
    $("hour").value = hour;
    $("weather").value = weather;
  }
}
function teleport(room, x, z, index = 0) {
  roomIndex = index;
  route = -1;
  voyages.group.visible = false;
  inside = room;
  refresh();
  world.inside.visible = room;
  world.outside.visible = !room;
  pos.x = x;
  pos.z = z;
  yaw = 0;
  current = null;
  fishing = null;
  close();
}
function place(id) {
  if (lobby()) return menu("bag", "Einrichten kannst du dein eigenes Haus.");
  if (route >= 0) return menu("bag", "Nur in Willow Bay möglich.");
  const plant = B.items[id].kind === "seed",
    p = { x: pos.x + Math.sin(angle) * 1.6, z: pos.z + Math.cos(angle) * 1.6 };
  if (!data.bag[id]) return;
  if (plant && (inside || Math.hypot(p.x, p.z) > 20))
    return menu("bag", "Suche eine freie Grasfläche draußen.");
  if (
    !plant &&
    inside &&
    data.placed.filter((o) => o.inside).length >= 6 + 6 * data.house
  )
    return menu("bag", "Für weitere Möbel brauchst du einen Ausbau.");
  if (
    (inside ? Math.abs(p.x) > 4.4 || Math.abs(p.z) > 3.5 : !clearAt(p, 0.8)) ||
    world.spots.some(
      (o) => (o.type === "exit") === inside && distance(o, p) < 1.25,
    ) ||
    data.placed.some((o) => sameRoom(o) && distance(o, p) < 1.5) ||
    (!inside && data.garden.some((o) => distance(o, p) < 1.2))
  )
    return menu(
      "bag",
      "Vor dir ist zu wenig Platz. Versuche eine andere Stelle.",
    );
  if (plant) data.garden.push({ ...p, crop: B.crops[id], at: Date.now() });
  else
    data.placed.push({
      ...p,
      id,
      inside,
      room: inside ? roomIndex : 0,
      rotation: angle + Math.PI,
    });
  if (!--data.bag[id]) delete data.bag[id];
  close();
  save();
  refresh();
  notify(plant ? name(B.crops[id]) + " wächst." : "Aufgestellt!");
  tone(490);
}
function candidates() {
  if (route >= 0)
    return [
      { x: 0, z: 7, type: "dock" },
      ...voyages.points
        .map((p, i) => ({ ...p, i, type: "treasure" }))
        .filter((p) => p.model.visible),
    ]
      .filter((p) => distance(p, pos) < 2.1)
      .sort((a, b) => distance(a, pos) - distance(b, pos));
  if (lobby())
    return [
      { x: 0, z: -1.7, type: "hotel" },
      { x: 0, z: 4, type: "exit" },
    ].filter((p) => distance(p, pos) < 2.1);
  let list = world.spots.filter(
    (p) => (p.type === "exit") === inside && B.open(data, p.type),
  );
  if (!inside && campSpot()) list.push(campSpot());
  if (!inside && data.story && !data.story.ready)
    list.push({ type: "feast", x: 0, z: 0 });
  if (!inside)
    list.push(
      ...activePeople(),
      ...resources.filter((p) => p.model.visible),
      ...data.garden.map((p) => ({ ...p, type: "garden", source: p })),
    );
  list.push(
    ...data.placed
      .filter(sameRoom)
      .map((p) => ({ ...p, type: "placed", source: p })),
  );
  return list
    .filter((p) => distance(p, pos) < (p.type === "resource" ? 1.75 : 2.1))
    .sort((a, b) => distance(a, pos) - distance(b, pos));
}
function label(p) {
  if (p.type === "tent") return "Zelt betreten";
  if (p.type === "feast") return "Willkommensabend";
  if (p.type === "dock") return "Heimfahrt";
  if (p.type === "treasure") return "Untersuchen";
  return p.type === "npc"
    ? B.names[p.i]
    : p.type === "resource"
      ? name(p.id)
      : p.type === "placed"
        ? name(p.id)
        : titles[p.type];
}
function interact(p) {
  if (!p) return menu("map");
  if (p.type === "tent") return teleport(true, 0, 1.5);
  if (p.type === "feast") {
    const message = act("feast");
    if (!data.story.ready) return notify(message);
    hearth.visible = true;
    hour = "sunset";
    for (const [i, n] of people.slice(0, 2).entries()) {
      n.x = i ? 1.6 : -1.6;
      n.z = 0;
    }
    return show(
      "Unter den Lichterketten",
      "<p>" +
        message +
        "</p><p>Neu · Werkbank, Kamera, Tagesauftrag und Leuchtturm. Du erhältst 35 ◉ und drei Karottensamen.</p>" +
        btn("celebrated", "Das Abenteuer beginnt", "", "primary"),
    );
  }
  if (p.type === "exit" && campSpot())
    return teleport(false, campSpot().x, campSpot().z);
  if (p.type === "dock") return teleport(false, 0, 21);
  if (p.type === "treasure") return notify(act("explore", route + ":" + p.i));
  if (p.type === "exit")
    return lobby() ? teleport(false, 0, 21) : teleport(false, -6, -1.3);
  if (p.type === "npc") {
    focusNpc = p.i;
    return menu("npc", act("talk", p.i));
  }
  if (p.type === "resource") {
    if (!p.model.visible) return;
    data.harvested[p.i] = Date.now();
    return notify(act("gather", p.id));
  }
  if (p.type === "garden") {
    const left = 120000 - Date.now() + p.at;
    if (left > 0)
      return notify("Ernte in " + Math.ceil(left / 1000) + " Sekunden");
    data.garden.splice(data.garden.indexOf(p.source), 1);
    return notify(act("gather", p.crop || "carrot"));
  }
  if (p.type === "placed") {
    current = p;
    return show(
      name(p.id),
      btn("take", "Einpacken") +
        btn("spin", "Drehen") +
        btn("dye", "Färben · " + dyes[((p.dye || 0) + 1) % 4]),
    );
  }
  if (p.type === "fish") {
    close();
    fishing = performance.now() + 1500 + Math.random() * 3000;
    return notify("Warte, bis etwas anbeißt …");
  }
  menu(p.type);
}
function use() {
  if (fishing) {
    let delay = performance.now() - fishing;
    fishing = null;
    if (delay < 0 || delay > 2100)
      return notify("Entwischt! Versuch es noch einmal.");
    const fish = entries.filter(([, a]) => a.kind === "fish");
    return notify(
      act("gather", fish[Math.floor(Math.random() * fish.length)][0]),
    );
  }
  const list = candidates();
  if (list.length > 1) {
    nearby = list;
    return show(
      "In deiner Nähe",
      list.map((p, i) => btn("pick", label(p), i)).join(""),
    );
  }
  interact(list[0]);
}
let nearby = [];
function start() {
  BayLand.sync(data, world.outside);
  playing = true;
  $("title").hidden = true;
  $("hud").hidden = false;
  close();
  makePlayer();
  refresh();
  if (data.story?.camp === -1) return menu("camp");
  if (data.story && !data.story.ready) return notify(B.goal(data));
  notify(act("daily") || "Willkommen zurück, " + data.name + "!");
}
$("play").onclick = () => {
  if (window.AudioContext) audio = new AudioContext();
  tone(440);
  if (saved) return start();
  BayTerminal.open(panel, (profile) => {
    data = B.arrive(profile);
    makePlayer();
    refresh();
    save();
    player.visible = false;
    $("title").hidden = true;
    crossing = performance.now();
  });
};
panel.oncancel = (e) => {
  e.preventDefault();
  if (data.story?.camp === -1) return;
  if (hearth.visible && data.story?.ready) {
    hour = "auto";
    hearth.visible = false;
  }
  if (playing) close();
  else panel.close();
};
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-do]");
  if (!target) return;
  const { do: a, key: id } = target.dataset;
  switch (a) {
    case "celebrated":
      hour = "auto";
      hearth.visible = false;
      return close();
    case "camp": {
      act("camp", id);
      const spot = campSpot();
      teleport(false, spot.x, spot.z);
      data.placed.push(
        { id: "bed", inside: true, x: -3, z: -2, rotation: 0 },
        { id: "lamp", inside: true, x: 3, z: -2, rotation: 0 },
      );
      save();
      refresh();
      return notify("Zelt bezogen · Folge der Karte zu Mira und Jori.");
    }
    case "close":
      if (data.story?.camp === -1) return;
      return close();
    case "begin":
      if (!playing) data = B.fresh($("name").value);
      data.color = $("color").value;
      data.hair = $("hair").value;
      for (const field of ["skin", "hat", "hairStyle"])
        data[field] = $(field).value;
      if (!playing) return start();
      makePlayer();
      save();
      return close();
    case "use":
      return use();
    case "pick":
      close();
      return interact(nearby[id]);
    case "lobby":
      if (lobbyOpen()) teleport(true, 0, 1.3, 6);
      return;
    case "enter":
      angle = Math.PI;
      return teleport(true, 0, 1.5, Number(id));
    case "return":
      return teleport(false, 0, 4);
    case "gift":
    case "talk":
      return menu("npc", act(a, focusNpc));
    case "photo": {
      close();
      ring.visible = false;
      renderer.render(scene, camera);
      const link = document.createElement("a");
      link.download = "Willow-Bay-" + B.dayKey() + ".png";
      link.href = renderer.domElement.toDataURL();
      link.click();
      return;
    }
    case "wall":
      data.walls[roomIndex] = (data.walls[roomIndex] + 1) % 6;
      save();
      refresh();
      return menu("home");
    case "landAction": {
      if (inside || route !== -1) return;
      const result = BayLand.act(data, id, pos, angle, clearAt, [
        ...world.spots,
        ...resources,
        ...data.placed.filter((x) => !x.inside),
        ...data.garden,
      ]);
      BayLand.sync(data, world.outside);
      save();
      refresh();
      return menu("land", result);
    }
    case "hotelAction":
    case "diveAction":
      return menu(mode, act(a, id));
    case "travel":
      return travel(Number(id));
    case "errand":
    case "cook":
    case "quest":
    case "deposit":
    case "withdraw":
    case "repay":
    case "finance":
    case "upgrade":
    case "craft":
    case "buy":
    case "sell":
    case "donate": {
      const scroll = panel.scrollTop;
      menu(mode, act(a, id));
      panel.scrollTop = scroll;
      return;
    }
    case "place":
      return place(id);
    case "plant":
      return place(id);
    case "take":
      data.placed.splice(data.placed.indexOf(current.source), 1);
      close();
      return notify(act("gather", current.id));
    case "dye": {
      const p = current.source;
      p.dye = ((p.dye || 0) + 1) % 4;
      recolor(props.get(p), p.dye);
      save();
      close();
      return notify(dyes[p.dye]);
    }
    case "spin":
      current.source.rotation += Math.PI / 2;
      props.get(current.source).rotation.y = current.source.rotation;
      save();
      return close();
    case "quality":
      quality = quality === 1.5 ? 0.8 : 1.5;
      renderer.shadowMap.enabled = quality > 1;
      resize();
      return menu("settings");
    case "sound":
      music = !music;
      tone(490);
      return menu("settings");
    case "rotate":
      yaw += Math.PI / 2;
      return close();
    case "zoom":
      zoom = zoom === 1 ? 0.72 : zoom < 1 ? 1.35 : 1;
      return close();
    case "export": {
      const anchor = document.createElement("a");
      anchor.download = "Willow-Bay.json";
      anchor.href = URL.createObjectURL(
        new Blob([JSON.stringify(data)], { type: "application/json" }),
      );
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
      return;
    }
    default:
      menu(a);
  }
});
panel.onchange = async (e) => {
  const el = e.target;
  if (el.id === "weather") weather = el.value;
  if (el.id === "hour") hour = el.value;
  if (el.id === "file" && el.files[0]) {
    const file = el.files[0],
      loaded = file.size < 2e6 && B.load(await file.text());
    if (!loaded) return menu("settings", "Ungültiger Spielstand");
    if (confirm("Aktuellen Spielstand durch diese Sicherung ersetzen?")) {
      data = loaded;
      BayLand.sync(data, world.outside);
      makePlayer();
      teleport(false, 0, 4);
      save();
      refresh();
    }
  }
};
onkeydown = (e) => {
  if (!playing || panel.open) return;
  keys.add(e.code);
  if (e.repeat) return;
  if (["KeyE", "Space"].includes(e.code)) {
    e.preventDefault();
    use();
  }
  if (e.code === "KeyJ") menu("journal");
  if (e.code === "KeyI") menu("bag");
  if (e.code === "KeyM") menu("map");
  if (e.code === "Escape") menu("settings");
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  keys.clear();
  stick.x = stick.z = 0;
};
$("world").onwheel = (e) =>
  (zoom = T.MathUtils.clamp(zoom + e.deltaY * 0.001, 0.64, 1.5));
const pad = $("pad");
pad.onpointerdown = (e) => {
  pad.setPointerCapture(e.pointerId);
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  const b = pad.getBoundingClientRect(),
    x = e.clientX - b.left - 54,
    z = e.clientY - b.top - 54,
    k = Math.max(32, Math.hypot(x, z));
  stick.x = x / k;
  stick.z = z / k;
  pad.firstChild.style.transform =
    "translate(" + stick.x * 28 + "px," + stick.z * 28 + "px)";
};
pad.onlostpointercapture = () => {
  stick.x = stick.z = 0;
  pad.firstChild.style.transform = "";
};
const drops = new T.BufferGeometry(),
  coords = new Float32Array(1500);
for (let i = 0; i < coords.length; i++) coords[i] = rand() * 30 - 15;
drops.setAttribute("position", new T.BufferAttribute(coords, 3));
const rain = new T.Points(
  drops,
  new T.PointsMaterial({
    color: 0xbce8ff,
    size: 0.064,
    transparent: true,
    opacity: 0.78,
  }),
);
scene.add(rain);
const ring = new T.Mesh(
  new T.RingGeometry(0.64, 0.7, 36),
  new T.MeshBasicMaterial({ color: 0xfff8b2, side: T.DoubleSide }),
);
ring.rotation.x = -Math.PI / 2;
scene.add(ring);
let prev = 0,
  lastTick = -1;
function frame(ms) {
  const t = ms / 1000,
    dt = Math.min(0.06, t - prev);
  prev = t;
  if (hearth.visible) flame.scale.y = 1.3 + Math.sin(t * 9) * 0.22;
  const now =
      data.story?.clock === "fast"
        ? new Date(data.story.start + (Date.now() - data.story.start) * 12)
        : new Date(),
    h =
      hour === "auto"
        ? now.getHours()
        : { night: 23, sunset: 18, day: 11 }[hour];
  const wet =
    !inside &&
    (weather === "rain" ||
      (weather === "auto" &&
        ["Nieselregen", "Regen", "Gewitter", "Schneefall"].includes(
          today.weather,
        )));
  const night = !inside && (h < 6 || h >= 20),
    dusk = !inside && !night && (h >= 17 || h < 8);
  if (Math.floor(t) !== lastTick) {
    lastTick = Math.floor(t);
    refresh();
    $("clock").textContent =
      (wet ? "☂ " : night ? "☾ " : "☀ ") +
      now.toLocaleString("de-DE", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
  }
  sky.intensity = night ? 1.12 : wet ? 1.4 : 1.85;
  sky.color.set(night ? 0xa9c5ff : 0xfff8ea);
  sun.intensity = night ? 0.6 : wet ? 0.8 : 2.05;
  sun.color.set(night ? 0x9baaff : dusk ? 0xffab68 : 0xffefd7);
  scene.background.set(
    inside
      ? 0x48665e
      : night
        ? 0x293d68
        : dusk
          ? 0xffb792
          : wet
            ? 0x99b9c9
            : 0xa8e4ed,
  );
  scene.fog.color.copy(scene.background);
  rain.visible = wet;
  if (wet) {
    rain.position.set(pos.x, 0, pos.z);
    for (let i = 1; i < coords.length; i += 3) {
      coords[i] -= dt * (today.weather === "Schneefall" ? 2 : 14);
      if (coords[i] < 0) coords[i] += 15;
    }
    drops.attributes.position.needsUpdate = true;
  }
  world.update(t, wet ? 1.8 : 1, night || dusk);
  voyages.update(t);
  const down = (a, b) => Number(keys.has(a) || keys.has(b));
  let moving = false;
  if (playing && !panel.open) {
    yaw += (down("KeyR") - down("KeyQ")) * dt * 1.65;
    const x = stick.x + down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft"),
      z = stick.z + down("KeyS", "ArrowDown") - down("KeyW", "ArrowUp");
    if (Math.hypot(x, z) > 0.1) {
      moving = true;
      angle = Math.atan2(x, z) + yaw;
      const step = dt * (keys.has("ShiftLeft") ? 7 : 4.2);
      const can = (p) =>
        route >= 0
          ? Math.hypot(p.x, p.z) < 10
          : inside
            ? (!lobby() ||
                lobbyFurniture.every(
                  ([id, x, z]) => id === "rug" || distance(p, { x, z }) > 0.95,
                )) &&
              Math.abs(p.x) < 4.9 &&
              Math.abs(p.z) < 4
            : clearAt(p) || (Math.abs(p.x) < 1.15 && p.z >= 22 && p.z < 27);
      const nx = pos.x + Math.sin(angle) * step,
        nz = pos.z + Math.cos(angle) * step;
      if (can({ x: nx, z: pos.z })) pos.x = nx;
      if (can({ x: pos.x, z: nz })) pos.z = nz;
      if (fishing) fishing = null;
    }
  }
  player.position.set(
    pos.x,
    inside || route !== -1 ? 0 : BayLand.height(data, pos),
    pos.z,
  );
  if (lobby())
    host.userData.animate(t, false, distance(pos, { x: 0, z: -1.7 }) < 2.1);
  player.rotation.y = playing ? angle : 0;
  player.userData.animate(t, moving);
  for (const p of people) {
    if (!p.model.visible) continue;
    const schedule =
      now.getHours() < 10 ? [0, 14] : now.getHours() < 17 ? [0, 0] : [5, 4];
    const phase = t * 0.29 + p.i * 3 + now.getHours(),
      walk = Math.cos(phase) > 0.05 && distance(p, pos) > 2.3 && !panel.open;
    if (walk) {
      const a = phase * 1.8 + p.i,
        next = {
          x: p.baseX * 0.72 + schedule[0] * 0.28 + Math.cos(a) * 1.4,
          z: p.baseZ * 0.72 + schedule[1] * 0.28 + Math.sin(a) * 1.4,
        };
      const dir = Math.atan2(next.x - p.x, next.z - p.z),
        speed = Math.min(distance(p, next), dt * 0.68);
      const dest = {
        x: p.x + Math.sin(dir) * speed,
        z: p.z + Math.cos(dir) * speed,
      };
      if (clearAt(dest)) {
        Object.assign(p, dest);
        p.model.rotation.y = dir;
      }
    } else p.model.rotation.y = Math.atan2(pos.x - p.x, pos.z - p.z);
    p.model.position.set(p.x, BayLand.height(data, p), p.z);
    p.model.userData.animate(
      t,
      walk,
      panel.open && mode === "npc" && focusNpc === p.i,
    );
  }
  for (const r of resources)
    if (B.items[r.id].kind === "bug")
      r.model.position.y = 0.35 + 0.2 * Math.sin(t * 3 + r.i);
  const nearest = candidates()[0];
  ring.visible = !!nearest && playing && !panel.open;
  if (nearest) ring.position.set(nearest.x, 0.1, nearest.z);
  if (fishing && ms - fishing > 2100) {
    fishing = null;
    notify("Der Fisch ist weitergezogen.");
  }
  const prompt =
    (fishing
      ? ms >= fishing
        ? "Jetzt ziehen!"
        : "Warten …"
      : nearest
        ? label(nearest)
        : route >= 0
          ? "Journal"
          : "Karte") + "　E";
  if ($("use").textContent !== prompt) $("use").textContent = prompt;
  const focus = inside ? { x: 0, z: 0 } : playing ? pos : { x: -2, z: 1 };
  const d =
    (inside ? 12 : route >= 0 ? 15 : playing ? 10 : 14) *
    zoom *
    (camera.aspect < 1 ? 1.2 : 1);
  const a = playing ? yaw : Math.sin(t * 0.09) * 0.15 - 0.24;
  camera.position.set(
    focus.x + d * Math.sin(a),
    d * (playing ? 0.92 : 0.68),
    focus.z + d * Math.cos(a),
  );
  camera.lookAt(focus.x, 0.72, focus.z);
  sun.position.set(focus.x - 12, dusk ? 10 : 24, focus.z + 9);
  sun.target.position.set(focus.x, 0, focus.z);
  if (crossing) {
    const progress = Math.min(1, (ms - crossing) / 5200),
      boat = world.arrival(progress);
    camera.position.set(
      12 - progress * 7,
      23 - progress * 15,
      boat.z + 19 - progress * 8,
    );
    camera.lookAt(boat.x, 0, boat.z - 10 * (1 - progress));
    if (progress >= 1) {
      crossing = 0;
      player.visible = true;
      pos.x = 0;
      pos.z = 22;
      start();
    }
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
refresh();
requestAnimationFrame(frame);
