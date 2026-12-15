const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../logik.js');

const einheit = JSON.parse(fs.readFileSync(path.join(__dirname, '../test/einheit-test.json'), 'utf8'));
const dateien = fs.readdirSync(path.join(__dirname, '../inhalt')).filter((f) => /^einheit-\d+\.json$/.test(f));
const alle = dateien.map((f) => JSON.parse(fs.readFileSync(path.join(__dirname, '../inhalt', f), 'utf8')));
const echt = alle[0];

test('normalisiere ignoriert Groß/Klein, Satzzeichen und Leerzeichen', () => {
  assert.strictEqual(L.normalisiere('  Mi   CHIAMO, Anna! '), 'mi chiamo anna');
});

test('richtige Antwort wird erkannt, auch mit Satzzeichen und Großschreibung', () => {
  assert.strictEqual(L.pruefeAntwort('mi chiamo anna.', ['Mi chiamo Anna']).ergebnis, 'richtig');
  assert.strictEqual(L.pruefeAntwort('Io mi chiamo Anna', ['Mi chiamo Anna', 'Io mi chiamo Anna']).ergebnis, 'richtig');
});

test('fehlender Akzent gibt Hinweis statt falsch', () => {
  const r = L.pruefeAntwort('Lei e di Roma', ['Lei è di Roma']);
  assert.strictEqual(r.ergebnis, 'akzent');
});

test('falsche Antwort nennt abweichende Wörter', () => {
  const r = L.pruefeAntwort('Mi chiamo Luca', ['Mi chiamo Anna']);
  assert.strictEqual(r.ergebnis, 'falsch');
  assert.match(r.hinweis, /anna/);
});

test('leere Eingabe ist falsch', () => {
  assert.strictEqual(L.pruefeAntwort('   ', ['Mi chiamo Anna']).ergebnis, 'falsch');
});

test('falsche Wortstellung wird gemeldet', () => {
  const r = L.pruefeAntwort('Anna chiamo mi', ['Mi chiamo Anna']);
  assert.strictEqual(r.ergebnis, 'falsch');
  assert.match(r.hinweis, /Wortstellung/);
});

test('veröffentlichter Modus zeigt nur geprüfte Inhalte', () => {
  const f = L.filtereEinheit(einheit, 'veroeffentlicht');
  assert.deepStrictEqual(f.dialoge.map((d) => d.id), ['t-d2']);
  assert.deepStrictEqual(f.aufgaben.map((a) => a.id), ['t-a2']);
  assert.strictEqual(f.erklaerungen.length, 0);
});

test('Entwurfsmodus zeigt alles', () => {
  const f = L.filtereEinheit(einheit, 'entwurf');
  assert.strictEqual(f.dialoge.length, 2);
  assert.strictEqual(f.aufgaben.length, 2);
});

test('ungeprüfte Einheiten sind nicht veröffentlichbar', () => {
  for (const e of alle) {
    if (e.status.pruefung === 'geprueft') continue;
    const f = L.filtereEinheit(e, 'veroeffentlicht');
    assert.strictEqual(f.dialoge.length + f.erklaerungen.length + f.aufgaben.length, 0, e.id);
  }
});

test('alle Einheiten sind in config.js eingetragen', () => {
  const cfg = fs.readFileSync(path.join(__dirname, '../config.js'), 'utf8');
  for (const f of dateien) assert.ok(cfg.includes('inhalt/' + f), f);
});

test('Erklärungen haben höchstens drei Sätze', () => {
  for (const u of alle) for (const e of u.erklaerungen) {
    const saetze = e.kurz.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim()).length;
    assert.ok(saetze <= 3, u.id + '/' + e.id + ' hat ' + saetze + ' Sätze');
  }
});

test('Aufgaben haben alle nötigen Felder', () => {
  for (const u of alle) for (const a of u.aufgaben) {
    const wo = u.id + '/' + a.id;
    assert.ok(['auswahl', 'luecke', 'ordnen', 'freitext', 'fehlerjagd', 'gespraech'].includes(a.typ), wo + ' unbekannter Typ');
    if (a.typ === 'auswahl' || a.typ === 'gespraech') assert.ok(a.optionen && a.optionen[a.richtig] !== undefined, wo);
    else assert.ok(Array.isArray(a.erlaubt) && a.erlaubt.length > 0, wo);
    if (a.typ === 'fehlerjagd') assert.ok(a.satz && a.erklaerung, wo);
    if (a.typ === 'gespraech') assert.ok(Array.isArray(a.kontext) && a.kontext.length > 0 && a.erklaerung, wo);
    if (a.typ === 'luecke') assert.ok(a.satz.includes('___'), wo);
    if (a.typ === 'ordnen') {
      const sortiert = (x) => x.join(' ').split(' ').sort().join(' ');
      for (const l of a.erlaubt) assert.strictEqual(sortiert(a.woerter), sortiert([l]), wo + ' Bausteine passen nicht zur Lösung');
    }
  }
});

