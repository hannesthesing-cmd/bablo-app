---
name: uebergabe
description: Schließt die Sitzung sauber ab. Schreibt den Stand in STEUERUNG.md (legt sie an, falls sie fehlt), committet und pusht alles auf main und gibt den Startprompt für die nächste Sitzung aus. Auslösen bei „Übergabe“, „Übergabe machen“, „Sitzung abschließen“, „Stand wegschreiben“, „neuer Chat“, auch verstümmelt diktiert wie „Über gabe“ oder „Übergang“.
---
# Übergabe
## 1. Steuerdatei
- Fehlt STEUERUNG.md, lege sie mit den Abschnitten Leitsatz, Ziel, Nicht-Ziele, Stand, Nächster Schritt, Ideen, Letzte Übergabe, Verlauf an. Unklares als [unklar].
- Gibt es sie, aktualisiere:
  - Stand: zwei bis drei Sätze, heutiges Datum.
  - Nächster Schritt: genau eine Aufgabe.
  - Neue Ideen mit Datum und Bewertung nach plaene/ideen.md, neue Entscheidungen nach plaene/entscheidungen.md (neueste oben).
  - Letzte Übergabe: komplett überschreiben mit Datum, Erledigt (Stichpunkte mit Commit-Kürzel), Entscheidungen, Offen, Nächster Schritt.
  - Verlauf: oben eine Zeile „<Datum> – <was erledigt wurde>“. Höchstens 5 Zeilen, ältere wörtlich nach plaene/archiv-steuerung.md verschieben, nicht zusammenfassen.
- Nur schreiben, was in der Sitzung wirklich passiert ist. Nichts erfinden.
- Leitsatz und Nicht-Ziele nie ohne mein ausdrückliches Okay ändern.
## 2. Sichern
- Gibt es Tests, laufen sie vorher. Schlägt einer fehl: nicht nach main, unter „Offen“ festhalten und mir sagen.
- Alles mit deutscher Commit-Nachricht committen und auf main pushen. Bei eigenem Zweig nach main zusammenführen und pushen. Klappt das nicht, erklär mir Schritt für Schritt den Pull Request.
- Mit git status prüfen, dass nichts offen ist.
## 3. Artefakt
- Gibt es eine sichtbare App, veröffentliche den Artefakt neu aus den Repo-Dateien (Stand nach dem Push) und nenne den Link. Gibt es noch keine, sage das in einem Satz.
## 4. Ausgabe
- Zusätzlich den Artefakt-Link, falls vorhanden.
- Drei Zeilen: was gesichert wurde, Commit-Kürzel, nächster Schritt.
- Dann den Startprompt für die nächste Sitzung als Codeblock:
  Neue Sitzung im Repository <Name>. Lies CLAUDE.md und STEUERUNG.md. Letzte Übergabe vom <Datum>: <ein Satz, was erledigt ist>. Nächster Schritt: <Aufgabe>. Nenn mir Leitsatz und nächsten Schritt und warte auf mein Okay.
