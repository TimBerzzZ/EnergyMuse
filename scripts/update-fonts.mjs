import fs from "node:fs";
import path from "node:path";

const target = "src/lib/font-characters.json";
const characters = new Set(JSON.parse(fs.readFileSync(target, "utf8")));
const initial = new Set(characters);
function includeText(text) {
  for (const character of text) {
    if (!/[\p{C}\p{Z}]/u.test(character)) characters.add(character);
  }
}
function scan(directory) {
  for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, item.name);
    if (item.isDirectory()) scan(file);
    else if (/\.(jsx?|css)$/.test(file)) {
      includeText(fs.readFileSync(file, "utf8"));
    }
  }
}
scan("src");
if (fs.existsSync("services/recognition/plan_server.py")) {
  includeText(fs.readFileSync("services/recognition/plan_server.py", "utf8"));
}
if (process.argv.includes("--check")) {
  const missing = [...characters].filter(character => !initial.has(character));
  if (missing.length) {
    console.error(`Missing font characters: ${missing.join("")}. Run npm run fonts.`);
    process.exit(1);
  }
  console.log(`Font character coverage verified (${characters.size} characters).`);
  process.exit(0);
}
fs.writeFileSync(target, `${JSON.stringify([...characters].sort().join(""))}\n`);
console.log(`Font subset covers ${characters.size} characters, preserving the original set.`);