// ---- Vokabeln und Wiederholung ----
test('Vokabel Italienisch nach Deutsch: mit und ohne Artikel richtig', () => {
  const k = { it: 'il caffè', de: 'der Kaffee' };
  assert.strictEqual(L.pruefeVokabel('der Kaffee', k, 'it-de').ergebnis, 'richtig');
  assert.strictEqual(L.pruefeVokabel('Kaffee', k, 'it-de').ergebnis, 'richtig');
  assert.strictEqual(L.pruefeVokabel('Tee', k, 'it-de').ergebnis, 'falsch');
});

test('Vokabel Deutsch nach Italienisch: Artikel optional, Akzent wird gemeldet', () => {
  const k = { it: 'il caffè', de: 'der Kaffee' };
  assert.strictEqual(L.pruefeVokabel('il caffè', k, 'de-it').ergebnis, 'richtig');
  assert.strictEqual(L.pruefeVokabel('caffè', k, 'de-it').ergebnis, 'richtig');
  assert.strictEqual(L.pruefeVokabel('caffe', k, 'de-it').ergebnis, 'akzent');
});

test('alternative deutsche Bedeutungen gelten', () => {
  const k = { it: 'prego', de: 'bitte', alt_de: ['gern geschehen'] };
  assert.strictEqual(L.pruefeVokabel('Gern geschehen', k, 'it-de').ergebnis, 'richtig');
});

test('richtig steigt eine Box, falsch geht zurück auf Box 1', () => {
  const jetzt = 1000000;
  const a = L.bewerte(undefined, true, jetzt);
  assert.strictEqual(a.box, 2);
  assert.strictEqual(a.faellig, jetzt + 2 * L.TAG);
  assert.strictEqual(L.bewerte({ box: 5, faellig: 0 }, true, jetzt).box, 5);
  assert.strictEqual(L.bewerte({ box: 4, faellig: 0 }, false, jetzt).box, 1);
});

test('Wiederholung: überfällige zuerst (älteste vorn), dann neue, nichts Nichtfälliges', () => {
  const jetzt = 10 * L.TAG;
  const z = { a: { box: 2, faellig: 5 * L.TAG }, b: { box: 3, faellig: 2 * L.TAG }, c: { box: 4, faellig: 20 * L.TAG } };
  assert.deepStrictEqual(L.waehleWiederholung(['a', 'b', 'c', 'd'], z, jetzt, 10), ['b', 'a', 'd']);
  assert.deepStrictEqual(L.waehleWiederholung(['a', 'b', 'c', 'd'], z, jetzt, 2), ['b', 'a']);
  assert.deepStrictEqual(L.waehleWiederholung(['a'], {}, jetzt, 5), ['a']);
});

test('IDs sind eindeutig je Einheit', () => {
  assert.notStrictEqual(L.vokabelId({ id: 'e1' }, { it: 'ciao' }), L.vokabelId({ id: 'e2' }, { it: 'ciao' }));
  assert.notStrictEqual(L.aufgabeId({ id: 'e1' }, { id: 'a1' }), L.aufgabeId({ id: 'e1' }, { id: 'a2' }));
});

test('Vokabeln: Pflichtfelder, Beispielsatz, keine Doppelten', () => {
  for (const u of alle) {
    assert.ok(Array.isArray(u.vokabeln) && u.vokabeln.length >= 12, u.id + ' braucht mindestens 12 Vokabeln');
    const gesehen = new Set();
    for (const k of u.vokabeln) {
      const wo = u.id + '/' + k.it;
      assert.ok(k.it && k.de && k.beispiel_it && k.beispiel_de, wo + ' unvollständig');
      assert.ok(!gesehen.has(k.it), wo + ' doppelt');
      gesehen.add(k.it);
    }
  }
});

test('Jede Einheit hat mindestens 2 Dialoge, 12 Aufgaben und alle Methoden', () => {
  for (const u of alle) {
    assert.ok(u.dialoge.length >= 2, u.id + ' Dialoge');
    assert.ok(u.aufgaben.length >= 12, u.id + ' Aufgaben');
    for (const typ of ['fehlerjagd', 'gespraech', 'freitext', 'luecke', 'ordnen', 'auswahl']) {
      assert.ok(u.aufgaben.some((a) => a.typ === typ), u.id + ' ohne ' + typ);
    }
  }
});

test('Aufgaben-IDs sind je Einheit eindeutig (wichtig für die Wiederholung)', () => {
  for (const u of alle) {
    const ids = u.aufgaben.map((a) => a.id);
    assert.strictEqual(new Set(ids).size, ids.length, u.id);
  }
});

test('Vokabeln folgen dem Prüfvermerk der Einheit', () => {
  const u = { id: 'x', status: { pruefung: 'ungeprueft' }, dialoge: [], erklaerungen: [], aufgaben: [], vokabeln: [{ it: 'a' }, { it: 'b', status: { pruefung: 'geprueft' } }] };
  assert.strictEqual(L.filtereEinheit(u, 'veroeffentlicht').vokabeln.length, 1);
  assert.strictEqual(L.filtereEinheit(u, 'entwurf').vokabeln.length, 2);
});
