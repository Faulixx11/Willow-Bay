"use strict";

globalThis.BayCalendar = (() => {
  // Inclusive local dates. The same events return every year.
  const festivals = [
    [
      [1, 3, "Neujahrstreffen", "apple"],
      [14, 17, "Winterlichter", "wood"],
    ],
    [
      [8, 14, "Freundschaftswoche", "flower"],
      [23, 26, "Frostmarkt", "honey"],
    ],
    [
      [5, 8, "Frühlingserwachen", "flower"],
      [20, 22, "Tag der ersten Fähre", "wood"],
    ],
    [
      [6, 10, "Blütenfest", "flower"],
      [24, 26, "Kieselkunst am Kai", "stone"],
    ],
    [
      [4, 10, "Gartenwoche", "wood"],
      [20, 22, "Fest der Wildbienen", "honey"],
    ],
    [
      [8, 12, "Küstenkunstfest", "shell"],
      [20, 22, "Sonnenwendfeuer", "wood"],
    ],
    [
      [3, 6, "Sommermarkt", "apple"],
      [23, 25, "Sandburgtage", "shell"],
    ],
    [
      [10, 13, "Sternennächte", "stone"],
      [26, 29, "Lichter am Hafen", "shell"],
    ],
    [
      [6, 12, "Erntewoche", "apple"],
      [21, 23, "Inselgründungstage", "stone"],
    ],
    [
      [5, 7, "Drachen über der Bucht", "wood"],
      [28, 31, "Herbstmaskenfest", "flower"],
    ],
    [
      [10, 13, "Gemeinschaftsessen", "apple"],
      [21, 24, "Teestunden am Turm", "honey"],
    ],
    [
      [12, 18, "Wintermarkt", "honey"],
      [29, 31, "Jahresausklang", "shell"],
    ],
  ];
  const seasons = ["Winter", "Frühling", "Sommer", "Herbst"];
  const resources = ["apple", "shell", "stone", "flower", "honey", "wood"];
  const skies = [
    [
      "Klarer Frost",
      "Schneefall",
      "Nebel",
      "Schneefall",
      "Klarer Frost",
      "Wind",
    ],
    ["Regenbogen", "Regen", "Nieselregen", "Sonnenschein", "Wind", "Regen"],
    ["Sonnenschein", "Sonnenschein", "Gewitter", "Regenbogen", "Wind", "Regen"],
    ["Nebel", "Regen", "Wind", "Nieselregen", "Gewitter", "Wind"],
  ];

  function day(date) {
    const month = date.getMonth(),
      number = date.getDate();
    const season = Math.floor(((month + 1) % 12) / 3);
    // Hash the local calendar date, independent of DST and simulation time.
    const stamp = Date.UTC(date.getFullYear(), month, number) / 86400000;
    const seed = Math.imul(stamp ^ (stamp >>> 12), 0x9e3779b1) >>> 0;
    const weather = [
      "Sonnenschein",
      "Leichte Bewölkung",
      "Starke Bewölkung",
      ...skies[season],
    ][seed % 9];
    const festival = festivals[month].find(
      ([a, b]) => a <= number && number <= b,
    );
    const request = festival
      ? festival[3]
      : resources[(seed >>> 12) % resources.length];
    return {
      season: seasons[season],
      event: festival ? festival[2] : "Nachbarschaftshilfe",
      weather,
      request,
      reward: (festival ? 45 : 26) + ((seed >>> 8) % 10),
    };
  }

  function info(date = new Date()) {
    const next = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate() + 1,
      12,
    );
    const tomorrow = day(next);
    return {
      ...day(date),
      forecast: "Morgen: " + tomorrow.weather + " · " + tomorrow.event,
    };
  }

  return { info };
})();
