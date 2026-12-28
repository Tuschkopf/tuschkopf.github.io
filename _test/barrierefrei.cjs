// Prüft jede gebaute Seite in drei Breiten (320 px entspricht 400 % Vergrößerung): node barrierefrei.cjs ../_site
const { chromium } = require("playwright-core"), fs = require("fs"), path = require("path"), http = require("http");
const wurzel = path.resolve(process.argv[2]), axe = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const typen = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const abstand = "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}";
let fehler = 0;
const melde = (...t) => { console.error(...t); fehler++; };
const server = http.createServer((q, r) => {
  const f = path.join(wurzel, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(wurzel) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "content-type": typen[path.extname(f)] || "application/octet-stream" }).end(fs.readFileSync(f));
}).listen(0, "127.0.0.1", async () => {
  const basis = `http://127.0.0.1:${server.address().port}/`, seiten = fs.readdirSync(wurzel, { recursive: true }).filter(f => f.endsWith(".html"));
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : { channel: "chrome" });
  // Mit aktiver CSP: Lädt alles, und erreicht die Tastatur jeden Link mit sichtbarem Rahmen?
  const echt = async () => {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    let f;
    p.on("console", m => m.type() == "error" && melde(f, m.text()));
    p.on("requestfailed", r => melde(f, "nicht geladen", r.url()));
    p.on("request", r => r.url().startsWith(basis) || melde(f, "fremder Server", r.url()));
    for (f of seiten) {
      await p.goto(basis + f);
      const n = await p.locator("a").count();
      for (let i = 0; i < n; i++) {
        await p.keyboard.press("Tab");
        const [nr, rahmen] = await p.evaluate(() => { const a = document.activeElement; return [[...document.querySelectorAll("a")].indexOf(a), parseFloat(getComputedStyle(a).outlineWidth) >= 2 && getComputedStyle(a).outlineStyle != "none"]; });
        if (nr != i || !rahmen) { melde(f, "Tastatur: Link", i, "erreicht", nr, "Rahmen", rahmen); break; }
      }
      for (const [w, name] of await p.evaluate(async () => { document.querySelectorAll("img").forEach(i => i.loading = "eager"); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); return [...document.images].map(i => [i.naturalWidth, i.src]); })) if (!w) melde(f, "Bild fehlt", name);
    }
  };
  const breite = async w => {
    const p = await (await b.newContext({ viewport: { width: w, height: 800 }, bypassCSP: true })).newPage();
    for (const f of seiten) {
      await p.goto(basis + f);
      await p.evaluate(axe);
      const r = await p.evaluate(() => window.axe.run({ runOnly: ["wcag2a", "wcag2aa", "wcag2aaa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] }));
      for (const v of r.violations) melde(f, w, v.id, v.nodes[0].html.slice(0, 160));
      const zuBreit = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll("h1,h2,p,a,span,li")].some(e => e.className != "sprung" && e.getBoundingClientRect().right > innerWidth + 1));
      if (await zuBreit()) melde(f, w, "läuft über den Rand");
      await p.addStyleTag({ content: abstand });
      if (await zuBreit()) melde(f, w, "läuft mit weiten Textabständen über den Rand");
    }
  };
  await Promise.all([echt(), ...[320, 390, 1280].map(breite)]);
  console.log(`${seiten.length} Seiten geprüft, ${fehler} Fehler`);
  await b.close();
  server.close();
  process.exitCode = fehler ? 1 : 0;
});
