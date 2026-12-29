// Baut alle Seiten aus _themen/*.json und _quellen.json nach _site/: node _bauen.mjs
// Name und Anschrift kommen aus der Umgebungsvariable IMPRESSUM, je Zeile eine Angabe: Name, Straße, Ort (ein Markenname darf in einer eigenen Zeile davor oder danach stehen), dazu E-Mail, Telefon und, falls vergeben, „USt-IdNr.: DE…“ oder „W-IdNr.: DE…“ in beliebiger Reihenfolge.
// Sie werden nie ausgegeben. Ohne sie bleiben im Impressum leere Felder, mit --fertig bricht der Bau dann ab.
import fs from "fs";
const lies = f => JSON.parse(fs.readFileSync(f, "utf8"));
const Q = lies("_quellen.json"), H = lies("_hilfe.json"), themen = lies("_reihenfolge.json").map(s => lies(`_themen/${s}.json`));
const zeilen = (process.env.IMPRESSUM || "").split(/\r?\n/).map(z => z.trim()).filter(Boolean);
const mail = zeilen.find(z => z.includes("@"))?.replace(/^e-?mail:?\s*/i, ""), tel = zeilen.map(z => z.replace(/^(tel\S*|mobil):?\s*/i, "")).find(z => /^[+0][\d\s/()-]{6,}$/.test(z));
const ids = zeilen.filter(z => /^(ust|umsatzsteuer|w-?id|wirtschafts)\S*/i.test(z) && /DE\s?\d{9}(-\d{5})?$/.test(z)); // USt-IdNr. oder W-IdNr.
const angaben = zeilen.filter(z => !ids.includes(z) && !z.includes("@") && !(tel && z.endsWith(tel)));
const imp = angaben.length >= 3 && /^\d{5}\s+\S/.test(angaben.at(-1)) ? { zeilen: angaben, name: angaben.slice(0, -2).find(z => !/lunnoki|tuschkopf|c\/o/i.test(z)) || angaben[0], mail, tel } : null; // name: die Person, nicht die Marke
if (!imp) {
  const text = "Das Impressum fehlt oder ist unvollständig: Name, Straße und PLZ mit Ort gehören je in eine eigene Zeile des Secrets IMPRESSUM.";
  if (process.argv.includes("--fertig")) { console.error(text); process.exit(1); }
  console.log("Vorschau. " + text);
}
fs.rmSync("_site", { recursive: true, force: true });
fs.mkdirSync("_site/en", { recursive: true });
for (const d of ["bilder", "schrift", "stil.css"]) fs.cpSync(d, "_site/" + d, { recursive: true });
const h = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Persönliche Angaben als Zeichencodes: Browser und Screenreader lesen normalen Text, einfache Adresssammler finden im Quelltext nichts.
const v = s => [...s].map(c => `&#${c.codePointAt(0)};`).join("");
const W = {
  de: { start: "Quellen zu den Videos", intro: "Welches Video hast du gesehen? Tipp auf das Bild, dann siehst du, worauf es sich stützt.", quellen: "Quellen", aussagen: "Welche Aussage woher stammt", wissen: "Gut zu wissen", weitere: "Zum Weiterlesen, im Video nicht genannt", alle: "Andere Videos", video: "Video auf TikTok ansehen", youtube: "Video auf YouTube ansehen", instagram: "Video auf Instagram ansehen", rat: "Die Videos und diese Seite informieren. Sie ersetzen keine Diagnose und keine Behandlung.", ki: "Texte und Bilder dieser Seite sind mit Hilfe von KI entstanden.", imp: "Impressum", dat: "Datenschutz", bar: "Barrierefreiheit", hilfe: "Hilfe finden", akut: "Dir geht es gerade nicht gut?", akut2: "Hier findest du sofort jemanden, der hilft.", zum: "Zum Inhalt springen", andere: "English", quelle: "Quelle", von: "Im Original", kanal: "@tuschkopf auf TikTok", kanal2: "@tuschkopf auf YouTube", kanal3: "@tuschkopf auf Instagram", titel: "Tuschkopf: Quellen" },
  en: { start: "Sources for the videos", intro: "Which video did you see? Tap the picture to see what it is based on.", quellen: "Sources", aussagen: "Where each statement comes from", wissen: "Good to know", weitere: "Further reading, not named in the video", alle: "Other videos", video: "Watch the video on TikTok", youtube: "Watch the video on YouTube", instagram: "Watch the video on Instagram", rat: "The videos and this page are for information. They do not replace a diagnosis or treatment.", ki: "The texts and pictures on this site were made with the help of AI.", imp: "Legal notice (German)", dat: "Privacy (German)", bar: "Accessibility", hilfe: "Get help", akut: "Not feeling well right now?", akut2: "Find someone who can help right away.", zum: "Skip to content", andere: "Deutsch", quelle: "Source", von: "In the original", kanal: "@tuschkopf on TikTok", kanal2: "@tuschkopf on YouTube", kanal3: "@tuschkopf on Instagram", titel: "Tuschkopf: sources" }
};
// Nur eigene Bilder, Schriften und Stile. Skripte, Formulare, Einbettungen und fremde Server sperrt der Browser.
const CSP = "default-src 'none'; img-src 'self'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'";
const seite = (L, datei, titel, text, kopf, inhalt) => {
  const w = W[L], r = L == "en" ? "../" : "", o = L == "en" ? "../" : "en/", A = L == "de" ? "en" : "de";
  const nurDe = datei == "impressum.html" || datei == "datenschutz.html";
  fs.writeFileSync("_site/" + (L == "en" ? "en/" : "") + datei, `<!DOCTYPE html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(titel)}</title>
<meta name="description" content="${h(text)}">${datei == "impressum.html" ? '\n<meta name="robots" content="noindex, noarchive, nosnippet">' : ""}
<meta property="og:title" content="${h(titel)}">
<meta property="og:description" content="${h(text)}">
<meta property="og:image" content="https://tuschkopf.lunnoki.de/bilder/vorschau.jpg">
<link rel="icon" href="${r}bilder/icon.png">
<link rel="stylesheet" href="${r}stil.css">
</head>
<body>
<a class="sprung" href="#inhalt">${w.zum}</a>
<header><a class="marke" href="index.html"><img src="${r}bilder/mond.webp" alt="" width="42" height="42">Tuschkopf</a><nav aria-label="${L == "de" ? "Hilfe und Sprache" : "Help and language"}"><a class="knopf" href="hilfe.html"${datei == "hilfe.html" ? ' aria-current="page"' : ""}>${w.hilfe}</a>${nurDe ? "" : `<a href="${o}${datei}" lang="${A}" hreflang="${A}">${w.andere}</a>`}</nav></header>
<main id="inhalt" tabindex="-1">
${kopf}
${inhalt}
</main>
<footer>
${datei == "hilfe.html" ? "" : `<p class="akut"><strong>${w.akut}</strong> <a href="hilfe.html">${w.akut2}</a></p>\n`}<p>${w.rat}</p>
<p>${w.ki}</p>
<nav aria-label="${L == "de" ? "Rechtliches und Kanal" : "Legal and channel"}"><a href="https://www.tiktok.com/@tuschkopf">${w.kanal}</a><a href="https://www.youtube.com/@tuschkopf">${w.kanal2}</a><a href="https://www.instagram.com/tuschkopf/">${w.kanal3}</a><a href="barrierefreiheit.html">${w.bar}</a><a href="${r}impressum.html"${L == "en" ? ' hreflang="de"' : ""}>${w.imp}</a><a href="${r}datenschutz.html"${L == "en" ? ' hreflang="de"' : ""}>${w.dat}</a></nav>
</footer>
</body>
</html>
`);
};
const malbild = (t, L, faul, stumm) => `<img src="${L == "en" ? "../" : ""}bilder/${t.slug}.webp" alt="${stumm ? "" : h(t.bild[L])}" width="900" height="840"${faul ? ' loading="lazy"' : ""}>`;
const karten = (liste, L, klein) => `<ul role="list" class="videos${klein ? " klein" : ""}">
${liste.map((t, i) => `<li><a href="${t.slug}.html">${klein ? `<span>${h(t.titel[L])}</span>` : `<h2>${h(t.titel[L])}</h2>`}${malbild(t, L, klein || i > 1, klein)}</a></li>`).join("\n")}
</ul>`;
const zitat = z => Array.isArray(z) ? z.map(zitat).join(" … ") : (() => { const s = /[äöüß]|\b(bei|und|können)\b/.test(z) ? "de" : "en"; return `<q lang="${s}">${h(z)}</q>`; })();
const eintrag = (id, L, nr) => {
  const q = Q[id]; if (!q) throw Error("Quelle fehlt: " + id);
  if (!q.link.startsWith("https://")) throw Error("Nur https-Links: " + id);
  const hin = q.hinweis?.[L];
  return `<li id="${nr ? "q" + nr : id}"><a href="${h(q.link)}" lang="${q.sprache || "en"}" hreflang="${q.sprache || "en"}">${h(q.titel)}</a><span class="wer">${h(typeof q.wer == "string" ? q.wer : q.wer[L])}</span>${hin ? `<span class="hin">${h(hin)}</span>` : ""}</li>`;
};
for (const L of ["de", "en"]) {
  const w = W[L];
  seite(L, "index.html", w.titel, w.intro, `<div class="breit"><h1>${w.start}</h1>\n<p class="satz">${w.intro}</p>\n${karten(themen, L)}</div>`, "");
  for (const t of themen) {
    if (t.video[L] && !/^https:\/\/www\.tiktok\.com\/@tuschkopf\/video\/\d+$/.test(t.video[L])) throw Error(t.slug + ": Der Link gehört nicht zum Kanal");
    const yt = t.youtube?.[L], ig = t.instagram?.[L];
    if (ig && !/^https:\/\/www\.instagram\.com\/reel\/[\w-]+\/$/.test(ig)) throw Error(t.slug + ": Der Instagram-Link hat nicht die Form https://www.instagram.com/reel/…/");
    if (yt && !/^https:\/\/www\.youtube\.com\/shorts\/[\w-]{11}$/.test(yt)) throw Error(t.slug + ": Der YouTube-Link hat nicht die Form https://www.youtube.com/shorts/…");
    const weitere = t.weitere || [], nr = id => t.quellen.indexOf(id) + 1;
    for (const id of [...t.aussagen, ...t.wissen].flatMap(a => a.q || [])) if (!nr(id) && !weitere.includes(id)) throw Error(`${t.slug}: ${id} ist nicht aufgeführt`);
    const ref = ids => ids.map(id => `<a href="#${nr(id) ? "q" + nr(id) : id}">${h(Q[id].kurz)}</a>`).join(", ");
    seite(L, t.slug + ".html", `${t.titel[L]}: ${w.quellen} · Tuschkopf`, t.satz[L], `<div class="kopf breit">${malbild(t, L)}<div><h1>${h(t.titel[L])}</h1><p class="satz">${h(t.satz[L])}</p>${t.video[L] || yt || ig ? `<p class="ansehen">${[[t.video[L], w.video], [yt, w.youtube], [ig, w.instagram]].filter(l => l[0]).map(l => `<a class="knopf" href="${h(l[0])}">${l[1]}</a>`).join(" ")}</p>` : ""}</div></div>`, `<div class="blatt">
<section><h2>${w.quellen}</h2>
<ol role="list" class="quellen">
${t.quellen.map((id, i) => eintrag(id, L, i + 1)).join("\n")}
</ol>${weitere.length ? `
<h3>${w.weitere}</h3>
<ul role="list" class="quellen">
${weitere.map(id => eintrag(id, L)).join("\n")}
</ul>` : ""}</section>
<section><h2>${w.aussagen}</h2>
<ul role="list" class="aussagen">
${t.aussagen.map(a => `<li><div><p class="aussage">${h(a[L])}</p>${a.zitat ? `<p class="beleg">${w.von}: ${zitat(a.zitat)}</p>` : ""}${a.mehr ? `<p class="beleg">${h(a.mehr[L])}</p>` : ""}</div><p class="ref">${w.quelle}: ${ref(a.q)}</p></li>`).join("\n")}
</ul></section>
${t.wissen.length ? `<section class="wissen"><h2>${w.wissen}</h2>
${t.wissen.map(a => `<p>${h(a[L])}${a.q ? ` (${ref(a.q)})` : ""}</p>`).join("\n")}</section>` : ""}
</div>
<nav class="mehr breit" aria-label="${w.alle}"><h2>${w.alle}</h2>
${karten(themen.filter(x => x != t), L, true)}</nav>`);
  }
}
// Hilfeseite. Jede Nummer steht in _hilfe.json und muss beim Anbieter geprüft sein.
const T = {
  de: { titel: "Hilfe finden", satz: "Du musst da nicht allein durch. Hier findest du die richtige Stelle.", not: "Lebensgefahr?", notText: "Wenn jemand in Gefahr ist oder du dir gerade etwas antun könntest: Ruf sofort an oder geh in die nächste psychiatrische Klinik.", ruf: "112 anrufen", pol: "110 Polizei", nora: "Du kannst nicht sprechen? Mit der Notruf-App nora schreibst du dem Notruf. Richte sie am besten vorher ein.", wohin: "Was brauchst du?", stand: "Alle Nummern und Zeiten wurden zuletzt am DATUM bei den Anbietern oder auf amtlichen Seiten nachgelesen. Ohne andere Angabe gelten sie für Deutschland.", fehler: "Stimmt etwas nicht mehr? Schreib mir bitte auf", anrufen: "anrufen" },
  en: { titel: "Get help", satz: "You do not have to go through this alone. Here is where to turn, mostly in Germany.", not: "Life in danger?", notText: "If someone is in danger or you might harm yourself right now: call immediately or go to the nearest psychiatric hospital.", ruf: "Call 112", pol: "110 Police", nora: "You cannot speak? With the emergency app nora you can text the emergency services in Germany. It is best to set it up beforehand.", wohin: "What do you need?", stand: "All numbers and times were last read on DATUM on the providers' own or official websites. Unless stated otherwise they are for Germany.", fehler: "Something no longer correct? Please write to me on", anrufen: "call" }
};
const waehle = n => "tel:" + n.replace(/\D/g, "");
for (const L of ["de", "en"]) {
  const t = T[L], i = L == "de" ? 1 : 2, x = v => h(typeof v == "string" ? v : v[L]);
  seite(L, "hilfe.html", t.titel + " · Tuschkopf", t.satz, `<div class="breit"><h1>${t.titel}</h1>
<p class="satz">${t.satz}</p>
<section class="not" aria-labelledby="not"><h2 id="not">${t.not}</h2>
<p>${t.notText}</p>
<p class="rufe"><a class="ruf" href="tel:112">${t.ruf}</a><a class="ruf zwei" href="tel:110">${t.pol}</a></p>
<p class="klein">${t.nora.replace("nora", `<a href="https://www.nora-notruf.de/">nora</a>`)}</p></section></div>`, `<div class="blatt">
<nav class="wahl" aria-label="${t.wohin}"><h2>${t.wohin}</h2><ul role="list">
${H.gruppen.map(g => `<li><a href="#${g.id}">${x(g)}</a></li>`).join("\n")}
</ul></nav>
${H.gruppen.map(g => `<section id="${g.id}"><h2>${x(g)}</h2>
<ul role="list" class="stellen">
${g.stellen.filter(s => !s.nur || s.nur == L).map(s => `<li><h3>${x(s.name)}</h3>${s.nummern.length ? `<p class="nummern">${s.nummern.map(n => `<a href="${waehle(n)}">${h(n)}</a>`).join(" ")}</p>` : ""}<p class="wer">${x(s.zeit)}</p><p>${x(s.text)}</p>${s.links.length ? `<p class="wege">${s.links.map(l => `<a href="${h(l[0])}">${h(l[i])}<span class="nurton"> (${x(s.name)})</span></a>`).join(" ")}</p>` : ""}</li>`).join("\n")}
</ul></section>`).join("\n")}
<p class="stand">${t.stand.replace("DATUM", H.stand[L])} ${t.fehler} <a href="https://www.tiktok.com/@tuschkopf">TikTok</a>.</p>
</div>`);
}
const barrieren = {
  de: `<p>Diese Seite soll für alle nutzbar sein. Ich richte mich nach den Richtlinien WCAG 2.2, Stufe AA. Das ist meine eigene Einschätzung, eine unabhängige Prüfung gab es noch nicht.</p>
<h2>Was geprüft ist</h2>
<p>Zuletzt geprüft am 28. Dezember 2026:</p>
<ul>
<li><strong>Automatischer Test:</strong> Er läuft bei jeder Änderung über alle Seiten und findet zurzeit keinen Verstoß. So ein Test erkennt aber nur einen Teil der Hürden.</li>
<li><strong>Tastatur:</strong> Alle Links sind erreichbar und zeigen einen sichtbaren Rahmen.</li>
<li><strong>Sehen:</strong> Geprüft sind Kontraste, 400 Prozent Vergrößerung und größere Textabstände.</li>
<li><strong>Screenreader:</strong> Startseite, eine Themenseite (auch auf Englisch), Hilfe, Impressum, Datenschutz und diese Seite wurden mit Orca unter Linux durchgegangen.</li>
</ul>
<h2>Was noch fehlt</h2>
<p>NVDA, JAWS, VoiceOver und TalkBack sind noch nicht getestet, und Menschen mit Behinderung haben die Seite noch nicht geprüft. Es gibt keine Fassung in Leichter Sprache oder Gebärdensprache.</p>
<h2>Was nicht in meiner Hand liegt</h2>
<p>Die Videos liegen bei TikTok, YouTube und Instagram, die Quellen auf fremden Seiten. Viele Quellen gibt es nur auf Englisch, einige nur als PDF.</p>
<h2>Etwas funktioniert nicht?</h2>
<p>Schreib mir auf <a href="https://www.tiktok.com/@tuschkopf">TikTok</a> oder nutz die Kontaktdaten im <a href="impressum.html">Impressum</a>. Sag mir am besten, auf welcher Seite es hakt und womit du surfst.</p>`,
  en: `<p>This site should work for everyone. I follow the WCAG 2.2 guidelines, level AA. This is my own assessment, there has been no independent review yet.</p>
<h2>What has been checked</h2>
<p>Last checked on 28 December 2026:</p>
<ul>
<li><strong>Automated test:</strong> It runs over all pages with every change and currently finds no violation. Such a test only detects some of the barriers.</li>
<li><strong>Keyboard:</strong> All links can be reached and show a visible outline.</li>
<li><strong>Vision:</strong> Contrast, 400 percent zoom and wider text spacing have been checked.</li>
<li><strong>Screen reader:</strong> The start page, one topic page, the help page, the legal pages and this page were read through with Orca on Linux, all in German plus the topic page in English.</li>
</ul>
<h2>What is still missing</h2>
<p>NVDA, JAWS, VoiceOver and TalkBack have not been tested yet, and no people with disabilities have reviewed the site so far. There is no version in easy language or sign language.</p>
<h2>What is out of my hands</h2>
<p>The videos are on TikTok, YouTube and Instagram, the sources are on other sites. Some sources are only available in German or as a PDF.</p>
<h2>Something does not work?</h2>
<p>Write to me on <a href="https://www.tiktok.com/@tuschkopf">TikTok</a> or use the contact details in the <a href="../impressum.html" hreflang="de">legal notice (German)</a>. It helps to know which page it is and what you browse with.</p>`
};
for (const L of ["de", "en"]) seite(L, "barrierefreiheit.html", W[L].bar + " · Tuschkopf", W[L].bar, `<div class="breit"><h1>${W[L].bar}</h1></div>`, `<div class="blatt"><div class="text">
${barrieren[L]}</div></div>`);
const leer = s => `<mark>${s}</mark>`;
seite("de", "impressum.html", "Impressum · Tuschkopf", "Impressum", `<div class="breit"><h1>Impressum</h1></div>`, `<div class="blatt"><div class="text">
<h2>Angaben nach ${imp?.mail ? "§ 5 DDG und " : ""}§ 18 Abs. 1 MStV</h2>
<p>${imp ? imp.zeilen.map(v).join("<br>") : ["Vor- und Nachname", "Straße und Hausnummer", "PLZ und Ort"].map(leer).join("<br>")}</p>
${imp?.mail || imp?.tel || !imp ? `<h2>Kontakt</h2>
<p>${[imp ? imp.mail && `E-Mail: <a href="${v("mailto:" + imp.mail)}">${v(imp.mail)}</a>` : `E-Mail: ${leer("Adresse")}`, imp?.tel && `Telefon: <a href="${v("tel:" + imp.tel.replace(/[^+\d]/g, ""))}">${v(imp.tel)}</a>`].filter(Boolean).join("<br>")}</p>` : ""}
${imp && ids.length ? `<h2>Steuerliche Angaben</h2>\n<p>${ids.map(v).join("<br>")}</p>\n` : ""}<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>${imp ? v(imp.name) : leer("Vor- und Nachname")}, Anschrift wie oben</p>
<h2>Geltungsbereich</h2>
<p>Dieses Impressum gilt für diese Webseite und für meine Kanäle:</p>
<ul>
<li>TikTok: <a href="https://www.tiktok.com/@tuschkopf">tiktok.com/@tuschkopf</a></li>
<li>YouTube: <a href="https://www.youtube.com/@tuschkopf">youtube.com/@tuschkopf</a></li>
<li>Instagram: <a href="https://www.instagram.com/tuschkopf/">instagram.com/tuschkopf</a></li>
</ul>
<h2>Bilder und Schriften</h2>
<p>Die Bilder sind mit Hilfe von KI entstanden. Die Schriften „Alegreya Sans“ und „Tuschkopf Titel“ stehen unter der SIL Open Font License 1.1 (<a href="schrift/OFL-alegreya-sans.txt" lang="en" hreflang="en">Lizenz Alegreya Sans</a>, <a href="schrift/OFL-tuschkopf-titel.txt" lang="en" hreflang="en">Lizenz Tuschkopf Titel</a>).</p>
<h2>Etwas stimmt nicht?</h2>
<p>Wenn hier ein Fehler steht oder ein Inhalt deine Rechte berührt, schreib mir bitte. Ich prüfe jeden Hinweis und ändere oder entferne, was nicht stimmt.</p></div></div>`);
seite("de", "datenschutz.html", "Datenschutz · Tuschkopf", "Datenschutz", `<div class="breit"><h1>Datenschutz</h1></div>`, `<div class="blatt"><div class="text">
<p>Diese Seite setzt keine Cookies, zählt keine Besuche und lädt nichts von fremden Servern nach, auch keine Schriften. Es gibt kein Formular und kein Konto.</p>
<h2>Wer verantwortlich ist</h2>
<p>Verantwortlich ist die im <a href="impressum.html">Impressum</a> genannte Person. Dort stehen auch die Kontaktdaten für Anfragen.</p>
<h2>Hosting bei GitHub Pages</h2>
<p>Die Seite liegt bei GitHub Pages, einem Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. St., San Francisco, CA 94107, USA. In Europa gehört dazu die GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Niederlande.</p>
<p>Wenn du die Seite aufrufst, bekommt GitHub deine IP-Adresse und speichert sie aus Sicherheitsgründen. Das steht in der <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages">Beschreibung von GitHub Pages</a>. Ohne die IP-Adresse lässt sich die Seite nicht ausliefern. Ich selbst sehe diese Daten nicht.</p>
<ul>
<li><strong>Zweck und Rechtsgrundlage:</strong> die Seite sicher bereitstellen, das ist mein berechtigtes Interesse (Art. 6 Abs. 1 Buchst. f DSGVO).</li>
<li><strong>Dauer:</strong> Wie lange GitHub die IP-Adresse speichert, nennt GitHub nicht. Es richtet sich laut GitHub nach dem Zweck und nach gesetzlichen Pflichten.</li>
<li><strong>Übermittlung in die USA:</strong> GitHub nimmt nach eigenen Angaben am EU-US-Datenschutzrahmen teil und nutzt Standardvertragsklauseln der Europäischen Kommission.</li>
</ul>
<p>Mehr steht in der <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a> (auf Englisch).</p>
<h2>Links</h2>
<p>Die Quellen und meine Kanäle sind normale Links. Erst wenn du darauf tippst, gelten die Datenschutzregeln der jeweiligen Seite. Dein Browser teilt ihr dabei nicht mit, dass du von hier kommst.</p>
<h2>Wenn du mir schreibst oder mich anrufst</h2>
<p>Dann habe ich das, was du mir mitteilst, zum Beispiel deine E-Mail-Adresse oder Telefonnummer, deinen Namen und deine Nachricht. Du musst mir nichts davon geben. Ohne eine Adresse oder Nummer kann ich dir aber nicht antworten.</p>
<ul>
<li><strong>Zweck und Rechtsgrundlage:</strong> dein Anliegen beantworten, das ist mein berechtigtes Interesse (Art. 6 Abs. 1 Buchst. f DSGVO).</li>
<li><strong>Dauer:</strong> Ich lösche deine Nachricht und deine Kontaktdaten, sobald dein Anliegen erledigt ist. Länger behalte ich sie nur, wenn ein Gesetz das verlangt oder ich sie für einen Rechtsstreit brauche.</li>
<li><strong>Empfänger:</strong> Mein Postfach liegt bei der netcup GmbH, Emmy-Noether-Straße 10, 76131 Karlsruhe. Sonst gebe ich nichts weiter.</li>
</ul>
<h2>Meine Kanäle bei TikTok, YouTube und Instagram</h2>
<p>Wenn du dort ein Video ansiehst, verarbeiten TikTok, Google oder Meta deine Daten nach eigenen Regeln, auch außerhalb der EU. Was sie speichern, kann ich nicht beeinflussen. Es steht in der <a href="https://www.tiktok.com/legal/page/eea/privacy-policy/de">Datenschutzerklärung von TikTok</a>, in der <a href="https://policies.google.com/privacy?hl=de">Datenschutzerklärung von Google</a>, zu der YouTube gehört, und in der <a href="https://www.facebook.com/privacy/policy/?locale=de_DE">Datenschutzrichtlinie von Meta</a>. Zu Meta gehört Instagram, verantwortlich ist dort die Meta Platforms Ireland Limited.</p>
<ul>
<li><strong>Was ich sehe:</strong> deine Kommentare und Nachrichten mit deinem Profilnamen, je nach Einstellung auch, dass du mir folgst, ein Video magst oder eine Story angesehen hast. Dazu kommen zusammengefasste Statistiken, zum Beispiel wie oft ein Video angesehen wurde. Daraus erkenne ich keine einzelnen Personen.</li>
<li><strong>Statistiken bei Instagram:</strong> Meta erstellt sie und legt fest, welche Daten hineinfließen. Soweit Meta und ich dafür gemeinsam verantwortlich sind, erfüllt Meta deine Rechte. Grundlage ist die <a href="https://www.facebook.com/legal/terms/page_controller_addendum">Vereinbarung von Meta zu Insights</a>. Du kannst dich trotzdem auch an mich wenden, ich leite deine Anfrage weiter.</li>
<li><strong>Zweck und Rechtsgrundlage:</strong> Fragen beantworten und die Videos verbessern, das ist mein berechtigtes Interesse (Art. 6 Abs. 1 Buchst. f DSGVO).</li>
<li><strong>Dauer:</strong> Kommentare und Nachrichten bleiben auf der Plattform, bis du oder ich sie löschen oder die Plattform sie entfernt.</li>
<li><strong>Deine Rechte:</strong> Du kannst dich an mich oder an die Plattform wenden. An alles, was nur dort gespeichert ist, kommt nur die Plattform heran.</li>
</ul>
<p>Du brauchst diese Kanäle nicht, um hier die Quellen zu lesen.</p>
<h2>Dein Recht auf Widerspruch</h2>
<p><strong>Du kannst der Verarbeitung aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).</strong></p>
<h2>Deine weiteren Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 15 bis 18 und 20 DSGVO). Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel an deinem Wohnort (Art. 77 DSGVO).</p>
<h2>Was das hier praktisch heißt</h2>
<ul>
<li><strong>Du hast nur diese Webseite besucht:</strong> Dann habe ich keine Daten von dir, die ich dir zeigen, ändern oder löschen könnte. Die IP-Adresse liegt bei GitHub. Ich habe keinen Zugriff darauf und kann sie niemandem zuordnen. Fragen zu diesen Daten beantwortet GitHub unter <a href="mailto:privacy@github.com">privacy@github.com</a>.</li>
<li><strong>Du hast mir geschrieben oder mich angerufen:</strong> Sag mir, was du möchtest. Ich suche deine Nachrichten heraus und schicke, berichtige oder lösche sie. Nur wenn ein Gesetz oder ein Rechtsstreit dagegen spricht, muss ich etwas behalten. Das sage ich dir dann.</li>
</ul>
<p>Du kannst dich in jedem Fall bei mir melden, auch wenn du dir nicht sicher bist. Die Kontaktdaten stehen im <a href="impressum.html">Impressum</a>. Eine Antwort bekommst du spätestens nach einem Monat, und sie kostet dich nichts.</p>
<p>Automatisierte Entscheidungen oder Profile gibt es hier nicht.</p>
<p>Stand: 29. Dezember 2026</p></div></div>`);
// Suchmaschinen dürfen das Impressum lesen, sonst sähen sie das noindex nicht. KI-Bots sollen es gar nicht erst abrufen.
fs.writeFileSync("_site/robots.txt", fs.readFileSync("_ki-bots.txt", "utf8").trim().split("\n").map(b => "User-agent: " + b).join("\n") + "\nDisallow: /impressum.html\n\nUser-agent: *\nDisallow:\n");
console.log(themen.length + " Themen gebaut");
