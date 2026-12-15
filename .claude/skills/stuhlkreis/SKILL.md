---
name: stuhlkreis
description: Beleuchtet ein Projekt oder eine Entscheidung aus mehreren Rollen (Stuhlkreis, Council) und macht daraus eine ehrliche Rangliste nach Nutzen für den Leitsatz. Schlägt Rollen vor, sieht das Projekt wirklich an (CLAUDE.md, STEUERUNG.md, Code, App im Test-Browser), lässt Rollen sprechen und widersprechen, trennt „Nicht zum Leitsatz“ ab, legt das Ergebnis in plaene/ideen.md ab. Nur Vorschläge, nichts bauen. Auslösen bei „Stuhlkreis“, „Council“, „lass verschiedene Rollen draufschauen“, „aus mehreren Sichten bewerten“, „was würden X und Y dazu sagen“, auch diktiert wie „Stuhl Kreis“, „Schulkreis“, „Kaunsel“ oder „Counsel“, und wenn ich zwischen mehreren Wegen schwanke und eine ehrliche Abwägung will.
---
# Stuhlkreis
Ziel: Projekt oder Entscheidung aus mehreren Rollen ansehen und eine ehrliche Rangliste machen. Vorschläge, die nicht zum Leitsatz passen, landen sichtbar getrennt, auch wenn eine Rolle sie liebt. Der Nutzen liegt im Widerspruch: Ein Kreis, in dem alle zustimmen, war umsonst.

## 0. Rahmen klären
- Frage bestimmen: offen („Was als Nächstes?“) oder Entscheidung („A, B oder C?“). Unklar → einmal nachfragen.
- CLAUDE.md lesen, ihre Regeln gelten vor diesem Skill. Leitsatz und Ziel stehen in STEUERUNG.md. Fehlt der Leitsatz, keinen erfinden, sondern mich mit einem Vorschlag fragen, sodass ein Ja reicht.

## 1. Rollen vorschlagen, ich wähle
Liste vorschlagen und auf meine Wahl warten. Je Rolle in Klammern, wofür sie steht.
Standard: Aus Sicht von Elon Musk (Teile streichen, Tempo) · Kind (versteht nur Einfaches, fragt „warum nicht einfach …?“) · Nörgler (sucht die Schwachstelle, erinnert an gebrochene Abmachungen) · Ich, der Nutzer (aus CLAUDE.md abgeleitet) · Claude (eigene Meinung, widerspricht der Mehrheit, wenn sie irrt).
Dazu 2–3 Fachrollen passend zur Frage, z. B. erfahrener Praktiker aus dem Fach, Projektleiter, Softwareentwickler, Ergonomie, Datenschutzprüfer, 70-Jährige ohne PC-Erfahrung, oder Denkweisen wie Steve Jobs (Weglassen), Richard Feynman (erst messen, dann glauben).
Echte Personen nur als „Aus Sicht von …“ mit Grundsatz, keine erfundenen Zitate, kein „Ich bin …“.

## 2. Projekt wirklich ansehen
- STEUERUNG.md, plaene/entscheidungen.md und plaene/ideen.md lesen (Vorhandenes mit Datum nennen statt neu erfinden).
- Betroffenen Code ansehen, nicht das ganze Repo.
- Bei einer Web-App, die laut CLAUDE.md startbar ist: im Test-Browser durchtippen (Playwright, Handyprofil, Touch), Bildschirmfotos, Tipps und Hänger zählen. Keine echten Anmeldungen, nur erfundene Testdaten.
- In einem Satz sagen, was angesehen wurde und was nicht.

## 3. Runde 1
Je Rolle 2–3 Sätze in ihrer Sprache, mit einer konkreten Stelle (Datei, Knopf, Text, Datum), höchstens ein Vorschlag.

## 4. Runde 2: Widerspruch
3–6 Zeilen, Rollen antworten aufeinander. Einigung → Kompromiss. Offener Streit → offene Frage.
Runde 3 („frei gedacht“) nur auf meinen Wunsch: Frage neu stellen ohne bisherige Vorschläge, neue Ideen N1, N2 … mit Plus/Minus und eigener Rangliste.

## 5. Rangliste
Sortiert nach Nutzen für Leitsatz und Ziel, nicht nach Stimmenzahl. Je Vorschlag: ein Satz, Rollen dafür/dagegen, Aufwand (klein/mittel/groß) und Dateien, Bewertung passt / passt nicht / später mit Grund.
Getrennt: „Nicht zum Leitsatz (nur notiert)“ mit der Rolle, die es wollte.
Bei Entscheidungen vorher eine Tabelle mit ++ / + / o / – / –– je Kriterium aus Leitsatz und Zielen.
Dazu Claudes Widerspruch: wo die Mehrheit oder meine Lieblingsidee falsch liegt und was stattdessen, ehrlich, auch wenn unbequem.
Am Ende höchstens drei offene Fragen, jede mit Vorschlag.

## 6. Ablegen, nichts bauen
- Kurzer Kreis: Eintrag mit Datum in plaene/ideen.md („TT.MM.JJJJ – Stuhlkreis <Thema> (Rollen …; angesehen: …). Kern: … Rang: 1. … Nicht zum Leitsatz: …“).
- Langer Kreis (über ~15 Zeilen): eigene Datei plaene/stuhlkreis-<thema>.md, in ideen.md nur Verweis.
- Fehlt plaene/, fragen; Vorschlag: plaene/ideen.md anlegen.
- Commit und Push nach CLAUDE.md, deutsche Nachricht. Nur eine Datei in plaene/ geändert → sagen, dass keine Tests nötig waren.
- Kein Code, kein Auftrag, keine neue Sitzung. „Mach Punkt 1“ danach ist ein neuer Auftrag.

## Antwort im Chat
Kurz, auf Deutsch: 1. Kern in einem Satz, 2. die ersten drei der Rangliste, 3. „Nicht zum Leitsatz“ in einer Zeile, 4. Claudes Widerspruch, 5. offene Fragen, 6. wo die Datei liegt. Am Ende nur der nächste Schritt.

## Grenzen
Keine Rolle als echte Person ausgeben, keine erfundenen Zitate. Nur Vorschläge, nichts hochladen, keine Einstellungen ändern. Keine echten Kunden- oder Firmendaten in die Ablage. Keine echten Anmeldungen auf externen Seiten.
