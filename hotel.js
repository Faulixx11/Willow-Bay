"use strict";
globalThis.BayHotel = (() => {
  const patrons = [
    [
      "Malou",
      "Ein Zimmer für Nachtmusik",
      "Bei Kerzenschein schreibe ich die besten Lieder.",
      "piano",
      "lamp",
      1,
      1,
    ],
    [
      "Nele",
      "Blütengalerie",
      "Meine Farben trocknen auf der Fensterbank.",
      "planter",
      "table",
      0,
      2,
    ],
    [
      "Tavi",
      "Mittag am Meer",
      "Nach dem Segeln schlafe ich gern im Schatten.",
      "bed",
      "parasol",
      2,
      0,
    ],
    [
      "Finja",
      "Lesesalon",
      "Eine Geschichte reicht nie für den ganzen Abend.",
      "shelf",
      "sofa",
      1,
      2,
    ],
    [
      "Otis",
      "Stille Quelle",
      "Ich zähle Wassertropfen, bis der Hafen leise wird.",
      "fountain",
      "bench",
      2,
      1,
    ],
    [
      "Sora",
      "Kleine Teestube",
      "Meine Freunde kommen zum Fünfuhrtee.",
      "table",
      "stool",
      0,
      0,
    ],
    [
      "Karl",
      "Dichterstube",
      "Beim Dichten schaue ich in den Regen.",
      "shelf",
      "lamp",
      0,
      1,
    ],
    [
      "Pia",
      "Lieblingsplatz",
      "Am liebsten liege ich barfuß bei den Blumen.",
      "rug",
      "planter",
      2,
      2,
    ],
    [
      "Tam",
      "Strandcafé",
      "Meine Zitronenlimonade serviert man eiskalt.",
      "parasol",
      "table",
      1,
      0,
    ],
    [
      "Edda",
      "Probenraum",
      "Mein Quartett probt am Wochenende.",
      "piano",
      "stool",
      0,
      2,
    ],
    [
      "Janne",
      "Siesta",
      "Nach der Frühfähre träume ich vom Süden.",
      "sofa",
      "rug",
      2,
      0,
    ],
    [
      "Keno",
      "Lindenhof",
      "Bei Sonnenuntergang füttere ich die Spatzen.",
      "bench",
      "planter",
      0,
      1,
    ],
  ];
  const venues = [
    "Empfang",
    "Gästezimmer",
    "Lesesalon",
    "Frühstücksraum",
    "Souvenirladen",
    "Terrasse",
  ];
  const palettes = [
    ["Honig", "#ffdf97", "#d69d65"],
    ["Lagune", "#9ddadd", "#679fae"],
    ["Rose", "#ffc7c3", "#bb747a"],
    ["Flieder", "#d0c3f6", "#987ab4"],
    ["Salbei", "#c4dfac", "#83ad82"],
  ];
  const plots = ["Sandbank", "Felsenklippe", "Blütenhain"],
    gardens = ["Wiese", "Lavendel", "Mohn", "Margareten"];
  const drawings = {
    stool: '<path d="M-9 -6v12m18-12v12"/><ellipse cy="-6" rx="13" ry="5"/>',
    bench: '<path d="M-14 -14h28v10h-28zM-15 -4h30v5h-30zM-12 1v6M12 1v6"/>',
    table:
      '<path d="M-10 -7v14M10 -7v14"/><ellipse cy="-8" rx="17" ry="7"/><circle fill="#fff" cy="-9" r="3"/>',
    lamp: '<path d="M-7 6H7M0 6V-7M-6 -19H6L11 -5H-11Z" fill="#ffda59"/>',
    planter:
      '<path d="M-8 -5H8L5 7H-5Z"/><path fill="#5caf68" d="M0 -5Q-19 -9 -12 -16Q-6 -16 0 -7Q7 -22 13 -15Q16 -9 0 -5"/>',
    bed: '<rect x="-14" y="-19" width="28" height="28" rx="4"/><path fill="white" d="M-11 -16H11V-9H-11Z"/>',
    rug: '<ellipse rx="18" ry="10"/><ellipse rx="11" ry="5" fill="#fde7ad"/>',
    shelf:
      '<path d="M-14 6V-20H14V6ZM-14 -7H14M-9 -7V-16M-4 -7V-16M5 -7L1 -16M4 5V-3M9 5V-3"/>',
    sofa: '<rect x="-18" y="-15" width="36" height="20" rx="6"/><path d="M-12 4V-5H12V4M0 -5V4"/>',
    piano:
      '<path fill="#453e50" d="M-16 7V-19H16V7L13 -3H-13Z"/><path fill="white" d="M-16 -10H16V-4H-16Z"/>',
    parasol: '<path d="M0 7V-15M-19 -8Q0 -32 19 -8Z"/>',
    fountain:
      '<ellipse rx="16" ry="7" fill="#69dee7"/><path fill="none" stroke="#0095b1" d="M-10 -8Q-4 -23 0 0Q5 -23 10 -8"/>',
  };
  const furniture = Object.keys(drawings);
  const room = () => ({
    tiles: Array(12).fill(""),
    wall: 0,
    plot: 0,
    garden: 0,
    night: false,
  });
  const fresh = () => ({
    rooms: [room()],
    index: 0,
    done: 0,
    brush: "stool",
    stars: 0,
    extension: 1,
    guest: "",
    service: "",
    last: "",
  });
  const int = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  const valid = (s) =>
    !!s &&
    int(s.done, 101) &&
    Array.isArray(s.rooms) &&
    s.rooms.length === Math.min(s.done + 1, 100) &&
    int(s.index, s.rooms.length) &&
    s.rooms.every(
      (r) =>
        r &&
        int(r.wall, 5) &&
        int(r.plot, 3) &&
        int(r.garden, 4) &&
        typeof r.night === "boolean" &&
        Array.isArray(r.tiles) &&
        r.tiles.length === 12 &&
        r.tiles.every((t) => t === "" || furniture.includes(t)),
    ) &&
    int(s.extension, 7) &&
    s.extension > 0 &&
    int(s.stars, 10000000) &&
    [s.guest, s.service, s.last].every(
      (t) => typeof t === "string" && t.length <= 16,
    ) &&
    [...furniture, ""].includes(s.brush);
  function brief(s) {
    const i = s.index,
      n = patrons[i % patrons.length],
      cycle = Math.floor(i / patrons.length);
    return {
      guest: n[0],
      title: n[1],
      intro: n[2],
      must: n[3],
      extra: n[4],
      color: (n[5] + cycle) % (i >= 3 ? 5 : 3),
      site: (n[6] + cycle) % 3,
      garden: 1 + (i % 3),
    };
  }
  function review(s) {
    const c = brief(s),
      r = s.rooms[s.index],
      used = r.tiles.filter(Boolean),
      has = (k) => used.includes(k);
    const needs = [];
    if (!has(c.must)) needs.push(Bay.items[c.must].name + " fehlt");
    if (new Set(used).size < 3)
      needs.push("mindestens drei verschiedene Möbel");
    if (r.wall !== c.color && r.plot !== c.site)
      needs.push("Wunschfarbe oder Lage treffen");
    const bonus =
      Number(has(c.extra)) +
      Number(r.wall === c.color && r.plot === c.site) +
      Number(s.index >= 5 && c.garden === r.garden);
    return { needs, bonus };
  }
  function view(r) {
    const [, wall, floor] = palettes[r.wall];
    return (
      '<svg viewBox="0 0 330 221" aria-label="Zimmerentwurf mit zwölf anklickbaren Feldern" style="border-radius:18px">' +
      '<rect width="330" height="221" fill="' +
      ["#86cfd1", "#879caa", "#90c785"][r.plot] +
      '"/>' +
      Array.from(
        { length: 22 },
        (_, j) =>
          '<circle cx="' +
          ((j * 57) % 325) +
          '" cy="' +
          (196 + ((j * 7) % 22)) +
          '" r="3" fill="' +
          ["#7dbb91", "#9162d1", "#ee6947", "#fff"][r.garden] +
          '"/>',
      ).join("") +
      '<path fill="' +
      wall +
      '" d="M30 14H300V58H30Z"/><rect x="131" y="20" width="68" height="32" fill="' +
      (r.night ? "#2d4764" : "#97def1") +
      '" stroke="white" stroke-width="4"/><circle cx="181" cy="33" r="8" fill="#fff5ad"/><path stroke="white" stroke-width="3" d="M165 18V53"/>' +
      r.tiles
        .map(
          (id, j) =>
            '<g data-do="hotelAction" data-key="tile' +
            j +
            '" transform="translate(' +
            (63.75 + 67.5 * (j % 4)) +
            " " +
            (80 + 44 * Math.floor(j / 4)) +
            ')" style="cursor:pointer"><title>' +
            (id ? Bay.items[id].name : "Feld " + (j + 1)) +
            '</title><rect x="-33.75" y="-22" width="67.5" height="44" fill="' +
            floor +
            '" stroke="#ffffff55"/><g stroke="#483e45" stroke-width="1.8" stroke-linejoin="round" fill="' +
            (r.night ? "#fabb66" : "#ffe9c2") +
            '">' +
            (drawings[id] || '<path stroke="#ffffff80" d="M-5 0H5M0 -5V5"/>') +
            "</g></g>",
        )
        .join("") +
      "</svg>"
    );
  }
  function service(s) {
    return ["apple", "pie", "juice", "salad", "soup", "stew"][s.extension - 1];
  }
  function render(d, btn, row) {
    const s = d.hotel,
      r = s.rooms[s.index],
      c = brief(s),
      v = review(s),
      day = Bay.dayKey(),
      button = (label, key, on = false) =>
        btn("hotelAction", label, key, on ? "primary" : "");
    const paid = s.index < s.done;
    const design =
      "<h3>Designstudio · " +
      s.done +
      " / 100</h3>" +
      button("‹", "prev") +
      button(s.index + 1 + " · " + c.guest, "latest") +
      button("›", "next") +
      "<p><b>" +
      c.title +
      "</b> · „" +
      c.intro +
      "“</p><p>" +
      Bay.items[c.must].name +
      " + zwei weitere Möbel · " +
      palettes[c.color][0] +
      " oder " +
      plots[c.site] +
      ". Bonus: " +
      Bay.items[c.extra].name +
      (s.index >= 5 ? ", " + gardens[c.garden] : "") +
      ".</p>" +
      view(r) +
      "<small>Wähle ein Möbel und tippe auf ein Feld. Die Studio-Muster kosten nichts.</small>" +
      [...furniture, ""]
        .map((id) =>
          button(
            id ? Bay.items[id].name : "Radierer",
            "tool" + id,
            s.brush === id,
          ),
        )
        .join("") +
      "<p>" +
      button("Farbe: " + palettes[r.wall][0], "wall") +
      button(plots[r.plot], "plot") +
      button(r.night ? "Mondlicht" : "Sonne", "night") +
      (s.done >= 5 ? button(gardens[r.garden], "garden") : "") +
      "</p>" +
      (paid
        ? "<p>Im Archiv · Änderungen werden gespeichert.</p>"
        : v.needs.length
          ? "<p>Noch offen: " + v.needs.join(" · ") + "</p>"
          : button(
              "Entwurf übergeben · " + (3 + v.bonus) + " ✦",
              "finish",
              true,
            )) +
      "<p>Ab 3 Aufträgen mehr Farben, ab 5 eigene Gärten. Frühere Entwürfe mit ‹ und › bearbeiten.</p>";
    if (d.stage < 6 || d.house < 1 || d.collection.length < 5)
      return (
        design +
        "<h3>Hafenhotel</h3>Öffnung nach der Rückkehr der Abendfähre, Hausstufe 1 und fünf Archivspenden."
      );
    const guest =
      patrons[(new Date().getDate() + s.extension) % patrons.length][0];
    return (
      design +
      "<h3>Hafenhotel · " +
      s.stars +
      " ✦</h3><p>" +
      venues.slice(0, s.extension).join(" · ") +
      "</p>" +
      (s.guest !== day
        ? button(guest + " begrüßen", "welcome")
        : s.service === day
          ? "Die Gäste sind versorgt. Morgen kommt die nächste Fähre."
          : row(
              Bay.items[service(s)].name,
              button("Servieren · +4 ✦", "serve"),
              "Wunsch des Tages",
            )) +
      (s.extension < 6
        ? row(venues[s.extension], button("Eröffnen · 6 ✦", "expand"))
        : "") +
      (s.extension >= 5
        ? ["lamp", "parasol", "piano"]
            .map((id) => row(Bay.items[id].name, button("10 ✦", "buy" + id)))
            .join("")
        : "")
    );
  }
  function act(d, k) {
    const s = d.hotel,
      r = s.rooms[s.index],
      day = Bay.dayKey();
    if (k === "prev") s.index = Math.max(0, s.index - 1);
    else if (k === "next") s.index = Math.min(s.rooms.length - 1, s.index + 1);
    else if (k === "latest") s.index = s.rooms.length - 1;
    else if (k === "wall") r.wall = (r.wall + 1) % (s.done >= 3 ? 5 : 3);
    else if (k === "plot") r.plot = (r.plot + 1) % 3;
    else if (k === "night") r.night = !r.night;
    else if (k === "garden" && s.done >= 5) r.garden = (r.garden + 1) % 4;
    else if (/^tile([0-9]|1[01])$/.test(k))
      r.tiles[Number(k.slice(4))] = s.brush;
    else if (k.startsWith("tool") && ["", ...furniture].includes(k.slice(4)))
      s.brush = k.slice(4);
    else if (k === "finish" && s.index === s.done) {
      const v = review(s);
      if (v.needs.length) return v.needs.join(" · ");
      s.stars += 3 + v.bonus;
      s.done++;
      if (s.done < 100) {
        s.rooms.push(room());
        s.index++;
      }
      return "Auftrag abgeschlossen · " + s.stars + " Hotelsterne";
    } else if (d.stage >= 6 && d.house >= 1 && d.collection.length >= 5) {
      if (k === "welcome" && s.guest !== day) {
        s.guest = day;
        return "Willkommen im Hafenhotel!";
      }
      if (k === "serve" && s.guest === day && s.service !== day) {
        const id = service(s);
        if (!d.bag[id]) return "Es fehlt " + Bay.items[id].name;
        if (!--d.bag[id]) delete d.bag[id];
        s.stars += 4;
        s.service = day;
        return "Ausgezeichnet! +4 ✦";
      }
      if (k === "expand" && s.extension < 6) {
        if (s.stars < 6) return "Du brauchst sechs Sterne.";
        s.stars -= 6;
        return venues[s.extension++] + " eröffnet!";
      }
      if (
        k.startsWith("buy") &&
        s.extension >= 5 &&
        ["lamp", "parasol", "piano"].includes(k.slice(3))
      ) {
        if (s.stars < 10) return "Du brauchst zehn Sterne.";
        const id = k.slice(3);
        s.stars -= 10;
        d.bag[id] = (d.bag[id] || 0) + 1;
        return "In deiner Tasche: " + Bay.items[id].name;
      }
    }
    return "";
  }
  return { fresh, valid, render, act };
})();
