"use strict";

globalThis.BayLand = (() => {
  const size = 1.5,
    cap = 240;
  // Chapter, material and quantity are fixed for a tile. Removal returns them.
  const tools = {
    path: ["Kieselpfad", 0, "stone", 1, "#d8bc91"],
    deck: ["Holzweg", 0, "wood", 1, "#ad7653"],
    fence: ["Weidezaun", 1, "wood", 2, "#a66745"],
    flowers: ["Blumenbeet", 1, "flower", 1, "#e57987"],
    tree: ["Apfelbaum", 2, "apple", 1, "#67a04b"],
    lantern: ["Gartenlicht", 3, "shell", 2, "#ecad3e"],
    hill: ["Grashügel", 4, "stone", 2, "#89b75a"],
    water: ["Teichfeld", 5, "stone", 1, "#49b6ca"],
    bridge: ["Steg mit Wasser", 6, "wood", 3, "#826c54"],
  };
  const names = {
    wood: "Treibholz",
    stone: "Kiesel",
    shell: "Muschel",
    flower: "Strandnelke",
    apple: "Apfel",
  };
  const undo = new WeakMap();
  const validPoint = (x, z) =>
    Number.isInteger(x) &&
    Number.isInteger(z) &&
    Math.hypot(x, z) * size <= 22.5;
  function valid(land) {
    if (!Array.isArray(land) || land.length > cap) return false;
    const seen = new Set();
    for (const entry of land) {
      if (!entry || typeof entry !== "object") return false;
      const { x, z, type, turn } = entry;
      if (
        !validPoint(x, z) ||
        typeof type !== "string" ||
        !Object.hasOwn(tools, type) ||
        ![0, 1, 2, 3].includes(turn)
      )
        return false;
      const key = x + "," + z;
      if (seen.has(key)) return false;
      seen.add(key);
    }
    return true;
  }
  function change(data, from, to) {
    const bag = data.bag;
    if (to) {
      const [, stage, material, n] = tools[to.type];
      if (data.stage < stage)
        return "Erst nach Kapitel " + stage + " verfügbar.";
      if (!from && data.land.length >= cap) return "Kein freier Bauplatz mehr.";
      if ((bag[material] || 0) < n)
        return "Es fehlen Materialien für den Aufbau.";
      bag[material] -= n;
      if (!bag[material]) delete bag[material];
    }
    if (from) {
      const [, , material, n] = tools[from.type];
      data.land.splice(data.land.indexOf(from), 1);
      bag[material] = (bag[material] || 0) + n;
    }
    if (to) data.land.push(to);
    return "";
  }
  function act(data, key, pos, angle, clearAt, blocked = []) {
    const last = undo.get(data);
    if (key === "undo" && !last) return "Noch keine Änderung.";
    const turn = ((Math.round(angle / (Math.PI / 2)) % 4) + 4) % 4;
    const x =
      key === "undo"
        ? last.tile.x
        : Math.round(pos.x / size) + [0, 1, 0, -1][turn];
    const z =
      key === "undo"
        ? last.tile.z
        : Math.round(pos.z / size) + [1, 0, -1, 0][turn];
    const current = data.land.find((t) => t.x === x && t.z === z);
    const removing = key === "undo" ? last.added : key === "remove";
    if (removing) {
      if (!current) return "Auf diesem Feld steht kein Bauobjekt.";
      change(data, current, null);
      if (key === "undo") undo.delete(data);
      else undo.set(data, { tile: current, added: false });
      return "Entfernt · Material zurück in der Tasche.";
    }
    const tile = key === "undo" ? last.tile : { x, z, type: key, turn };
    if (!Object.hasOwn(tools, tile.type)) return "Unbekanntes Werkzeug.";
    if (current) return "Entferne zuerst das vorhandene Bauobjekt.";
    const point = { x: x * size, z: z * size };
    const near = (p) =>
      !p.inside &&
      p.type !== "exit" &&
      Math.hypot(p.x - point.x, p.z - point.z) < 1.17;
    if (
      !validPoint(x, z) ||
      !clearAt(point, 1) ||
      data.garden.some(near) ||
      data.placed.some(near) ||
      blocked.some(near)
    )
      return "Halte Gebäude, Zugänge, Ressourcen und Beete frei.";
    if (Math.hypot(pos.x - point.x, pos.z - point.z) < 0.74)
      return "Geh einen Schritt zurück.";
    const error = change(data, null, tile);
    if (error) return error;
    if (key === "undo") undo.delete(data);
    else undo.set(data, { tile, added: true });
    return tools[tile.type][0] + " gebaut.";
  }
  function render(data, btn, row) {
    const button = (key, title) => btn("landAction", title, key);
    return (
      "<p>Ein Rasterfeld vor dir, entlang der nächsten Hauptrichtung. Für Zäune und Stege zählt deine Blickrichtung. Alle Flächen bleiben begehbar.</p>" +
      row(
        data.land.length + " / " + cap + " Felder",
        button("remove", "Abbauen"),
        "Material wird erstattet",
      ) +
      (undo.has(data) ? button("undo", "Letzte Änderung zurücknehmen") : "") +
      Object.entries(tools)
        .map(([id, [label, level, m, n, color]]) =>
          row(
            '<span style="color:' + color + '">◆</span> ' + label,
            data.stage >= level ? button(id, "Bauen") : "Kapitel " + level,
            names[m] + " " + (data.bag[m] || 0) + "/" + n,
          ),
        )
        .join("")
    );
  }
  const scenes = new WeakMap();
  function sync(data, outside) {
    const T = globalThis.THREE;
    const prev = scenes.get(outside);
    if (prev) {
      prev.removeFromParent();
      for (const m of prev.children) {
        m.dispose();
        m.geometry.dispose();
        m.material.dispose();
      }
      scenes.delete(outside);
    }
    if (!data.land.length) return;
    const group = new T.Group(),
      bins = { box: [], orb: [], disc: [] },
      obj = new T.Object3D();
    for (const tile of data.land) {
      const { type, turn } = tile,
        a = (turn * Math.PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a);
      function add(shape, color, x, y, z, w, h, d) {
        obj.position.set(
          tile.x * size + x * c + z * s,
          y,
          tile.z * size + z * c - x * s,
        );
        obj.rotation.y = a;
        obj.scale.set(w, h, d);
        obj.updateMatrix();
        bins[shape].push([obj.matrix.clone(), new T.Color(color)]);
      }
      const box = (...args) => add("box", ...args),
        orb = (...args) => add("orb", ...args);
      const wood = 0xb36a43,
        dark = 0x794729;
      switch (type) {
        case "path":
          box(0xc69d72, 0, 0, 0, 1.5, 0.12, 1.5);
          for (const x of [-0.36, 0.36])
            for (const z of [-0.36, 0.36])
              box(
                x === z ? 0xffdbac : 0xeac498,
                x,
                0.068,
                z,
                0.69,
                0.026,
                0.69,
              );
          break;
        case "water":
        case "bridge":
          box(0x43bed0, 0, 0, 0, 1.5, 0.15, 1.5);
          for (let j = 0; j < 3; j++)
            box(
              0xb9f9ee,
              j % 2 ? 0.54 : -0.53,
              0.08,
              0.52 * j - 0.55,
              0.28,
              0.012,
              0.048,
            );
          if (type === "water") {
            const right = data.land.some(
              (p) => p.x === tile.x + 1 && p.z === tile.z && p.type === "water",
            );
            if (!right)
              add("disc", 0x6ab870, 0.31, 0.09, 0.16, 0.28, 0.03, 0.28);
            break;
          }
          for (const x of [-0.55, 0.55])
            for (const z of [-0.55, 0.55])
              box(dark, x, 0.21, z, 0.14, 0.51, 0.14);
        // Share the planked surface with raised wooden paths.
        case "deck":
          for (let i = 0; i < 5; i++)
            box(
              i % 2 ? 0xc88955 : 0xd9a677,
              0,
              0.056,
              i * 0.3 - 0.6,
              type === "deck" ? 1.5 : 0.94,
              0.1,
              0.28,
            );
          break;
        case "fence":
          for (const x of [-0.58, 0.58]) {
            box(dark, x, 0.44, 0, 0.19, 0.97, 0.19);
            box(0xffedcd, x, 0.95, 0, 0.22, 0.11, 0.22);
          }
          for (const y of [0.34, 0.7]) box(wood, 0, y, 0, 1.5, 0.16, 0.14);
          break;
        case "tree":
          box(dark, 0, 0.74, 0, 0.31, 1.52, 0.31);
          orb(0x60994c, 0, 1.64, 0, 0.89, 0.84, 0.83);
          orb(0x84b453, 0.09, 2.14, 0, 0.65, 0.61, 0.65);
          for (let i = 0; i < 6; i++)
            orb(
              0xed6445,
              0.79 * Math.sin(i),
              1.46 + (i % 2) * 0.47,
              0.79 * Math.cos(i),
              0.15,
              0.16,
              0.15,
            );
          break;
        case "lantern":
          box(dark, 0, 0.6, 0, 0.14, 1.2, 0.14);
          box(0x295759, 0, 1.1, 0, 0.48, 0.12, 0.48);
          box(0xffdc79, 0, 1.37, 0, 0.35, 0.45, 0.35);
          box(0x295759, 0, 1.65, 0, 0.54, 0.15, 0.54);
          orb(0xd38c46, 0, 1.78, 0, 0.09, 0.11, 0.09);
          break;
        case "flowers":
          box(0x8e5736, 0, 0.064, 0, 1.34, 0.18, 1.34);
          for (let j = 0; j < 9; j++) {
            const x = (j % 3) * 0.42 - 0.42,
              z = Math.floor(j / 3) * 0.42 - 0.42;
            orb(0x668745, x, 0.19, z, 0.23, 0.15, 0.23);
            orb(
              [0xf28292, 0xffe6c6, 0xffb835, 0xdc8feb][j % 4],
              x,
              0.33,
              z,
              0.18,
              0.15,
              0.18,
            );
            orb(0xffc635, x, 0.465, z, 0.07, 0.05, 0.07);
          }
          break;
        case "hill":
          orb(0x83b752, 0, 0, 0, 0.75, 0.53, 0.75);
          break;
      }
    }
    for (const [shape, parts] of Object.entries(bins)) {
      if (!parts.length) continue;
      const geometry =
        shape === "box"
          ? new T.BoxGeometry()
          : shape === "disc"
            ? new T.CylinderGeometry(1, 1, 1, 12)
            : new T.SphereGeometry(1, 10, 8);
      const batch = new T.InstancedMesh(
        geometry,
        new T.MeshStandardMaterial({ roughness: 0.92 }),
        parts.length,
      );
      parts.forEach(([matrix, color], i) => {
        batch.setMatrixAt(i, matrix);
        batch.setColorAt(i, color);
      });
      batch.castShadow = batch.receiveShadow = true;
      group.add(batch);
    }
    scenes.set(outside, group);
    outside.add(group);
  }
  function height(data, p) {
    const x = Math.round(p.x / size),
      z = Math.round(p.z / size);
    if (!data.land.some((t) => t.type === "hill" && t.x === x && t.z === z))
      return 0;
    return (
      0.53 *
      Math.sqrt(
        Math.max(
          0,
          1 - ((x * size - p.x) ** 2 + (z * size - p.z) ** 2) / 0.75 ** 2,
        ),
      )
    );
  }
  return { valid, render, act, sync, height };
})();
