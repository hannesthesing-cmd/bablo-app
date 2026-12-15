# Stuhlkreis: Lernmethode Italienisch A1 (15.12.2026)

Frage (offen): Wie soll die App Italienisch so vermitteln, dass man die Sprache versteht und nicht nur Wörter lernt?
Rollen: Aus Sicht von Elon Musk · Kind · Nörgler · Nutzer (Anfänger) · Claude · Italienischlehrer für Deutschsprachige · Aus Sicht von Richard Feynman · Softwareentwickler.
Angesehen: CLAUDE.md, STEUERUNG.md, plaene/entscheidungen.md, plaene/ideen.md. Nicht angesehen: Code und App (es gibt noch keine). Die Richtigkeit einzelner Italienisch-Inhalte wurde nicht geprüft.

## Runde 1
- **Musk:** Nur das streichen, was nicht zum Verstehen beiträgt. A1 in 8 kleinen Einheiten statt 30. Jede Einheit hat genau einen Zweck.
- **Kind:** „Warum heißt es mal *il* und mal *lo*?“ Wenn die App das nicht in zwei Sätzen erklären kann, ist es zu früh dran.
- **Nörgler:** „Nicht wie Duolingo“ (STEUERUNG.md, Nicht-Ziele) kippt leicht ins Gegenteil: eine Grammatikvorlesung, die nach drei Tagen niemand mehr öffnet.
- **Nutzer (Anfänger):** Ich will erst hören, wie es klingt, und dann verstehen, warum. Auswendiglernen von Regeln ohne Beispiel hilft mir nicht.
- **Claude:** Verständnis entsteht aus vielen Beispielen mit einer kurzen Regel danach, nicht aus langen Erklärungen davor.
- **Italienischlehrer:** Typische Stolpersteine für Deutschsprachige: Artikel und Geschlecht, Verbformen (-are/-ere/-ire), doppelte Konsonanten, c/g vor e/i, *gli* und *gn*. Zuerst *essere* und *avere*.
- **Feynman:** Verständnis prüft man nicht mit Wiedererkennen, sondern damit, dass jemand einen **neuen** Satz bildet, den er nie gesehen hat.
- **Softwareentwickler:** Inhalte als Daten (z. B. eine JSON-Datei), getrennt vom Code. Vorlesen über die Sprachausgabe des Geräts; die Qualität der italienischen Stimme ist je Handy verschieden.

## Runde 2: Widerspruch
- Nörgler gegen Claude: „Kurze Regel nach dem Beispiel“ ist gut, aber wer sorgt dafür, dass es nicht doch zu viel Text wird? → **Kompromiss:** Erklärung höchstens 3 Sätze, mehr nur auf Knopfdruck („Mehr dazu“).
- Feynman gegen Softwareentwickler: Neue Sätze prüfen ist mit Freitext schwer automatisch zu bewerten. Softwareentwickler: Geschlossene Aufgaben sind prüfbar (Lücke, Wörter in Reihenfolge bringen, Auswahl). → **Kompromiss:** Neue Sätze zuerst aus Bausteinen zusammensetzen lassen, kein Freitext in der ersten Version.
- Musk gegen Italienischlehrer: 8 Einheiten reichen nicht für alle Stolpersteine. Offen, siehe Fragen.

## Rangliste (nach Nutzen für Leitsatz und Ziel)
1. **Drei Schritte an Mini-Dialogen: hören → Aufbau verstehen → selbst bilden.** Dafür: Nutzer, Claude, Lehrer, Feynman. Dagegen: Musk (mehr Aufwand). Aufwand mittel. Dateien: Inhaltsdaten, ein Lernbildschirm. Bewertung: **passt**, das ist der Kern des Leitsatzes.
2. **Lehrplan nach Nutzen in kleinen Bausteinen (ca. 8 Einheiten für A1), jede mit Verstehens-Check statt Auswendigtest.** Dafür: Musk, Lehrer, Feynman. Dagegen: niemand. Aufwand mittel bis groß, der Aufwand liegt in den Inhalten. Bewertung: **passt**.
3. **Prüfen über geschlossene Aufgaben, neue Sätze aus Bausteinen bilden (kein Freitext am Anfang).** Dafür: Softwareentwickler, Feynman. Aufwand klein bis mittel. Bewertung: **passt**.
4. **Aussprache früh und kurz erklären, Sätze vorlesen lassen.** Dafür: Lehrer, Nutzer. Aufwand klein. Bewertung: **passt**, entspricht dem Ziel „Vorlesen, freies Nachsprechen“.
5. **Wiederholung mit Abstand für Muster, nicht für Einzelwörter.** Dafür: Claude, Lehrer. Aufwand mittel. Bewertung: **später**, erst wenn Schritt 1 bis 3 stehen.

**Nicht zum Leitsatz (nur notiert):** Punkte, Serien und Belohnungen (Kind wollte sie, widerspricht den Nicht-Zielen). KI-Gesprächspartner (Softwareentwickler fand es reizvoll, aber Kosten und Datenschutz, und es ist nicht nötig für A1).

**Claudes Widerspruch:** Die Mehrheit denkt bei „tieferem Verständnis“ vermutlich an mehr Erklärung. Das ist falsch. Verständnis kommt aus vielen Mustern in Gebrauch plus einer knappen Regel. Wenn die App zu viel erklärt, wird sie zu dem, was du nicht willst, nur in grau. Das größte Risiko ist aber nicht die Methode, sondern die **Richtigkeit der Inhalte**: Ohne geprüftes Italienisch ist jede Methode wertlos.

## Offene Fragen
1. **Wer prüft das Italienisch?** Vorschlag: Inhalte nur aus geprüften Quellen mit passender Lizenz übernehmen oder von jemandem gegenlesen lassen, der Italienisch kann. Nichts von mir ungeprüft als richtig übernehmen.
2. **Wie viele Einheiten für A1?** Vorschlag: 8 für die erste Version.
3. **Kein Freitext in der ersten Version?** Vorschlag: ja.
