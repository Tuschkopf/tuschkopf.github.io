// Prüft in _site alle internen Links, Sprungmarken und Bilder, dazu die Sicherheitsregeln: kein Skript, nichts von fremden Servern. Gibt nur Datei und Ziel aus, nie Seiteninhalt.
import fs from "fs";
import path from "path";
const seiten = fs.readdirSync("_site", { recursive: true }).filter(f => f.endsWith(".html"));
let kaputt = 0;
for (const f of seiten) for (const [, ziel] of fs.readFileSync("_site/" + f, "utf8").matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (/^(https|tel|mailto):|^&#/.test(ziel)) continue;
  const [datei, marke] = ziel.split("#"), p = path.join("_site", datei ? path.join(path.dirname(f), datei) : f);
  if (!fs.existsSync(p) || (marke && !fs.readFileSync(p, "utf8").includes(`id="${marke}"`))) { console.error(`${f}: ${ziel} führt ins Leere`); kaputt++; }
}
const fehler = t => { console.error(t); kaputt++; };
for (const f of seiten) {
  const s = fs.readFileSync("_site/" + f, "utf8");
  if (!s.includes(`http-equiv="Content-Security-Policy" content="default-src 'none'`)) fehler(f + ": Sicherheitsregel (CSP) fehlt");
  if (/<(script|iframe|object|embed|form|base|style)\b|\son\w+=|\sstyle=|javascript:|http:\/\//i.test(s)) fehler(f + ": verbotenes Element, Inline-Code oder http-Link");
  if (/<(img|link)\b[^>]*(src|href)="(https?:)?\/\//i.test(s)) fehler(f + ": lädt etwas von einem fremden Server");
}
if (/url\(["']?(https?:)?\/\/|@import/i.test(fs.readFileSync("_site/stil.css", "utf8"))) fehler("stil.css: lädt etwas von einem fremden Server");
const robots = fs.readFileSync("_site/robots.txt", "utf8");
if (!/User-agent: GPTBot\n[^]*?\nDisallow: \/impressum\.html\n/.test(robots) || /Disallow: \/\n/.test(robots)) fehler("robots.txt: soll KI-Bots nur vom Impressum fernhalten");
if (!/<meta name="robots" content="noindex/.test(fs.readFileSync("_site/impressum.html", "utf8"))) fehler("impressum.html: noindex fehlt");
console.log(`${seiten.length} Seiten geprüft, ${kaputt} Fehler`);
process.exit(kaputt ? 1 : 0);
