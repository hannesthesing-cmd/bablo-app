// Prüflogik der bablo-app. Läuft im Browser und in Node (für Tests).
(function (wurzel) {
  'use strict';

  // Kleinschreiben, Satzzeichen und doppelte Leerzeichen entfernen. Akzente bleiben.
  function normalisiere(text) {
    return String(text)
      .toLowerCase()
      .replace(/[.,!?;:"„“”'’«»()\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function ohneAkzente(text) {
    return text.normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // Vergleicht eine Eingabe mit den erlaubten Antworten.
  // Ergebnis: { ergebnis: 'richtig' | 'akzent' | 'falsch', hinweis: string }
  function pruefeAntwort(eingabe, erlaubt) {
    const e = normalisiere(eingabe);
    if (e === '') return { ergebnis: 'falsch', hinweis: 'Bitte schreibe eine Antwort.' };
    const liste = erlaubt.map(normalisiere);
    if (liste.includes(e)) return { ergebnis: 'richtig', hinweis: '' };
    const eOhne = ohneAkzente(e);
    if (liste.some((l) => ohneAkzente(l) === eOhne)) {
      return { ergebnis: 'akzent', hinweis: 'Fast richtig: achte auf die Akzente (z. B. è, à).' };
    }
    return { ergebnis: 'falsch', hinweis: unterschied(e, liste) };
  }

  // Zeigt, welche Wörter der nächstliegenden erlaubten Antwort fehlen oder abweichen.
  function unterschied(e, liste) {
    const eingabeWoerter = e.split(' ');
    let beste = null;
    let besteZahl = Infinity;
    for (const l of liste) {
      const zielWoerter = l.split(' ');
      const falsch = zielWoerter.filter((w) => !eingabeWoerter.includes(w)).length +
        eingabeWoerter.filter((w) => !zielWoerter.includes(w)).length;
      if (falsch < besteZahl) { besteZahl = falsch; beste = zielWoerter; }
    }
    if (!beste) return 'Das stimmt noch nicht.';
    const fehlend = beste.filter((w) => !eingabeWoerter.includes(w));
    const zuviel = eingabeWoerter.filter((w) => !beste.includes(w));
    const teile = [];
    if (fehlend.length) teile.push('Es fehlt oder weicht ab: ' + fehlend.join(', '));
    if (zuviel.length) teile.push('Nicht passend: ' + zuviel.join(', '));
    if (!fehlend.length && !zuviel.length) teile.push('Die Wortstellung stimmt noch nicht.');
    return teile.join('. ') + '.';
  }

  // Prüfvermerk eines Elements: eigener Status oder der der Einheit.
  function effektiverStatus(element, einheit) {
    return (element && element.status) || einheit.status || { pruefung: 'ungeprueft' };
  }

  function istSichtbar(element, einheit, modus) {
    if (modus === 'entwurf') return true;
    return effektiverStatus(element, einheit).pruefung === 'geprueft';
  }

  // Liefert eine Kopie der Einheit mit nur den sichtbaren Elementen.
  function filtereEinheit(einheit, modus) {
    const sicht = (liste) => (liste || []).filter((el) => istSichtbar(el, einheit, modus));
    return Object.assign({}, einheit, {
      dialoge: sicht(einheit.dialoge),
      erklaerungen: sicht(einheit.erklaerungen),
      aufgaben: sicht(einheit.aufgaben),
      vokabeln: sicht(einheit.vokabeln),
    });
  }


  // ---- Vokabeln ----
  const TAG = 24 * 60 * 60 * 1000;

  // Entfernt einen führenden Artikel, damit "il caffè" und "caffè" beide gelten.
  function ohneArtikel(text, sprache) {
    const t = normalisiere(text);
    const muster = sprache === 'it' ? /^(il|lo|la|l|i|gli|le|un|uno|una) / : /^(der|die|das|ein|eine) /;
    return t.replace(muster, '');
  }

  // Erlaubte Antworten für eine Vokabel. richtung: 'it-de' (Italienisch gezeigt) oder 'de-it'.
  function erlaubteAntworten(karte, richtung) {
    if (richtung === 'it-de') {
      const basis = [karte.de].concat(karte.alt_de || []);
      return basis.concat(basis.map((d) => ohneArtikel(d, 'de')));
    }
    return [karte.it, ohneArtikel(karte.it, 'it')];
  }

  function pruefeVokabel(eingabe, karte, richtung) {
    return pruefeAntwort(eingabe, erlaubteAntworten(karte, richtung));
  }

  // ---- Wiederholung nach Abstand (Leitner: Box 1 bis 5) ----
  const ABSTAENDE_TAGE = [1, 2, 4, 8, 16];

  function bewerte(zustand, richtig, jetztMs) {
    const alteBox = zustand && zustand.box ? zustand.box : 1;
    const box = richtig ? Math.min(5, alteBox + 1) : 1;
    return { box, faellig: jetztMs + ABSTAENDE_TAGE[box - 1] * TAG };
  }

  // Wählt Karten für eine Wiederholung: zuerst die überfälligen (älteste zuerst), dann neue.
  // alleIds: alle möglichen Karten, zustaende: { id: { box, faellig } }
  function waehleWiederholung(alleIds, zustaende, jetztMs, maximal) {
    const faellig = [];
    const neu = [];
    for (const id of alleIds) {
      const z = zustaende && zustaende[id];
      if (!z) neu.push(id);
      else if (z.faellig <= jetztMs) faellig.push({ id, faellig: z.faellig });
    }
    faellig.sort((a, b) => a.faellig - b.faellig);
    return faellig.map((f) => f.id).concat(neu).slice(0, maximal);
  }

  function vokabelId(einheit, karte) { return 'v:' + einheit.id + ':' + karte.it; }
  function aufgabeId(einheit, aufgabe) { return 'a:' + einheit.id + ':' + aufgabe.id; }

  // Gespräch und Auswahl haben feste Antworten; für die Wiederholung zählt, ob der Index stimmt.
  function pruefeAuswahl(index, aufgabe) {
    return index === aufgabe.richtig;
  }

  const api = { normalisiere, ohneAkzente, pruefeAntwort, effektiverStatus, istSichtbar, filtereEinheit,
    ohneArtikel, erlaubteAntworten, pruefeVokabel, ABSTAENDE_TAGE, TAG, bewerte, waehleWiederholung, vokabelId, aufgabeId, pruefeAuswahl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else wurzel.Logik = api;
})(typeof window !== 'undefined' ? window : this);
