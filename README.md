# tuschkopf.github.io

Quellen zu den Videos von [@tuschkopf](https://www.tiktok.com/@tuschkopf), auf Deutsch und Englisch.

- `_themen/<slug>.json`: ein Video mit Aussagen und Belegen. Neues Video: Datei anlegen, Slug in `_reihenfolge.json` eintragen, Bild als `bilder/<slug>.webp` (900 × 1033) ablegen.
- `video.de` und `video.en` in der Themendatei: Link zum Video. Ohne Link fehlt nur der Knopf.
- `_quellen.json`: alle Quellen, jede nur einmal.
- `stil.css`: Farben und Schrift stehen ganz oben.
- Bilder: Papier auf Weiß ziehen (`colorlevels=rimax=.955:gimax=.94:bimax=.905`), dann verschmelzen sie mit dem Seitenhintergrund.
- `node _bauen.mjs` schreibt die HTML-Dateien. Sie werden mit eingecheckt, GitHub Pages zeigt `main` direkt an.
- `_impressum.json` (`name`, `anschrift` als Liste, `mail`) muss vor dem Veröffentlichen da sein.

Schrift: Literata, SIL Open Font License 1.1.
