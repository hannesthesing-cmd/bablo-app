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
    if (a.typ === 'auswahl') assert.ok(a.optionen && a.optionen[a.richtig] !== undefined, wo);
    else assert.ok(Array.isArray(a.erlaubt) && a.erlaubt.length > 0, wo);
    if (a.typ === 'luecke') assert.ok(a.satz.includes('___'), wo);
    if (a.typ === 'ordnen') {
      const sortiert = (x) => x.join(' ').split(' ').sort().join(' ');
      for (const l of a.erlaubt) assert.strictEqual(sortiert(a.woerter), sortiert([l]), wo + ' Bausteine passen nicht zur Lösung');
    }
  }
});
