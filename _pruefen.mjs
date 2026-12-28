// Prüft in _site alle internen Links, Sprungmarken und Bilder. Gibt nur Datei und Ziel aus, nie Seiteninhalt.
import fs from "fs";
import path from "path";
const seiten = fs.readdirSync("_site", { recursive: true }).filter(f => f.endsWith(".html"));
let kaputt = 0;
for (const f of seiten) for (const [, ziel] of fs.readFileSync("_site/" + f, "utf8").matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (/^https:/.test(ziel)) continue;
  const [datei, marke] = ziel.split("#"), p = path.join("_site", datei ? path.join(path.dirname(f), datei) : f);
  if (!fs.existsSync(p) || (marke && !fs.readFileSync(p, "utf8").includes(`id="${marke}"`))) { console.error(`${f}: ${ziel} führt ins Leere`); kaputt++; }
}
console.log(`${seiten.length} Seiten geprüft, ${kaputt} Fehler`);
process.exit(kaputt ? 1 : 0);
