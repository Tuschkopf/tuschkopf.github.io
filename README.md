# tuschkopf.github.io

Quellen zu den Videos von [@tuschkopf](https://www.tiktok.com/@tuschkopf), auf Deutsch und Englisch.

- `_themen/<slug>.json`: ein Video mit Aussagen und Belegen. Neues Video: Datei anlegen, Slug in `_reihenfolge.json` eintragen, Bild als `bilder/<slug>.webp` (900 × 840) ablegen.
- `video.de` und `video.en` in der Themendatei: Link zum Video. Ohne Link fehlt nur der Knopf.
- `_quellen.json`: alle Quellen, jede nur einmal.
- `_hilfe.json`: die Hilfeseite. Eine Nummer kommt nur hinein, wenn sie beim Anbieter oder auf einer amtlichen Seite nachgelesen ist, danach `stand` anpassen. Mindestens alle drei Monate neu prüfen.
- `stil.css`: Farben und Schrift stehen ganz oben.
- Bilder: die Motive der Titelcover im Lunnoki-Stil, freigestellt mit durchsichtigem Grund. Sie liegen auf dem Nachthimmel `bilder/himmel.webp`.
- `node _bauen.mjs` baut die Seite nach `_site/`, mit leeren Feldern im Impressum.
- Name und Anschrift stehen nicht im Repo, sondern im Actions-Secret `IMPRESSUM` (je Zeile: Name, Straße, PLZ und Ort, E-Mail, wenn gewünscht Telefon). Bei jeder Änderung an `main` baut `.github/workflows/seite.yml` die Seite damit und stellt sie online. Fehlt das Secret, geht nichts online.
- In den [Pages-Einstellungen](https://github.com/Tuschkopf/tuschkopf.github.io/settings/pages) muss als Quelle „GitHub Actions“ stehen.

## Sicherheit und Barrierefreiheit

- Die Seite besteht nur aus HTML, CSS, Bildern und Schriften. Eine Content Security Policy sperrt Skripte, Formulare und fremde Server. `_pruefen.mjs` bricht ab, wenn doch etwas davon auftaucht.
- `_test/` prüft jede Seite in drei Breiten mit axe-core (WCAG 2.2 A, AA und AAA), dazu Tastatur, Textabstände und ob alles lädt: `cd _test && npm ci --ignore-scripts && npm test`. Der Test läuft bei jedem Pull Request und kommt nicht mit auf die Seite.
- Actions sind auf feste Commits gesetzt, Dependabot schlägt neue Fassungen vor.
- Eine Regel schützt `main`: Änderungen gehen nur über einen Pull Request, bei dem `pruefen` grün ist.
- Sicherheitslücke gefunden? Siehe [SECURITY.md](SECURITY.md).

## Schriften

Alegreya Sans und „Tuschkopf Titel“, beide unter der SIL Open Font License 1.1, die Lizenztexte liegen in `schrift/`. „Tuschkopf Titel“ ist eine verkleinerte Fassung der Schrift von Alejandro Inler. Sie heißt anders, weil die Lizenz den ursprünglichen Namen für geänderte Fassungen nicht erlaubt.
