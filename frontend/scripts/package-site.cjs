const fs = require("node:fs");
const path = require("node:path");

const build = path.resolve(__dirname, "../build");
const entry = path.join(build, "index.html");
const portal = path.join(build, "app.html");
const story = path.join(build, "story", "index.html");
for (const file of [entry, story]) {
  if (!fs.existsSync(file)) throw new Error(`Missing deployment entry: ${file}`);
}
fs.copyFileSync(entry, portal);
fs.copyFileSync(story, entry);
