"use strict";

globalThis.Bay = (() => {
  const items = {};
  const catalog = {
    resource: [
      ["wood", "Treibholz", 5],
      ["stone", "Kieselstein", 4],
      ["shell", "Fächermuschel", 8],
      ["apple", "Apfel", 7],
      ["flower", "Strandnelke", 6],
      ["honey", "Blütenhonig", 12],
    ],
    furniture: [
      ["stool", "Weidenhocker", 15],
      ["bench", "Uferbank", 30],
      ["table", "Teetisch", 36],
      ["lamp", "Muschellaterne", 32],
      ["planter", "Blumentopf", 26],
      ["bed", "Kojenbett", 57],
      ["rug", "Blütenteppich", 34],
      ["shelf", "Bücherregal", 45],
    ],
    fish: [
      ["bass", "Wolfsbarsch", 16],
      ["trout", "Meerforelle", 21],
      ["ray", "Sternrochen", 46],
      ["koi", "Goldkoi", 58],
      ["herring", "Hering", 12],
      ["seahorse", "Seepferdchen", 37],
    ],
    bug: [
      ["butterfly", "Bläuling", 15],
      ["beetle", "Rosenkäfer", 20],
      ["moth", "Mondfalter", 32],
      ["bee", "Wildbiene", 13],
      ["dragonfly", "Segellibelle", 29],
      ["ladybug", "Marienkäfer", 18],
    ],
    seed: [["seed", "Karottensaat", 3]],
    crop: [["carrot", "Karotte", 16]],
  };
  const crops = {
    seed: "carrot",
    tomatoSeed: "tomato",
    cornSeed: "corn",
    pumpkinSeed: "pumpkin",
    potatoSeed: "potato",
  };
  const dishes = {
    salad: ["Gartensalat", 38, { tomato: 1, carrot: 1 }],
    soup: ["Kürbiscreme", 56, { pumpkin: 1, potato: 1 }],
    mash: ["Maisstampf", 44, { corn: 1, potato: 1 }],
    pie: ["Honigkuchen", 46, { apple: 2, honey: 1 }],
    skewer: ["Grillspieß", 50, { corn: 1, tomato: 1 }],
    stew: ["Hafen-Eintopf", 92, { tomato: 1, potato: 1, carrot: 1, corn: 1 }],
    juice: ["Sonnenmost", 36, { carrot: 1, apple: 1 }],
    roast: ["Ofenkürbis", 44, { pumpkin: 1, honey: 1 }],
  };
  catalog.dive = BayDive.species.map((label, i) => ["dive" + i, label, 22 + i]);
  catalog.meal = Object.entries(dishes).map(([id, [label, value]]) => [
    id,
    label,
    value,
  ]);
  for (const [id, label, price] of [
    ["tomato", "Tomate", 18],
    ["corn", "Mais", 19],
    ["pumpkin", "Kürbis", 26],
    ["potato", "Kartoffel", 15],
  ]) {
    catalog.seed.push([id + "Seed", label + " · Saat", Math.ceil(price / 4)]);
    catalog.crop.push([id, label, price]);
  }
  catalog.furniture.push(
    ["piano", "Hafenklavier", 62],
    ["parasol", "Sonnenschirm", 40],
    ["sofa", "Dünensofa", 56],
    ["fountain", "Quellbrunnen", 60],
  );
  function series(kind, labels, base) {
    catalog[kind] ??= [];
    labels
      .split("|")
      .forEach((label, i) =>
        catalog[kind].push([kind + i, label, base + i * 3]),
      );
  }
  series(
    "fish",
    "Scholle|Makrele|Kabeljau|Meeräsche|Aal|Seezunge|Sardine|Knurrhahn|Steinbutt|Flunder|Hornhecht|Sonnenbarsch",
    14,
  );
  series(
    "bug",
    "Admiral|Zitronenfalter|Schwalbenschwanz|Tagpfauenauge|Hummel|Glühwürmchen|Prachtkäfer|Bockkäfer|Schillerfalter|Distelfalter|Kohlweißling|Sandbiene",
    10,
  );
  series("sea", "Seestern|Seeigel|Anemone|Seegurke|Einsiedlerkrebs|Sepia", 26);
  series(
    "fossil",
    "Ammonit|Bernsteinfliege|Trilobit|Farnabdruck|Donnerkeil|Urkoralle",
    28,
  );
  series(
    "forest",
    "Moosquarz|Nebelpilz|Mondmoos|Baumperle|Silberzapfen|Glasfarn",
    30,
  );
  const dayKey = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
  };
  const special = () => {
    const d = new Date();
    return catalog.furniture[
      Math.floor(
        Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
      ) % catalog.furniture.length
    ][0];
  };
  for (const [kind, rows] of Object.entries(catalog)) {
    for (const [id, name, price] of rows) {
      items[id] = {
        id,
        name,
        kind,
        price,
        get buy() {
          if (kind === "furniture" && id === special())
            return Math.ceil(price * 1.5);
          return ["resource", "furniture", "seed"].includes(kind)
            ? price * 2
            : null;
        },
      };
    }
  }

  const recipes = {
    piano: { wood: 6, stone: 3, shell: 2 },
    parasol: { wood: 3, flower: 3 },
    sofa: { wood: 4, flower: 4 },
    fountain: { stone: 6, shell: 2 },
    stool: { wood: 2 },
    bench: { wood: 3, stone: 2 },
    table: { wood: 4, stone: 2 },
    lamp: { wood: 1, shell: 2, stone: 1 },
    planter: { stone: 2, flower: 2 },
    bed: { wood: 5, flower: 3 },
    rug: { flower: 3, shell: 1 },
    shelf: { wood: 5, stone: 2 },
  };
  const upgrades = [120, 300, 600, 850, 1150, 1500, 1900, 2400, 3000];
  const npcs = [
    {
      name: "Mira",
      request: "shell",
      hello:
        "Von der Fähre aus sieht die Bucht wie ein Komma aus. Genau hier beginnt dein nächster Satz.",
      wish: "Eine Fächermuschel fehlt noch auf meiner Seekarte. Hast du am Strand eine gesehen?",
      thanks:
        "Diese feinen Rippen! Ich zeichne sie als Höhenlinien auf die Karte.",
      secret:
        "Auf meinen Karten steht ein kleiner Stern für jeden Ort, an dem ich mich zu Hause fühle. Hier stehen schon vier.",
    },
    {
      name: "Jori",
      request: "apple",
      hello:
        "Willkommen! Falls du im Gras Schnarchen hörst, das ist mein tägliches Atemtraining.",
      wish: "Ich sammle Äpfel für den Fährkuchen. Ein einziger würde reichen.",
      thanks:
        "Du hast den letzten Apfel gefunden! Das knusprigste Eck gehört dir.",
      secret:
        "Enno hat die Backzeit mit der Ebbe verwechselt. Wir hatten noch nie so dunklen Kuchen.",
    },
    {
      name: "Fenna",
      request: "stone",
      hello: "Lausch mal. In jedem Kiesel klingt eine andere Welle.",
      wish: "Mein Windspiel braucht einen Kieselstein als Gegengewicht. Bringst du mir einen?",
      thanks: "Hörst du den tiefen Ton? Jetzt stimmt der Akkord.",
      secret:
        "Bei Westwind spielt das Windspiel fast dieselbe Melodie wie die alte Fähre.",
    },
    {
      name: "Pip",
      request: "flower",
      hello:
        "Na, Land in Sicht? Kleiner Scherz. Ich übe für meinen ersten Auftritt am Steg.",
      wish: "Für die Premiere brauche ich eine Strandnelke im Knopfloch. Hilfst du mir?",
      thanks:
        "So eine Blüte! Wenn ich jetzt rot werde, fällt es kaum noch auf.",
      secret:
        "Die schwierigste Stelle auf der Bühne ist die Pause. Da hört man plötzlich die ganze Bucht.",
    },
    {
      name: "Enno",
      request: "wood",
      hello:
        "Ich messe, wie hoch die Flut steigt. Gestern war sie genau einen nassen Fuß hoch.",
      wish: "Mit einem Stück Treibholz kann ich endlich eine richtige Pegellatte bauen.",
      thanks:
        "Perfekt! Ab heute bleiben meine Füße trocken. Zumindest der linke.",
      secret:
        "Beim letzten Hochwasser hat mir Fenna ein kleines Boot vor die Haustür gestellt. Es war eine Nussschale.",
    },
    {
      name: "Lumi",
      request: "honey",
      hello:
        "Schön, dich zu sehen. Ich binde Geschichten in Bücher, damit der Wind sie uns nicht davonträgt.",
      wish: "Ich brauche Blütenhonig für meinen Lesetee. Schau auch beim Markt vorbei.",
      thanks:
        "Wie der riecht! Die nächste Geschichte beginnt auf einer Sommerwiese.",
      secret:
        "In meinem ersten Buch war die letzte Seite leer. Jetzt weiß ich, wessen Ankunft dort hingehört.",
    },
  ];
  for (const [name, request, hello, wish, thanks, secret] of [
    [
      "Tilda",
      "carrot",
      "Ich folge den Spuren im Sand. Heute führen sie zu dir.",
      "Hast du eine Karotte für meine Wanderpause?",
      "Knackiger als jeder Zweig!",
      "Ich habe deine Spur in Ton abgeformt. Für das Inselarchiv.",
    ],
    [
      "Milo",
      "apple",
      "Ich teste Hängematten. Beruflich natürlich.",
      "Ein Apfel hält mich bis zum Abend wach.",
      "Den Kern pflanze ich am Lieblingsplatz.",
      "Im Schlaf höre ich manchmal den alten Schiffschor.",
    ],
    [
      "Runa",
      "stone",
      "Ich baue Türme, bis die Flut sie holt.",
      "Findest du einen Kieselstein für die Spitze?",
      "Der hält sogar bei Seitenwind!",
      "Morgen bauen wir gemeinsam den höchsten Turm.",
    ],
    [
      "Thea",
      "corn",
      "Mein Boot hat zwei Paddel. Beide gehören zu mir.",
      "Ich hätte gern Mais für den Ausflug.",
      "Korn für Korn bis zum Horizont!",
      "Unter dem Steg lebt eine ausgesprochen höfliche Krabbe.",
    ],
    [
      "Nino",
      "tomato",
      "Ich schreibe winzige Kochbücher.",
      "Für die rote Soße fehlt eine Tomate.",
      "Das reicht für drei Seiten!",
      "Der Trick für meine Soße ist ein Löffel Apfelsaft.",
    ],
    [
      "Wolke",
      "flower",
      "Ich stricke den Sonnenuntergang nach.",
      "Eine Strandnelke wäre das perfekte Farbmuster.",
      "Genau dieses Rosa!",
      "Dein Schal hat ein geheimes Muster aus Wellen.",
    ],
  ])
    npcs.push({ name, request, hello, wish, thanks, secret });
  const names = npcs.map((npc) => npc.name);
  const quests = [
    [
      "Das alte Fundament",
      "Bringe 2 Treibholz und 1 Kieselstein zum Leuchtturm.",
      { wood: 2, stone: 1 },
      "Unter dem losen Stein steckt ein Fährplan. Die letzte Abendfahrt war vor vielen Jahren. Frag die Leute nach dem Licht.",
    ],
    [
      "Die Stimmen der Bucht",
      "Sprich mit zwei verschiedenen Bewohnern und kehre zum Leuchtturm zurück.",
      {},
      "Deine Nachbarn erinnern sich an die Abende am Turm. Für die erste Nachtwache braucht ihr noch einen Sitzplatz.",
      (s) => s.met.filter(Boolean).length >= 2,
    ],
    [
      "Die Nachtwache",
      "Stelle an der Werkbank einen Weidenhocker her. Melde dich dann am Turm.",
      {},
      "Die erste Wache entdeckt schwache Leuchtspuren in der Brandung. Vielleicht weiß das Archiv, was sie bedeuten.",
      (s) => s.madeStool,
    ],
    [
      "Das Gedächtnis der Bucht",
      "Spende zwei verschiedene Fundstücke im Archiv und besuche den Turm.",
      {},
      "Im Archiv taucht eine alte Skizze auf. Die Linse bestand aus Muscheln, jede ein Geschenk aus der Nachbarschaft.",
      (s) => s.collection.length >= 2,
    ],
    [
      "Ein Licht für alle",
      "Erfülle einen Geschenkewunsch und komm zum Turm zurück.",
      {},
      "Deine Nachbarn haben die alte Fassung gereinigt. Zwei Muscheln und eine Laterne fehlen noch für den ersten Lichtstrahl.",
      (s) => s.gifts > 0,
    ],
    [
      "Die Abendfähre",
      "Bringe 1 Muschellaterne und 2 Fächermuscheln zum Turm.",
      { lamp: 1, shell: 2 },
      "Das Licht zieht einen goldenen Weg durch die Bucht. Vom Horizont antwortet ein langes Tuten. Die Abendfähre ist zurück!",
    ],
  ];

  const routes = ["Korallenriff", "Bernsteinstrand", "Nebelwald"];
  quests.push(
    [
      "Post aus dem Riff",
      "Reise im Journal zum Korallenriff und spende einen Meeresfund im Archiv.",
      {},
      "Im Seesternmuster findest du den Kurs zum Bernsteinstrand.",
      (s) => s.collection.some((id) => items[id].kind === "sea"),
    ],
    [
      "Versteinerte Zeit",
      "Spende einen Fund vom Bernsteinstrand und besuche den Turm.",
      {},
      "Ein Blattabdruck weist zum Nebelwald.",
      (s) => s.collection.some((id) => items[id].kind === "fossil"),
    ],
    [
      "Der Duft der Bäume",
      "Bringe einen Waldschatz vom Nebelwald ins Archiv.",
      {},
      "Die Fähre bringt nun Gäste zum gemeinsamen Abendessen.",
      (s) => s.collection.some((id) => items[id].kind === "forest"),
    ],
    [
      "Lange Tafel",
      "Koche im Journal einen Gartensalat und Honigkuchen für den Turm.",
      { salad: 1, pie: 1 },
      "Beim Essen entstehen Pläne für einen Musikabend.",
    ],
    [
      "Die erste Bühne",
      "Stelle ein Hafenklavier draußen auf und besuche den Turm.",
      {},
      "Die ersten Takte locken die ganze Insel an den Strand.",
      (s) => s.placed.some((p) => !p.inside && p.id === "piano"),
    ],
    [
      "Heimathafen",
      "Erreiche 10 Herzen bei vier Nachbarn und sammle 12 Archivspenden.",
      {},
      "Zwölf Lichter spiegeln sich im Wasser. Nun bist du selbst Teil der Seekarte.",
      (s) =>
        s.friends.filter((v) => v >= 10).length >= 4 &&
        s.collection.length >= 12,
    ],
  );
  const locks = {
    fish: 1,
    archive: 1,
    catalog: 1,
    shop: 2,
    buy: 2,
    sell: 2,
    home: 3,
    bank: 3,
    finance: 3,
    upgrade: 3,
    repay: 3,
    deposit: 3,
    withdraw: 3,
    kitchen: 4,
    cook: 4,
    dive: 5,
    diveAction: 5,
    hotel: 6,
    hotelAction: 6,
    land: 7,
    landAction: 7,
  };
  function open(s, key) {
    if (!s.story) return true;
    if (
      !s.story.ready &&
      [
        "quest",
        "beacon",
        "craft",
        "workbench",
        "errand",
        "gift",
        "photo",
      ].includes(key)
    )
      return false;
    return s.stage >= (locks[key] || 0);
  }
  function arrive(p) {
    const s = fresh(p.name);
    for (const k of ["skin", "color", "hair", "hairStyle", "hat"]) s[k] = p[k];
    s.story = {
      island: p.island,
      birthday: p.birthday,
      region: p.region,
      climate: p.climate,
      layout: p.layout,
      clock: p.clock,
      start: Date.now(),
      camp: -1,
      ready: false,
    };
    s.bag = {};
    s.coins = 0;
    return s;
  }
  function validStory(p) {
    return (
      object(p) &&
      text(p.island) &&
      text(p.birthday) &&
      /^\d{2}-\d{2}$/.test(p.birthday) &&
      ["north", "south"].includes(p.region) &&
      ["warm", "mild"].includes(p.climate) &&
      [0, 1, 2].includes(p.layout) &&
      ["real", "fast"].includes(p.clock) &&
      whole(p.start) &&
      p.start <= 8640000000000 &&
      [-1, 0, 1, 2].includes(p.camp) &&
      typeof p.ready === "boolean" &&
      (!p.ready || p.camp >= 0)
    );
  }
  function fresh(name) {
    return {
      version: 1,
      land: [],
      hotel: BayHotel.fresh(),
      bank: 0,
      debt: 0,
      earned: 0,
      spent: 0,
      walls: [0, 1, 2, 3, 4, 5],
      errand: "",
      trips: {},
      skin: "#efb888",
      hat: "none",
      hairStyle: "classic",
      name:
        String(name || "")
          .trim()
          .slice(0, 24) || "Sam",
      coins: 35,
      bag: { seed: 3 },
      friends: npcs.map(() => 0),
      met: npcs.map(() => false),
      lastGift: npcs.map(() => ""),
      lastTalk: npcs.map(() => ""),
      gifts: 0,
      madeStool: false,
      stage: 0,
      placed: [],
      collection: [],
      garden: [],
      harvested: {},
      house: 0,
      color: "#3a9d8c",
      hair: "#623e32",
      daily: "",
    };
  }
  const whole = (n) => Number.isSafeInteger(n) && n >= 0;
  const object = (value) =>
    value !== null && typeof value === "object" && !Array.isArray(value);
  const point = (entry) =>
    object(entry) &&
    [entry.x, entry.z].every((n) => Number.isFinite(n) && Math.abs(n) <= 32);
  const roster = (values, check) =>
    Array.isArray(values) &&
    values.length === npcs.length &&
    values.every(check);
  const known = (id) => typeof id === "string" && Object.hasOwn(items, id);
  const collectible = (id) =>
    known(id) && !["seed", "furniture"].includes(items[id].kind);
  const text = (value) => typeof value === "string" && value.length <= 24;
  function load(raw) {
    try {
      const s = JSON.parse(raw);
      if (!object(s)) return null;
      if (s.story !== undefined && !validStory(s.story)) return null;
      const defaults = fresh(s.name);
      for (const field of [
        "land",
        "hotel",
        "bank",
        "debt",
        "earned",
        "spent",
        "walls",
      ])
        if (!(field in s)) s[field] = defaults[field];
      if (
        !BayHotel.valid(s.hotel) ||
        !BayLand.valid(s.land) ||
        ![s.bank, s.debt, s.earned, s.spent].every(whole) ||
        s.debt > (upgrades[s.house - 1] || 0) ||
        !Array.isArray(s.walls) ||
        s.walls.length !== 6 ||
        !s.walls.every((i) => whole(i) && i < 6)
      )
        return null;
      for (const field of ["friends", "lastGift", "met", "lastTalk"]) {
        if (Array.isArray(s[field]) && s[field].length === 6)
          s[field].push(...defaults[field].slice(6));
      }
      for (const k of ["skin", "hat", "hairStyle", "errand", "trips"])
        if (!(k in s)) s[k] = defaults[k];
      if (
        !text(s.errand) ||
        !text(s.skin) ||
        !/^#[0-9a-f]{6}$/i.test(s.skin) ||
        !["none", "cap", "straw"].includes(s.hat) ||
        !["classic", "bun", "curls"].includes(s.hairStyle) ||
        !object(s.trips) ||
        !Object.entries(s.trips).every(
          ([k, v]) => /^[012]:[0-5]$/.test(k) && text(v),
        )
      )
        return null;
      if (
        !object(s) ||
        s.version !== 1 ||
        !text(s.name) ||
        !s.name.trim() ||
        !whole(s.coins) ||
        !whole(s.stage) ||
        s.stage > quests.length ||
        !whole(s.house) ||
        s.house > upgrades.length ||
        !whole(s.gifts) ||
        !text(s.daily) ||
        typeof s.madeStool !== "boolean" ||
        ![s.hair, s.color].every(
          (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c),
        ) ||
        !roster(s.friends, (n) => whole(n) && n <= 100) ||
        !roster(s.met, (b) => typeof b === "boolean") ||
        !roster(s.lastGift, text) ||
        !roster(s.lastTalk, text) ||
        !object(s.bag) ||
        !Object.entries(s.bag).every(([id, n]) => known(id) && whole(n)) ||
        !Array.isArray(s.collection) ||
        !s.collection.every(collectible) ||
        new Set(s.collection).size !== s.collection.length ||
        !Array.isArray(s.placed) ||
        !s.placed.every(
          (p) =>
            point(p) &&
            known(p.id) &&
            items[p.id].kind === "furniture" &&
            typeof p.inside === "boolean" &&
            (p.room === undefined ||
              (whole(p.room) &&
                p.room < 6 &&
                p.room <= Math.max(0, s.house - 2))) &&
            Number.isFinite(p.rotation) &&
            (p.dye === undefined || (whole(p.dye) && p.dye <= 3)),
        ) ||
        !Array.isArray(s.garden) ||
        !s.garden.every(
          (p) =>
            point(p) &&
            whole(p.at) &&
            (!("crop" in p) || Object.values(crops).includes(p.crop)),
        ) ||
        !object(s.harvested) ||
        !Object.entries(s.harvested).every(
          ([k, v]) => /^\d+$/.test(k) && whole(v),
        )
      )
        return null;
      return s;
    } catch {
      return null;
    }
  }
  function goal(s) {
    if (s.story && !s.story.ready) {
      if (s.story.camp < 0)
        return "Land in Sicht · Wähle im Journal deinen Zeltplatz.";
      if (!s.met[0] || !s.met[1])
        return (
          "Zwei neue Gesichter · Sprich mit " +
          (!s.met[0] && !s.met[1]
            ? "Mira und Jori"
            : !s.met[0]
              ? "Mira"
              : "Jori") +
          " am Platz. Karte mit M."
        );
      if (!s.bag.wood || !s.bag.apple)
        return (
          "Ein Feuer am Platz · Sammle Treibholz " +
          Math.min(s.bag.wood || 0, 1) +
          "/1 und Apfel " +
          Math.min(s.bag.apple || 0, 1) +
          "/1."
        );
      return "Willkommensabend · Gehe zum Kompass in der Dorfmitte und drücke E.";
    }
    const q = quests[s.stage];
    if (q) return q[0] + " · " + q[1];
    const total = Object.keys(items).filter(collectible).length;
    if (s.collection.length < total)
      return (
        "Das Licht brennt · Archiv vervollständigen (" +
        s.collection.length +
        "/" +
        total +
        ")"
      );
    if (s.house < upgrades.length)
      return "Wohnen am Meer · Erweitere dein Haus auf Stufe 9.";
    return "Willow Bay blüht · Besuche deine Nachbarn für neue Tageswünsche.";
  }
  function give(s, id, n = 1) {
    const quantity = (s.bag[id] || 0) + n;
    if (quantity > 0) s.bag[id] = quantity;
    else delete s.bag[id];
  }
  function pay(s, costs) {
    const entries = Object.entries(costs);
    if (!entries.every(([id, n]) => (s.bag[id] || 0) >= n)) return false;
    for (const [id, n] of entries) give(s, id, -n);
    return true;
  }
  function visit(s, action, i, day) {
    const npc = npcs[i];
    if (!npc) return "Hier ist gerade niemand.";
    if (action === "gift") {
      if (s.lastGift[i] === day) return "Danke, für heute habe ich alles!";
      if (!pay(s, { [npc.request]: 1 })) return npc.wish;
      s.lastGift[i] = day;
      s.friends[i] = Math.min(100, s.friends[i] + 8);
      s.gifts++;
      s.coins += 20;
      return npc.thanks + " (+20 Willow Coins)";
    }
    const first = !s.met[i];
    s.met[i] = true;
    if (s.lastTalk[i] !== day) {
      s.friends[i] = Math.min(100, s.friends[i] + 2);
      s.lastTalk[i] = day;
    }
    const hour = new Date().getHours();
    const routine =
      hour < 10
        ? "Guten Morgen! Ich suche die ersten Spuren im Sand."
        : hour < 17
          ? "Gleich treffe ich die anderen am Platz."
          : "Von hier aus sieht man die Lichter am Hafen.";
    const greeting = first
      ? npc.hello
      : s.friends[i] >= 10
        ? npc.secret
        : routine;
    const request =
      s.lastGift[i] !== day ? npc.wish : "Schau morgen wieder vorbei!";
    return [greeting, request].filter(Boolean).join(" ");
  }
  function act(s, action, key) {
    const before = s.coins;
    const result = transaction(s, action, key);
    if (action !== "deposit" && action !== "withdraw") {
      const delta = s.coins - before;
      if (delta > 0) s.earned += delta;
      if (delta < 0) s.spent -= delta;
    }
    return result;
  }
  function transaction(s, action, key) {
    if (["deposit", "withdraw", "repay"].includes(action)) {
      const from = action === "withdraw" ? "bank" : "coins";
      const amount = Math.min(
        s[from],
        action === "repay" ? s.debt : Infinity,
        key === "all" ? Infinity : 25,
      );
      if (!amount) return "Kein Betrag verfügbar.";
      s[from] -= amount;
      if (action === "repay") s.debt -= amount;
      else s[from === "coins" ? "bank" : "coins"] += amount;
      return amount + " ◉ gebucht.";
    }
    if (action === "hotelAction")
      return s.stage >= 6 ? BayHotel.act(s, key) : "Die Abendfähre fehlt noch.";
    if (action === "diveAction") return BayDive.act(s, key);
    if (!open(s, action)) return "Noch nicht freigeschaltet.";
    if (action === "camp") {
      if (!s.story || s.story.camp !== -1 || ![0, 1, 2].includes(Number(key)))
        return "Platz bereits gewählt.";
      s.story.camp = Number(key);
      return "Dein Zelt steht bereit!";
    }
    if (action === "feast") {
      if (
        !s.story ||
        s.story.ready ||
        s.story.camp < 0 ||
        !s.met[0] ||
        !s.met[1] ||
        !pay(s, { wood: 1, apple: 1 })
      )
        return goal(s);
      s.story.ready = true;
      s.coins += 35;
      give(s, "seed", 3);
      return "Jori teilt den Bratapfel. Mira entfaltet eine alte Karte: „Siehst du den dunklen Punkt im Nordosten? Dort hat früher jeden Abend ein Licht gebrannt.“";
    }
    const day = dayKey();
    if (action === "errand") {
      const event = BayCalendar.info();
      if (s.errand === day) return "Heute schon erledigt.";
      if (!pay(s, { [event.request]: 1 }))
        return "Es fehlt: " + items[event.request].name;
      s.errand = day;
      s.coins += event.reward;
      return "Danke für deine Hilfe! +" + event.reward + " ◉";
    }
    if (action === "explore") {
      if (
        !/^[012]:[0-5]$/.test(key) ||
        s.stage < 6 + Number(key[0]) ||
        s.trips[key] === day
      )
        return "Kein neuer Fund.";
      const id = ["sea", "fossil", "forest"][key[0]] + key[2];
      give(s, id);
      s.trips[key] = day;
      return items[id].name + " entdeckt!";
    }
    if (action === "cook") {
      if (!Object.hasOwn(dishes, key)) return "Unbekanntes Gericht.";
      if (!pay(s, dishes[key][2])) return "Dir fehlen noch Zutaten.";
      give(s, key);
      return dishes[key][0] + " ist fertig!";
    }
    if (action === "daily") {
      if (s.daily === day) return "";
      s.daily = day;
      const birthday =
        s.story &&
        s.story.birthday ===
          day
            .split("-")
            .slice(1)
            .map((x) => x.padStart(2, "0"))
            .join("-");
      const bonus = 12 + s.stage * 3 + (birthday ? 80 : 0);
      s.coins += bonus;
      return (
        (birthday ? "Alles Gute zum Geburtstag! · " : "Fährpost · ") +
        bonus +
        " Willow Coins für deinen Tag!"
      );
    }
    if (action === "quest") {
      const next = quests[s.stage];
      if (!next)
        return "Das Leuchtfeuer weist der Abendfähre den Weg. " + goal(s);
      if ((next[4] && !next[4](s)) || !pay(s, next[2])) return next[1];
      s.stage++;
      const reward = 20 + 10 * s.stage;
      s.coins += reward;
      return next[3] + " (+" + reward + " Willow Coins)";
    }
    if (action === "upgrade" || action === "finance") {
      if (s.debt) return "Bitte tilge zuerst die letzte Ausbaurate.";
      const cost = upgrades[s.house];
      if (!cost) return "Dein Haus ist vollständig ausgebaut.";
      if (action === "finance") {
        s.debt = cost;
        s.house++;
        return "Ausbau abgeschlossen. Zahle freiwillig und zinsfrei in der Inselbank.";
      }
      if (s.coins < cost)
        return "Für den Ausbau fehlen " + (cost - s.coins) + " Willow Coins.";
      s.coins -= cost;
      s.house++;
      return "Dein Haus hat jetzt Stufe " + s.house + " erreicht!";
    }
    if (action === "talk" || action === "gift")
      return visit(s, action, Number(key), day);
    if (!known(key)) return "Unbekannter Gegenstand.";
    const item = items[key];
    switch (action) {
      case "gather":
        give(s, key);
        return item.name + " gesammelt.";
      case "buy": {
        const price = item.buy;
        if (!price) return "Das gibt es nur draußen zu finden.";
        if (s.coins < price)
          return "Dir fehlen " + (price - s.coins) + " Willow Coins.";
        s.coins -= price;
        give(s, key);
        return item.name + " gekauft.";
      }
      case "craft":
        if (!recipes[key]) return "Dafür gibt es kein Rezept.";
        if (!pay(s, recipes[key])) return "Dir fehlen noch Materialien.";
        give(s, key);
        if (key === "stool") s.madeStool = true;
        return item.name + " hergestellt!";
      case "sell":
        if (!pay(s, { [key]: 1 })) return "Deine Tasche enthält nichts davon.";
        s.coins += item.price;
        return item.name + " verkauft · +" + item.price + " Willow Coins";
      case "donate":
        if (!collectible(key)) return "Das Archiv sammelt Naturfunde.";
        if (s.collection.includes(key)) return "Schon im Archiv ausgestellt.";
        if (!pay(s, { [key]: 1 })) return "Bring den Fund mit ins Archiv.";
        s.collection.push(key);
        if (s.collection.length % 5 === 0) {
          s.coins += 45;
          return (
            "Schon " +
            s.collection.length +
            " Funde im Archiv! +45 Willow Coins"
          );
        }
        return item.name + " ist jetzt Teil der Ausstellung!";
      default:
        return "Unbekannte Aktion.";
    }
  }
  return {
    routes,
    arrive,
    open,
    locks,
    dayKey,
    crops,
    dishes,
    quests,
    items,
    recipes,
    names,
    npcs,
    upgrades,
    fresh,
    load,
    act,
    goal,
  };
})();
