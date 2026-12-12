"use strict";
globalThis.BayTerminal = (() => {
  const layouts = ["Westbucht", "Lagune", "Ostkap"];
  const months =
    "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(
      " ",
    );
  const css = `
  .departure {font-size:15px;line-height:1.32}
  .departure header,.departure footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .departure header{color:#176965;letter-spacing:1.7px;font-size:11px;margin:0 0 12px}
  .departure h2{margin:14px 0 8px;font-size:clamp(22px,6vw,29px)}
  .departure p{font-weight:500;line-height:1.5;margin:6px 0 12px}
  .departure footer{position:sticky;bottom:-24px;background:#fff8e6;padding:10px 0 6px;margin-bottom:-6px;z-index:2}
  .departure footer button{margin:0}
  .departure fieldset{margin:10px 0 0;padding:0;border:none}
  .departure fieldset select{margin:4px 4px 0 0}
  .departure label{padding:5px 0}
  .departure input[type=text]{user-select:text;min-width:0}
  .departure svg{border-radius:16px}
  .departure .maps{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
  .departure .maps label{display:block;text-align:center;background:#f4edd7;border:2px solid transparent;border-radius:12px;cursor:pointer;font-size:12px}
  .departure .maps label:has(:checked){background:#daedda;border-color:#1d6b5b}
  .departure .maps svg{margin:0 auto 3px;width:78%;border-radius:10px}
  .departure .maps input{accent-color:#1d6b5b;margin:0 3px;vertical-align:middle}
  .departure .ticket{border-radius:16px;background:#ffedbb;padding:16px;overflow-wrap:anywhere}
  .departure .ticket b{display:block;font: bold 24px Georgia;margin-bottom:8px}
  .departure .ticket div{border-top:2px dashed #c9ad6a;margin-top:12px;padding-top:12px}
  .departure .drift{animation:wbdrift 9s ease-in-out infinite alternate}
  .departure .plane{animation:wbidle 4s ease-in-out infinite alternate}
  .departure .depart{animation:wbdepart 1.8s ease-in forwards}
  @keyframes wbdrift{to{transform:translateX(42px)}}
  @keyframes wbidle{to{transform:translate(6px,-3px)}}
  @keyframes wbdepart{to{transform:translate(490px,-58px)}}
  @media(prefers-reduced-motion:reduce){.departure *{animation:none!important}}
  @media(max-height:600px){.departure .scene{max-height:64px}.departure h2{font-size:21px;margin:6px 0}.departure p{font-size:13px;margin:4px 0}.departure fieldset{margin-top:0}.departure footer{bottom:-18px}}
  `;
  function scene(flying = false) {
    return `<svg class="scene" viewBox="0 0 440 142" aria-hidden="true">
     <defs><linearGradient id="baySky" x2="0" y2="1"><stop stop-color="#83d3df"/><stop offset="1" stop-color="#ffefbe"/></linearGradient></defs>
     <path fill="url(#baySky)" d="M0 0H440V142H0Z"/><circle fill="#fff1a8" cx="354" cy="40" r="26"/>
     <g fill="#fffbeb" class="drift"><path d="M16 33q4-14 17-11q16-21 34 1q14-3 19 10zM228 19q8-11 20-8q10-16 28 1q8-1 16 7z"/></g>
     <path fill="#66b3a5" d="M0 104L85 71l100 30 88-31 93 23 48-31 26 19v41H0Z"/>
     <path fill="#40adae" d="M0 100H440V142H0Z"/><path stroke="#bce9d2" stroke-width="3" d="M236 109h60m14 7h93m-240 2h45"/>
     <path fill="#ffeac1" d="M364 96l4-42h12l5 42z"/><path fill="#d96447" d="M362 55l12-10 12 10zm5 13h14l1 9h-16z"/>
     <path fill="#607876" d="M0 124H440V142H0Z"/><path stroke="#ffefca" stroke-width="3" stroke-dasharray="30 14" d="M0 135H440"/>
     <g class="${flying ? "depart" : "plane"}">
     <g fill="#2b4851"><circle cx="128" cy="112" r="8"/><circle cx="247" cy="112" r="8"/></g>
     <path fill="#e2674e" d="M75 87L53 40h29l42 44z"/>
     <path fill="#fff6d9" d="M60 79L227 64q32-3 46 15q29 8 21 21q-9 12-81 9l-118-6q-31-5-35-24"/>
     <path fill="#d75943" d="M78 97h216q-3 13-84 12l-112-6z"/>
     <path fill="#23536a" d="M235 71h19l14 11h-29z"/>
     ${Array.from({ length: 6 }, (_, i) => '<circle cx="' + (115 + i * 20) + '" cy="83" r="5" fill="#326277"/>').join("")}
     <path fill="#f3b743" d="M179 90h44l-61 36h-42z"/><path fill="#fdf2d1" d="M127 121h44l-9 5h-42z"/></g>
     </svg>`;
  }
  function open(panel, done) {
    const p = {
      name: "Sam",
      island: "Willow Bay",
      region: "north",
      climate: "mild",
      layout: 0,
      clock: "real",
      color: "#3a9d8c",
      hair: "#623e32",
      skin: "#efb888",
      hairStyle: "classic",
      hat: "none",
    };
    let step = 0,
      day = 1,
      month = 1,
      finished = false;
    const form = document.createElement("form");
    panel.replaceChildren(form);
    form.className = "departure";
    form.addEventListener("click", (e) => e.stopPropagation());
    const $ = (id) => form.querySelector("#" + id);
    function options(values, selected) {
      return Object.entries(values)
        .map(
          ([v, n]) =>
            `<option value="${v}" ${String(selected) === v ? "selected" : ""}>${n}</option>`,
        )
        .join("");
    }
    const select = (key, label, values) =>
      `<label>${label}<select id="${key}">${options(values, p[key])}</select></label>`;
    const field = (id, label) =>
      `<label>${label}<input required type="text" maxlength="24" id="${id}" pattern=".*\\S.*" autocomplete="off"></label>`;
    function dates() {
      const count = new Date(2000, month, 0).getDate();
      day = Math.min(day, count);
      $("birthDay").innerHTML = options(
        Object.fromEntries(
          Array.from({ length: count }, (_, i) => [i + 1, i + 1 + "."]),
        ),
        day,
      );
    }
    function portrait() {
      const h = p.hair;
      $("portrait").innerHTML =
        `<svg viewBox="0 0 400 110" aria-hidden="true"><rect width="400" height="110" rx="14" fill="#abe0d7"/><circle cx="200" cy="68" r="60" fill="#fff4cd"/><path d="M158 110q5-43 42-32q38-11 42 32" fill="${p.color}"/>
      <circle cx="200" cy="54" r="35" fill="${p.skin}"/>
      <path d="M164 52Q158 13 200 16Q242 13 236 52L216 33Q191 51 164 52" fill="${h}"/>
      ${p.hairStyle === "bun" ? '<circle cx="201" cy="15" r="14" fill="' + h + '"/>' : p.hairStyle === "curls" ? Array.from({ length: 6 }, (_, i) => '<circle cx="' + (167 + i * 13) + '" cy="' + (24 + (i - 2.5) ** 2 * 2) + '" r="11" fill="' + h + '"/>').join("") : ""}
      ${p.hat === "none" ? "" : '<g fill="' + (p.hat === "cap" ? p.color : "#edb952") + '"><path d="M166 30Q174 0 210 9Q233 11 234 30Z"/><ellipse cx="' + (p.hat === "cap" ? 214 : 200) + '" cy="30" rx="' + (p.hat === "cap" ? 40 : 53) + '" ry="5"/></g>'}
      <g fill="#412c2a"><circle cx="187" cy="60" r="4"/><circle cx="213" cy="60" r="4"/></g><path stroke="#804943" fill="none" stroke-width="2" d="M193 71q7 8 14 0"/></svg>`;
    }
    function finish() {
      if (finished || !panel.open || form.parentElement !== panel) return;
      finished = true;
      panel.close();
      form.remove();
      done(p);
    }
    function draw() {
      let content = "";
      if (step === 0)
        content =
          scene() +
          "<h2>Willkommen am Küstenflughafen</h2><p>Ich bin Liv vom Bodenpersonal. Dein Flug führt zum Fährhafen. Von dort geht es mit dem Schiff weiter. Auf wen darf ich das Ticket ausstellen?</p>" +
          field("travelName", "Vorname") +
          '<fieldset><legend>Geburtstag</legend><select aria-label="Tag" id="birthDay"></select><select id="birthMonth" aria-label="Monat">' +
          options(Object.fromEntries(months.map((v, i) => [i + 1, v])), month) +
          "</select></fieldset>";
      if (step === 1)
        content =
          '<h2>Dein Passbild</h2><div id="portrait"></div>' +
          ["skin", "color", "hair"]
            .map(
              (k, i) =>
                `<label>${["Haut", "Jacke", "Haare"][i]}<input id="${k}" type="color" value="${p[k]}"></label>`,
            )
            .join("") +
          select("hairStyle", "Frisur", {
            classic: "Klassisch",
            bun: "Dutt",
            curls: "Locken",
          }) +
          select("hat", "Hut", {
            none: "Keiner",
            straw: "Strohhut",
            cap: "Kappe",
          });
      if (step === 2)
        content =
          "<h2>Ein Platz am Meer</h2>" +
          field("islandName", "Inselname") +
          select("region", "Halbkugel", { north: "Nord", south: "Süd" }) +
          select("climate", "Klima", { mild: "Mild", warm: "Warm" }) +
          select("clock", "Uhr", { real: "Echtzeit", fast: "Beschleunigt" }) +
          '<fieldset><legend>Inselgrundriss</legend><div class="maps">' +
          layouts
            .map(
              (n, i) =>
                `<label><svg viewBox="0 0 100 64" aria-hidden="true"><rect width="100" height="64" fill="#7fcdd5"/><path d="${["M10 15Q42 -7 78 14Q110 46 60 58L14 52L38 32Z", "M12 32Q8 -2 65 8Q104 18 76 52L63 36L40 40L38 55Q10 51 12 32", "M8 40Q20 -5 72 12L96 32L73 33L60 57Q31 62 8 40"][i]}" fill="#8fc979" stroke="#ffe0a2" stroke-width="4"/><path d="M${35 + i * 8} 7q-8 12 4 22t2 28" stroke="#7fcdd5" stroke-width="5" fill="none"/></svg><input name="layout" value="${i}" type="radio" ${p.layout === i ? "checked" : ""}>${n}</label>`,
            )
            .join("") +
          "</div></fieldset>";
      if (step === 3)
        content =
          scene() +
          '<h2>Letzter Aufruf für WB 07</h2><div class="ticket"><b id="ticketName"></b>Tor 03 · Fensterplatz 6A<div id="destination"></div></div><p>Am Hafen wartet die Fähre. Zwei Nachbarn sind schon auf der Insel. Seit dem Sturm halten sie Ausschau nach Hilfe am Leuchtturm.</p>';
      form.innerHTML = `<style>${css}</style><header>✈ KÜSTENFLUG · WB 07<span>0${step + 1} / 04</span></header>${content}<footer>${step ? '<button type="button" id="terminalBack">Zurück</button>' : "<span></span>"}<button type="submit" class="primary" id="terminalNext">${["Einchecken", "Weiter", "Zum Flugsteig", "Abheben"][step]} →</button></footer>`;
      if (step === 0) {
        $("travelName").value = p.name;
        dates();
        $("birthMonth").onchange = () => {
          month = +$("birthMonth").value;
          dates();
        };
        $("birthDay").onchange = () => (day = +$("birthDay").value);
      }
      if (step === 1) {
        portrait();
        for (const k of ["skin", "color", "hair", "hairStyle", "hat"])
          $(k).oninput = () => {
            p[k] = $(k).value;
            portrait();
          };
      }
      if (step === 2) $("islandName").value = p.island;
      if (step === 3) {
        $("ticketName").textContent = p.name;
        $("destination").textContent =
          "Fähre nach " + p.island + " · " + layouts[p.layout];
      }
      if (step)
        $("terminalBack").onclick = () => {
          read();
          step--;
          draw();
        };
      panel.scrollTop = 0;
    }
    function read() {
      if (step === 0) {
        p.name = $("travelName").value.trim();
        p.birthday = [month, day]
          .map((v) => String(v).padStart(2, "0"))
          .join("-");
      }
      if (step === 2) {
        p.island = $("islandName").value.trim();
        p.layout = +form.elements.layout.value;
        for (const k of ["region", "clock", "climate"]) p[k] = $(k).value;
      }
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      read();
      if (step < 3) {
        step++;
        draw();
        return;
      }
      form.innerHTML =
        "<style>" +
        css +
        "</style>" +
        scene(true) +
        '<h2>Nächster Halt: Fährhafen</h2><button id="skipFlight" type="button">Zur Fähre →</button>';
      $("skipFlight").onclick = finish;
      setTimeout(finish, 1800);
    };
    draw();
    panel.showModal();
  }
  return { open };
})();
