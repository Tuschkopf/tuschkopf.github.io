# tuschkopf.github.io

Quellen zu den Videos von [@tuschkopf](https://www.tiktok.com/@tuschkopf), auf Deutsch und Englisch.

- `_themen/<slug>.json`: ein Video mit Aussagen und Belegen. Neues Video: Datei anlegen, Slug in `_reihenfolge.json` eintragen, Bild als `bilder/<slug>.webp` (900 × 840) ablegen.
- `video.de` und `video.en` in der Themendatei: Link zum Video. Ohne Link fehlt nur der Knopf.
- `_quellen.json`: alle Quellen, jede nur einmal.
- `stil.css`: Farben und Schrift stehen ganz oben.
- Bilder: die Motive der Titelcover im Lunnoki-Stil, freigestellt mit durchsichtigem Grund. Sie liegen auf dem Nachthimmel `bilder/himmel.webp`.
- `node _bauen.mjs` baut die Seite nach `_site/`, mit leeren Feldern im Impressum.
- Name und Anschrift stehen nicht im Repo, sondern im Actions-Secret `IMPRESSUM` (je Zeile: Name, Straße, PLZ und Ort, wenn gewünscht E-Mail). Bei jeder Änderung an `main` baut `.github/workflows/seite.yml` die Seite damit und stellt sie online. Fehlt das Secret, geht nichts online.
- In den [Pages-Einstellungen](https://github.com/Tuschkopf/tuschkopf.github.io/settings/pages) muss als Quelle „GitHub Actions“ stehen.

Schriften: Elsie und Alegreya Sans, SIL Open Font License 1.1.
