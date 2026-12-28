// Baut alle Seiten aus _themen/*.json und _quellen.json nach _site/: node _bauen.mjs
// Name und Anschrift kommen aus der Umgebungsvariable IMPRESSUM, je Zeile eine Angabe: Name, Straße, Ort, wenn gewünscht E-Mail.
// Sie werden nie ausgegeben. Ohne sie bleiben im Impressum leere Felder, mit --fertig bricht der Bau dann ab.
import fs from "fs";
const lies = f => JSON.parse(fs.readFileSync(f, "utf8"));
const Q = lies("_quellen.json"), themen = lies("_reihenfolge.json").map(s => lies(`_themen/${s}.json`));
const zeilen = (process.env.IMPRESSUM || "").split(/\r?\n/).map(z => z.trim()).filter(Boolean);
const mail = zeilen.find(z => z.includes("@")), angaben = zeilen.filter(z => z != mail);
const imp = angaben.length >= 3 && /^\d{5}\s+\S/.test(angaben.at(-1)) ? { name: angaben[0], anschrift: angaben.slice(1), mail } : null;
if (!imp) {
  const text = "Das Impressum fehlt oder ist unvollständig: Name, Straße und PLZ mit Ort gehören je in eine eigene Zeile des Secrets IMPRESSUM.";
  if (process.argv.includes("--fertig")) { console.error(text); process.exit(1); }
  console.log("Vorschau. " + text);
}
fs.rmSync("_site", { recursive: true, force: true });
fs.mkdirSync("_site/en", { recursive: true });
for (const d of ["bilder", "schrift", "stil.css"]) fs.cpSync(d, "_site/" + d, { recursive: true });
const h = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const W = {
  de: { start: "Quellen zu den Videos", intro: "Welches Video hast du gesehen? Tipp auf das Bild, dann siehst du, worauf es sich stützt.", quellen: "Quellen", aussagen: "Welche Aussage woher stammt", wissen: "Gut zu wissen", weitere: "Zum Weiterlesen, im Video nicht genannt", alle: "Andere Videos", video: "Video auf TikTok ansehen", rat: "Die Videos und diese Seite informieren. Sie ersetzen keine Diagnose und keine Behandlung.", imp: "Impressum", dat: "Datenschutz", andere: "English", quelle: "Quelle", von: "Im Original", kanal: "@tuschkopf auf TikTok", titel: "Tuschkopf: Quellen" },
  en: { start: "Sources for the videos", intro: "Which video did you see? Tap the picture to see what it is based on.", quellen: "Sources", aussagen: "Where each statement comes from", wissen: "Good to know", weitere: "Further reading, not named in the video", alle: "Other videos", video: "Watch the video on TikTok", rat: "The videos and this page are for information. They do not replace a diagnosis or treatment.", imp: "Legal notice (German)", dat: "Privacy (German)", andere: "Deutsch", quelle: "Source", von: "In the original", kanal: "@tuschkopf on TikTok", titel: "Tuschkopf: sources" }
};
const seite = (L, datei, titel, text, kopf, inhalt) => {
  const w = W[L], r = L == "en" ? "../" : "", o = L == "en" ? "../" : "en/", A = L == "de" ? "en" : "de";
  const nurDe = datei == "impressum.html" || datei == "datenschutz.html";
  fs.writeFileSync("_site/" + (L == "en" ? "en/" : "") + datei, `<!DOCTYPE html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(titel)}</title>
<meta name="description" content="${h(text)}">${datei == "impressum.html" ? '\n<meta name="robots" content="noindex">' : ""}
<meta property="og:title" content="${h(titel)}">
<meta property="og:description" content="${h(text)}">
<meta property="og:image" content="https://tuschkopf.github.io/bilder/vorschau.jpg">
<link rel="icon" href="${r}bilder/icon.png">
<link rel="stylesheet" href="${r}stil.css">
</head>
<body>
<header><a class="marke" href="index.html"><img src="${r}bilder/mond.webp" alt="" width="42" height="42">Tuschkopf</a>${nurDe ? "" : `<a href="${o}${datei}" lang="${A}" hreflang="${A}">${w.andere}</a>`}</header>
<main>
${kopf}
${inhalt}
</main>
<footer>
<p>${w.rat}</p>
<nav><a href="https://www.tiktok.com/@tuschkopf">${w.kanal}</a><a href="${r}impressum.html">${w.imp}</a><a href="${r}datenschutz.html">${w.dat}</a></nav>
</footer>
</body>
</html>
`);
};
const malbild = (t, L, faul) => `<img src="${L == "en" ? "../" : ""}bilder/${t.slug}.webp" alt="${h(t.bild[L])}" width="900" height="1033"${faul ? ' loading="lazy"' : ""}>`;
const karten = (liste, L, klein) => `<ul class="videos${klein ? " klein" : ""}">
${liste.map((t, i) => `<li><a href="${t.slug}.html">${malbild(t, L, klein || i > 1)}<span>${h(t.titel[L])}</span></a></li>`).join("\n")}
</ul>`;
const zitat = z => { const s = /[äöüß]|\b(bei|und|können)\b/.test(z) ? "de" : "en"; return `<q lang="${s}">${h(z)}</q>`; };
const eintrag = (id, L, nr) => {
  const q = Q[id]; if (!q) throw Error("Quelle fehlt: " + id);
  const hin = q.hinweis?.[L];
  return `<li id="${nr ? "q" + nr : id}"><a href="${h(q.link)}">${h(q.titel)}</a><span class="wer">${h(typeof q.wer == "string" ? q.wer : q.wer[L])}</span>${hin ? `<span class="hin">${h(hin)}</span>` : ""}</li>`;
};
for (const L of ["de", "en"]) {
  const w = W[L];
  seite(L, "index.html", w.titel, w.intro, `<div class="breit"><h1>${w.start}</h1>\n<p class="satz">${w.intro}</p>\n${karten(themen, L)}</div>`, "");
  for (const t of themen) {
    const weitere = t.weitere || [], nr = id => t.quellen.indexOf(id) + 1;
    for (const id of [...t.aussagen, ...t.wissen].flatMap(a => a.q || [])) if (!nr(id) && !weitere.includes(id)) throw Error(`${t.slug}: ${id} ist nicht aufgeführt`);
    const ref = ids => ids.map(id => `<a href="#${nr(id) ? "q" + nr(id) : id}">${h(Q[id].kurz)}</a>`).join(", ");
    seite(L, t.slug + ".html", `${t.titel[L]}: ${w.quellen} · Tuschkopf`, t.satz[L], `<div class="kopf breit">${malbild(t, L)}<div><h1>${h(t.titel[L])}</h1><p class="satz">${h(t.satz[L])}</p>${t.video[L] ? `<p><a class="knopf" href="${h(t.video[L])}">${w.video}</a></p>` : ""}</div></div>`, `<div class="blatt">
<section><h2>${w.quellen}</h2>
<ol class="quellen">
${t.quellen.map((id, i) => eintrag(id, L, i + 1)).join("\n")}
</ol>${weitere.length ? `
<h3>${w.weitere}</h3>
<ul class="quellen">
${weitere.map(id => eintrag(id, L)).join("\n")}
</ul>` : ""}</section>
<section><h2>${w.aussagen}</h2>
<ul class="aussagen">
${t.aussagen.map(a => `<li><div><p class="aussage">${h(a[L])}</p>${a.zitat ? `<p class="beleg">${w.von}: ${zitat(a.zitat)}</p>` : ""}${a.mehr ? `<p class="beleg">${h(a.mehr[L])}</p>` : ""}</div><p class="ref">${w.quelle}: ${ref(a.q)}</p></li>`).join("\n")}
</ul></section>
${t.wissen.length ? `<section class="wissen"><h2>${w.wissen}</h2>
${t.wissen.map(a => `<p>${h(a[L])}${a.q ? ` (${ref(a.q)})` : ""}</p>`).join("\n")}</section>` : ""}
</div>
<nav class="mehr breit" aria-label="${w.alle}"><h2>${w.alle}</h2>
${karten(themen.filter(x => x != t), L, true)}</nav>`);
  }
}
const leer = s => `<mark>${s}</mark>`;
seite("de", "impressum.html", "Impressum · Tuschkopf", "Impressum", `<div class="breit"><h1>Impressum</h1></div>`, `<div class="blatt"><div class="text">
<p>${imp ? h(imp.name) : leer("Vor- und Nachname")}<br>${imp ? imp.anschrift.map(h).join("<br>") : leer("Straße und Hausnummer") + "<br>" + leer("PLZ und Ort")}</p>
${imp?.mail ? `<p>E-Mail: ${h(imp.mail)}</p>` : imp ? "" : `<p>E-Mail: ${leer("Adresse, bisher freiwillig")}</p>`}
<p>Verantwortlich für den Inhalt ist die oben genannte Person, Anschrift wie oben.</p>
<p>Dieses Impressum gilt auch für den TikTok-Kanal <a href="https://www.tiktok.com/@tuschkopf">@tuschkopf</a>.</p></div></div>`);
seite("de", "datenschutz.html", "Datenschutz · Tuschkopf", "Datenschutz", `<div class="breit"><h1>Datenschutz</h1></div>`, `<div class="blatt"><div class="text">
<p>Diese Seite setzt keine Cookies, zählt keine Besuche und lädt nichts von fremden Servern nach, auch keine Schriften. Verantwortlich ist die im <a href="impressum.html">Impressum</a> genannte Person.</p>
<h2>Hosting bei GitHub Pages</h2>
<p>Die Seite liegt bei GitHub Pages, einem Dienst der GitHub, Inc. in den USA. Wenn du sie aufrufst, speichert GitHub deine IP-Adresse aus Sicherheitsgründen. Das steht in der <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages">Beschreibung von GitHub Pages</a>. Ich selbst sehe diese Daten nicht. Rechtsgrundlage ist das berechtigte Interesse, die Seite sicher bereitzustellen (Art. 6 Abs. 1 Buchst. f DSGVO). Mehr steht in der <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>.</p>
<h2>Links</h2>
<p>Die Quellen und TikTok sind normale Links. Erst wenn du darauf tippst, gelten die Datenschutzregeln der jeweiligen Seite.</p>
<h2>Deine Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Widerspruch. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p></div></div>`);
console.log(themen.length + " Themen gebaut");
