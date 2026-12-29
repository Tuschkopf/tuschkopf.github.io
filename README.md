# Tuschkopf: Quellen zu den Videos

[![Gemalte Szenen vor einem Nachthimmel: Zwei Menschen unterhalten sich, eine Frau arbeitet im Lichtkegel am Laptop](bilder/vorschau.jpg)](https://tuschkopf.lunnoki.de)

**[tuschkopf.lunnoki.de](https://tuschkopf.lunnoki.de)** ist die Seite zum TikTok-Kanal [@tuschkopf](https://www.tiktok.com/@tuschkopf). Der Kanal erklärt mentale Gesundheit mit gemalten Videos, zum Beispiel ADHS bei Erwachsenen, Body Doubling oder Hyperfokus. Hier steht, worauf sich jedes Video stützt.

- **Quellen:** Zu jeder Aussage gibt es die Quelle, oft mit dem Satz aus dem Original. Dabei steht auch, was nur in der Zusammenfassung gelesen wurde und wo Studien sich nicht einig sind.
- **[Hilfe finden](https://tuschkopf.lunnoki.de/hilfe.html):** Notruf, Krisentelefone, Hilfe bei Gewalt, Therapie und Selbsthilfe, für Deutschland, Österreich und die Schweiz.
- **Für alle nutzbar:** auf Deutsch und Englisch, barrierearm, ohne Cookies, Werbung und Besucherzählung.

Die Seite informiert. Sie ersetzt keine Diagnose und keine Behandlung.

*In English: sources for the mental health videos by [@tuschkopf](https://www.tiktok.com/@tuschkopf), plus a page with helplines. Read it at [tuschkopf.lunnoki.de/en](https://tuschkopf.lunnoki.de/en/).*

## Inhalte pflegen

- `_themen/<slug>.json`: ein Video mit Aussagen und Belegen. Neues Video: Datei anlegen, Slug in `_reihenfolge.json` eintragen, Bild als `bilder/<slug>.webp` (900 × 840) ablegen.
- `video.de` und `video.en` in der Themendatei: Link zum Video. `youtube.de` und `youtube.en` sind die Links zu YouTube (`https://www.youtube.com/shorts/…`), `instagram.de` und `instagram.en` die zu Instagram (`https://www.instagram.com/reel/…/`). Ohne Link fehlt nur der Knopf.
- `_quellen.json`: alle Quellen, jede nur einmal.
- `_hilfe.json`: die Hilfeseite. Eine Nummer kommt nur hinein, wenn sie beim Anbieter oder auf einer amtlichen Seite nachgelesen ist, danach `stand` anpassen. Mindestens alle drei Monate neu prüfen.
- `stil.css`: Farben und Schrift stehen ganz oben.
- Bilder: die Motive der Titelcover im Lunnoki-Stil, freigestellt mit durchsichtigem Grund. Sie liegen auf dem Nachthimmel `bilder/himmel.webp`.
- `node _bauen.mjs` baut die Seite nach `_site/`, mit leeren Feldern im Impressum.
- Name und Anschrift stehen nicht im Repo, sondern im Actions-Secret `IMPRESSUM` (je Zeile: Name, Straße, PLZ und Ort, E-Mail, Telefon, falls vergeben auch `USt-IdNr.: DE…` oder `W-IdNr.: DE…`). Bei jeder Änderung an `main` baut `.github/workflows/seite.yml` die Seite damit und stellt sie online. Fehlt das Secret, geht nichts online.
- `_ki-bots.txt` nennt die KI-Bots, die das Impressum laut `robots.txt` nicht abrufen sollen (Grundlage: [ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt), Stand 28. Dezember 2026). Suchmaschinen stehen absichtlich nicht darin, sie sollen das `noindex` auf der Seite lesen können.
- In den [Pages-Einstellungen](https://github.com/Tuschkopf/tuschkopf.github.io/settings/pages) muss als Quelle „GitHub Actions“ stehen. Dort ist auch die Adresse `tuschkopf.lunnoki.de` eingetragen, eine `CNAME`-Datei ist nicht nötig. Die alte Adresse `tuschkopf.github.io` leitet weiter.

## Sicherheit und Barrierefreiheit

- Die Seite besteht nur aus HTML, CSS, Bildern und Schriften. Eine Content Security Policy sperrt Skripte, Formulare und fremde Server. `_pruefen.mjs` bricht ab, wenn doch etwas davon auftaucht.
- `_test/` prüft jede Seite in drei Breiten mit axe-core (WCAG 2.2 A, AA und AAA), dazu Tastatur, Textabstände und ob alles lädt: `cd _test && npm ci --ignore-scripts && npm test`. Der Test läuft bei jedem Pull Request und kommt nicht mit auf die Seite.
- Actions sind auf feste Commits gesetzt, Dependabot schlägt neue Fassungen vor.
- Eine Regel schützt `main`: Änderungen gehen nur über einen Pull Request, bei dem `pruefen` grün ist.
- Sicherheitslücke gefunden? Siehe [SECURITY.md](SECURITY.md).

## Schriften

Alegreya Sans und „Tuschkopf Titel“, beide unter der SIL Open Font License 1.1, die Lizenztexte liegen in `schrift/`. „Tuschkopf Titel“ ist eine verkleinerte Fassung der Schrift von Alejandro Inler. Sie heißt anders, weil die Lizenz den ursprünglichen Namen für geänderte Fassungen nicht erlaubt.

[Impressum](https://tuschkopf.lunnoki.de/impressum.html) · [Datenschutz](https://tuschkopf.lunnoki.de/datenschutz.html)
