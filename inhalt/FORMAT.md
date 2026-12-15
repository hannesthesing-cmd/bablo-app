# Format der Lerneinheiten

Jede Einheit ist eine JSON-Datei `inhalt/einheit-NN.json`. Inhalt und Code sind getrennt: neue Einheiten brauchen keinen neuen Code.

## Aufbau einer Einheit
- `id`, `titel`, `niveau` (z. B. "A1")
- `status`: Prüfvermerk der ganzen Einheit
- `dialoge`: Liste von Dialogen, jeder mit `zeilen` (`sprecher`, `it`, `de`)
- `erklaerungen`: Liste mit `kurz` (höchstens 3 Sätze) und optional `mehr` (nur auf Knopfdruck)
- `aufgaben`: Liste von Aufgaben (siehe unten)
- `vokabeln`: Liste von Vokabeln der Einheit (siehe unten)

## Prüfvermerk (`status`)
`{ "pruefung": "ungeprueft" | "geprueft", "datum": "TT.MM.JJJJ" | null, "pruefer": "Name oder Quelle" | null }`
Jedes Element (Dialog, Erklärung, Aufgabe) darf einen eigenen `status` haben. Fehlt er, gilt der Status der Einheit.
Regel: **nur Inhalte mit `geprueft` kommen in die veröffentlichte App.** Ungeprüftes ist nur im Entwurfsmodus sichtbar, mit Warnhinweis. Nichts darf ohne echte Prüfung auf `geprueft` gesetzt werden.

## Aufgabentypen
- `auswahl`: `frage`, `optionen` (Liste), `richtig` (Index)
- `luecke`: `satz` mit `___` als Lücke, `erlaubt` (Liste richtiger Wörter)
- `ordnen`: `de` (deutscher Satz), `woerter` (durcheinander), `erlaubt` (Liste richtiger Sätze)
- `freitext`: `frage`, `erlaubt` (Liste richtiger Sätze), `muster` (Musterlösung)

- `fehlerjagd`: `satz` (enthält einen typischen Fehler), `erlaubt` (Liste korrigierter Sätze), `erklaerung` (warum es falsch war, höchstens 2 Sätze)
- `gespraech`: `frage`, `kontext` (Liste von Zeilen mit `sprecher`, `it`; die fehlende Zeile steht als `luecke_sprecher`), `optionen` (mögliche Antworten), `richtig` (Index), `erklaerung`

## Vokabeln
Jede Vokabel: `it` (bei Nomen mit Artikel, z. B. "il caffè"), `de` (bei Nomen mit Artikel, z. B. "der Kaffee"), optional `alt_de` (weitere richtige deutsche Bedeutungen), **Pflicht:** `beispiel_it` und `beispiel_de`. Vokabeln gibt es nie ohne Beispielsatz, damit keine Wortlisten ohne Zusammenhang entstehen. Beim Abfragen zählt ein Artikel nicht als Fehler, wenn er fehlt.
Die `id` einer Vokabel ist `v:<Einheit>:<it>`, die einer Aufgabe in der Wiederholung `a:<Einheit>:<Aufgaben-id>`. Daran hängt der Lernstand in der Wiederholung: `it` und Aufgaben-`id` deshalb nach der Veröffentlichung nicht mehr ändern.

## Wiederholung nach Abstand
Fünf Boxen mit Abständen von 1, 2, 4, 8 und 16 Tagen. Richtig: eine Box höher. Falsch: zurück in Box 1. Der Stand liegt nur im eigenen Browser.

## Prüfung von Freitext, Lücke, Ordnen
Verglichen wird mit `erlaubt`. Groß-/Kleinschreibung, Satzzeichen und doppelte Leerzeichen zählen nicht. Fehlende Akzente (è statt e) werden als Hinweis gemeldet, nicht als komplett falsch. Frei erfundene Sätze kann die App nicht bewerten.
