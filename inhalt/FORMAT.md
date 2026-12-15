# Format der Lerneinheiten

Jede Einheit ist eine JSON-Datei `inhalt/einheit-NN.json`. Inhalt und Code sind getrennt: neue Einheiten brauchen keinen neuen Code.

## Aufbau einer Einheit
- `id`, `titel`, `niveau` (z. B. "A1")
- `status`: Prüfvermerk der ganzen Einheit
- `dialoge`: Liste von Dialogen, jeder mit `zeilen` (`sprecher`, `it`, `de`)
- `erklaerungen`: Liste mit `kurz` (höchstens 3 Sätze) und optional `mehr` (nur auf Knopfdruck)
- `aufgaben`: Liste von Aufgaben (siehe unten)

## Prüfvermerk (`status`)
`{ "pruefung": "ungeprueft" | "geprueft", "datum": "TT.MM.JJJJ" | null, "pruefer": "Name oder Quelle" | null }`
Jedes Element (Dialog, Erklärung, Aufgabe) darf einen eigenen `status` haben. Fehlt er, gilt der Status der Einheit.
Regel: **nur Inhalte mit `geprueft` kommen in die veröffentlichte App.** Ungeprüftes ist nur im Entwurfsmodus sichtbar, mit Warnhinweis. Nichts darf ohne echte Prüfung auf `geprueft` gesetzt werden.

## Aufgabentypen
- `auswahl`: `frage`, `optionen` (Liste), `richtig` (Index)
- `luecke`: `satz` mit `___` als Lücke, `erlaubt` (Liste richtiger Wörter)
- `ordnen`: `de` (deutscher Satz), `woerter` (durcheinander), `erlaubt` (Liste richtiger Sätze)
- `freitext`: `frage`, `erlaubt` (Liste richtiger Sätze), `muster` (Musterlösung)

## Prüfung von Freitext, Lücke, Ordnen
Verglichen wird mit `erlaubt`. Groß-/Kleinschreibung, Satzzeichen und doppelte Leerzeichen zählen nicht. Fehlende Akzente (è statt e) werden als Hinweis gemeldet, nicht als komplett falsch. Frei erfundene Sätze kann die App nicht bewerten.
