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
    });
  }

  const api = { normalisiere, ohneAkzente, pruefeAntwort, effektiverStatus, istSichtbar, filtereEinheit };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else wurzel.Logik = api;
})(typeof window !== 'undefined' ? window : this);
