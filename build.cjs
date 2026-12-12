const fs = require("node:fs");
const files = [
  "index.html",
  "style.css",
  "three-r160.min.js",
  "three-LICENSE.txt",
  "actors.js",
  "calendar.js",
  "voyages.js",
  "hotel.js",
  "landscape.js",
  "diving.js",
  "logic.js",
  "world.js",
  "terminal.js",
  "main.js",
];
fs.mkdirSync("dist", { recursive: true });
for (const f of files) {
  if (f.endsWith(".js")) new Function(fs.readFileSync(f, "utf8"));
  fs.copyFileSync(f, "dist/" + f);
}
console.log("Willow Bay · build OK");
