"use strict";

// Each habitat has three depth bands. A row is [name, swimming interval, rarity weight].
globalThis.BayDive = (() => {
  const zones = ["Sandbank", "Korallengarten", "Tangwald"];
  const fauna = [
    [
      [
        ["Herzmuschel", 0, 6],
        ["Miesmuschel", 0, 4],
        ["Sandgarnele", 2, 3],
        ["Strandkrabbe", 3, 4],
      ],
      [
        ["Messermuschel", 0, 5],
        ["Große Pilgermuschel", 3, 3],
        ["Sanddollar", 0, 2],
        ["Wellhornschnecke", 4, 4],
      ],
      [
        ["Roter Einsiedlerkrebs", 3, 2],
        ["Kaisergranat", 2, 4],
        ["Pfeilschwanzkrebs", 3, 1],
      ],
    ],
    [
      [
        ["Kaurischnecke", 0, 5],
        ["Blauer Seestern", 0, 4],
        ["Weißband-Putzergarnele", 2, 3],
        ["Porzellankrebs", 3, 3],
      ],
      [
        ["Riesenmuschel", 0, 2],
        ["Pfauenaugen-Fangschreckenkrebs", 2, 3],
        ["Harlekingarnele", 3, 2],
        ["Federstern", 4, 5],
      ],
      [
        ["Perlboot", 2, 1],
        ["Blauringkrake", 2, 2],
        ["Languste", 3, 5],
        ["Flammenmuschel", 0, 3],
      ],
    ],
    [
      [
        ["Ohrenqualle", 3, 5],
        ["Leuchtqualle", 2, 2],
        ["Seehase (Schnecke)", 4, 4],
        ["Grüne Samtschnecke", 4, 3],
      ],
      [
        ["Pazifischer Taschenkrebs", 3, 4],
        ["Rotes Seeohr", 0, 3],
        ["Sonnenblumen-Seestern", 3, 2],
        ["Seescheide", 0, 5],
      ],
      [
        ["Pazifischer Riesenkrake", 2, 2],
        ["Amerikanischer Hummer", 3, 4],
        ["Japanische Riesenkrabbe", 3, 1],
      ],
    ],
  ];
  const species = fauna.flat(2).map(([name]) => name);
  const swimming = new WeakMap();
  const maxAir = 16;
  const number = (n) => Math.floor(Math.random() * n);
  function enter(zone) {
    const targets = fauna[zone].map((pool) => {
      let draw = number(pool.reduce((n, item) => n + item[2], 0));
      const [name, interval, weight] = pool.find(
        (item) => (draw -= item[2]) < 0,
      );
      return {
        id: species.indexOf(name),
        interval,
        rare: weight <= 2,
        x: number(5),
        direction: number(2) ? 1 : -1,
      };
    });
    return { zone, targets, x: 2, depth: 0, turn: 0, air: maxAir };
  }
  function act(data, key) {
    const game = swimming.get(data);
    if (!game) {
      if (!/^enter[012]$/.test(key)) return "Wähle einen Tauchplatz.";
      swimming.set(data, enter(Number(key[5])));
      return "Folge den Blasen zum leuchtenden Ring.";
    }
    if (key === "shore") {
      swimming.delete(data);
      return "Wieder am Ufer. Deine Funde sind in der Tasche.";
    }
    let cost = 1,
      message = "";
    if (key === "catch") {
      const target = game.targets[game.depth - 1];
      if (!target || target.x !== game.x)
        return "Schwimme direkt in einen Ring.";
      message = Bay.act(data, "gather", "dive" + target.id);
      game.targets[game.depth - 1] = null;
    } else if (key === "up" || key === "down") {
      const depth = game.depth + (key === "up" ? -1 : 1);
      if (depth < 0 || depth > 3) return "Hier geht es nicht weiter.";
      game.depth = depth;
    } else if (["left", "right", "fastLeft", "fastRight"].includes(key)) {
      const dx = key.toLowerCase().endsWith("left") ? -1 : 1;
      const steps = key.startsWith("fast") ? 2 : 1;
      const x = game.x + dx * steps;
      if (x < 0 || x > 4) return "Du bist am Rand des Tauchplatzes.";
      game.x = x;
      cost = steps;
    } else return "";
    game.turn++;
    game.air = game.depth ? game.air - cost : maxAir;
    for (const t of game.targets) {
      if (!t?.interval || game.turn % t.interval !== 0 || t.x === game.x)
        continue;
      if (t.x + t.direction < 0 || t.x + t.direction > 4) t.direction *= -1;
      t.x += t.direction;
    }
    if (game.air <= 0 || game.targets.every((t) => !t)) {
      swimming.delete(data);
      return (
        message +
        (game.air <= 0
          ? " Automatisch aufgetaucht."
          : " Alle drei entdeckt! Zurück am Ufer.")
      );
    }
    return (
      message ||
      (!game.depth
        ? "Luft aufgefüllt."
        : game.targets[game.depth - 1]?.x === game.x
          ? "Jetzt einsammeln!"
          : "")
    );
  }
  const X = (x) => 40 + 70 * x,
    Y = (depth) => 29 + 51 * depth;
  function scene(g) {
    const kelp = ["#6fbc89", "#fe957b", "#52c697"][g.zone];
    const plants = Array.from({ length: 24 }, (_, i) => {
      const h = 14 + ((i * 17) % [19, 45, 63][g.zone]),
        x = i * 16;
      return `<path d="M${x} 236 q-13 -14 0 -${h}" fill="none" stroke="${kelp}" stroke-width="${4 + (i % 6)}" opacity=".72" stroke-linecap="round"/>`;
    }).join("");
    const rings = g.targets
      .map((t, i) => {
        if (!t) return "";
        const y = Y(i + 1),
          x = X(t.x);
        const bubbles = [0, 1, 2]
          .map(
            (j) =>
              `<circle cx="${j * 5 - 4}" cy="-12" r="${2 + j}" stroke="white" fill="#ffffff38"><animate attributeName="cy" values="-12;-46" dur="2s" begin="-${j * 0.65}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2s" begin="-${j * 0.65}s" repeatCount="indefinite"/></circle>`,
          )
          .join("");
        return `<g transform="translate(${x} ${y})">${bubbles}<circle r="21" fill="#ffffff24" stroke="${t.rare ? "#ffdb68" : "white"}" stroke-width="3"/><path d="M-12 5Q-11 -7 0 -7T12 5L0 11Z" fill="#02394d"/><text x="-5" y="5">${t.rare ? "★" : "?"}</text></g>`;
      })
      .join("");
    return `<svg role="img" aria-label="Spalte ${g.x + 1}, Tiefe ${g.depth}" viewBox="0 0 360 236" style="border-radius:20px">
      <defs><linearGradient id="depth" x2="0" y2="1"><stop stop-color="#4ee0de"/><stop offset="1" stop-color="#092b52"/></linearGradient></defs>
      <rect width="360" height="236" fill="url(#depth)"/>
      <path d="M0 0H360V25Q310 14 255 25T150 25T50 25T-50 25Z" fill="#defbff"><animateTransform attributeName="transform" type="translate" values="0 0;0 4;0 0" dur="3s" repeatCount="indefinite"/></path>
      <path d="M50 24L0 212L120 24M240 24L120 236L270 24" fill="#ffffff15"/>
      <path d="M75 26V202M145 26V202M215 26V202M285 26V202M0 55H360M0 106H360M0 157H360" stroke="#ffffff40" stroke-dasharray="3 5"/>
      ${plants}<path d="M0 216Q80 199 180 220T360 211V236H0Z" fill="#164761"/>
      ${rings}
      <g transform="translate(${X(g.x)} ${Y(g.depth)})">
       <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="1.7s" repeatCount="indefinite"/>
       <ellipse rx="15" ry="7" fill="#ffb347"/>
       <path d="M-10 0L-26 -7V7Z" fill="#ffd974"><animateTransform attributeName="transform" type="rotate" values="-15;15;-15" dur=".72s" repeatCount="indefinite"/></path>
       <circle cx="11" cy="-4" r="10" fill="#ff795d"/><rect x="10" y="-8" width="13" height="8" rx="4" fill="#17344d" stroke="#cff"/>
       </g>
      </g></svg>`;
  }
  function render(data, btn, row) {
    const g = swimming.get(data);
    const button = (key, label, style = "") =>
      btn("diveAction", label, key, style);
    if (!g)
      return (
        "<p>Ein Tauchgang führt durch drei Tiefen. Finde die Blasen, sammle die Tiere im Ring ein und spende deine Funde im Archiv.</p>" +
        zones
          .map((label, i) => {
            const names = fauna[i].flat().map(([name]) => name);
            const count = names.filter((name) =>
              data.collection.includes("dive" + species.indexOf(name)),
            ).length;
            return row(
              label,
              button("enter" + i, "Ins Wasser"),
              count + " / " + names.length + " im Archiv",
            );
          })
          .join("") +
        "<p>Goldene Ringe markieren seltene Arten. Bewegliche Tiere wechseln mit deinen Zügen die Spur.</p>"
      );
    const action =
      g.targets[g.depth - 1]?.x === g.x
        ? button("catch", "Einsammeln", "primary")
        : "";
    return `<b>${zones[g.zone]} · Luft ${g.air}/${maxAir}</b><progress style="width:100%" value="${g.air}" max="${maxAir}"></progress>${scene(g)}
    <div style="text-align:center">${action}<div>${button("fastLeft", "« 2")}${button("left", "←")}${button("right", "→")}${button("fastRight", "2 »")}</div>
    ${g.depth ? button("up", "↑ Hoch") : ""}${g.depth < 3 ? button("down", "↓ Tiefer") : ""}${button("shore", "Ans Ufer")}</div>
    <small>Jedes Feld kostet eine Luftblase. Oben füllt sich die Luft wieder auf.</small>`;
  }
  return { species, act, render };
})();
