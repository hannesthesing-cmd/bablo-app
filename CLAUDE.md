# CLAUDE.md – bablo-app

## Zweck
bablo-app ist eine App zum Italienischlernen für Deutschsprachige. Sie soll Aufbau und Verständnis der Sprache vermitteln, nicht nur Wörter, sodass man sie am Ende versteht, spricht und schreibt. Zuerst als Web-App (PWA), später auf dem Handy.

## Aufbau
- `CLAUDE.md` – diese Regeln für Claude.
- `STEUERUNG.md` – Leitsatz, Ziel, Stand, nächster Schritt, letzte Übergabe.
- `plaene/ideen.md` – Ideen mit Datum und Bewertung (passt / passt nicht / später).
- `plaene/entscheidungen.md` – Entscheidungen mit Datum und Begründung, neueste oben.
- `plaene/archiv-steuerung.md` – Erledigtes aus STEUERUNG.md, wörtlich verschoben.
- `pruefen/` – Tests.
- `test/` – nur selbst erfundene Testdaten, keine echten Daten.
- `.claude/skills/uebergabe/` – Skill zum sauberen Sitzungsabschluss.
- `.claude/skills/stuhlkreis/` – Skill für die Bewertung aus mehreren Rollen.

## Start
[unklar] Es gibt noch keinen Code, also noch keinen Start. Wird ergänzt, sobald es etwas Lauffähiges gibt.

## Grenzen
- Das Repo ist öffentlich: keine privaten Daten, keine Zugangsdaten, keine echten Personen- oder Firmendaten, auch nicht kurz oder zum späteren Löschen (der Verlauf bleibt sichtbar).
- Testdaten sind immer selbst erfunden.
- Keine Bewertung des Sprechens durch die App (Nachsprechen ist frei).
- Nur Italienisch, bis es trägt. Keine Inhalte erfinden, deren Richtigkeit nicht belegt ist.

## Steuerung
Lies zu Beginn jeder Sitzung STEUERUNG.md und nenne mir Leitsatz und nächsten Schritt. Prüfe vor jeder Aufgabe, ob sie zum Leitsatz passt. Ideen, die ich zwischendurch nenne, sind keine Aufträge: in plaene/ideen.md festhalten, ehrlich bewerten, nicht sofort bauen. Entscheidungen stehen in plaene/entscheidungen.md, vor jeder Planung lesen.

## Planmodus
Eine neue Funktion, die mehr als eine Datei betrifft, beginnt im Planmodus: lesen, fragen, Plan mit höchstens fünf Schritten, nichts ändern bis zu meinem Okay.

## Übergabe
Bei „Übergabe“ nutzt du den Skill uebergabe. Schlag sie von dir aus vor, wenn eine Änderung fertig und gepusht ist oder der Verlauf lang wird.

## Artefakt
Die App liegt als normale Dateien im Repo. Sobald es etwas Sichtbares gibt, gibt es einen Artefakt (Vorschau der App), der aus genau diesen Dateien veröffentlicht wird. Nach jeder Änderung an der App veröffentliche ich ihn neu und gebe dir den Link. Bei jeder Übergabe veröffentliche ich ihn ebenfalls neu. Der Artefakt bleibt privat, die Sichtbarkeit ändere ich nicht. Link: [unklar] wird nach der ersten Veröffentlichung eingetragen.

## Arbeitsregeln
Ich bin Anfänger, erklär nach jeder Aufgabe in einfachen Worten, was du geändert hast und warum. Lies vor jeder Änderung die betroffenen Dateien. Keine Sicherungskopien, Git speichert alles. Zugangsdaten nie in den Code. Gibt es Tests, laufen sie vor jedem Commit; schlägt einer fehl, wird nicht committet. Jede Aufgabe ist ein Commit mit deutscher Nachricht.
