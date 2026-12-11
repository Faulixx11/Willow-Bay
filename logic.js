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
  const dayKey = () => {
    const d = new Date();
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
  };
  const special = () => {
    const d = new Date();
    return catalog.furniture[
      Math.floor(
        Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
      ) % 8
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
    stool: { wood: 2 },
    bench: { wood: 3, stone: 2 },
    table: { wood: 4, stone: 2 },
    lamp: { wood: 1, shell: 2, stone: 1 },
    planter: { stone: 2, flower: 2 },
    bed: { wood: 5, flower: 3 },
    rug: { flower: 3, shell: 1 },
    shelf: { wood: 5, stone: 2 },
  };
  const upgrades = [120, 300, 600];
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

  function fresh(name) {
    return {
      version: 1,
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
            Number.isFinite(p.rotation),
        ) ||
        !Array.isArray(s.garden) ||
        !s.garden.every((p) => point(p) && whole(p.at)) ||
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
    if (s.house < 3) return "Wohnen am Meer · Erweitere dein Haus auf Stufe 3.";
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
    const greeting = first ? npc.hello : s.friends[i] >= 10 ? npc.secret : "";
    const request =
      s.lastGift[i] !== day ? npc.wish : "Schau morgen wieder vorbei!";
    return [greeting, request].filter(Boolean).join(" ");
  }
  function act(s, action, key) {
    const day = dayKey();
    if (action === "daily") {
      if (s.daily === day) return "";
      s.daily = day;
      const bonus = 12 + s.stage * 3;
      s.coins += bonus;
      return "Fährpost · " + bonus + " Willow Coins für deinen Tag!";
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
    if (action === "upgrade") {
      const cost = upgrades[s.house];
      if (!cost) return "Dein Haus ist vollständig ausgebaut.";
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
  return { items, recipes, names, npcs, upgrades, fresh, load, act, goal };
})();
