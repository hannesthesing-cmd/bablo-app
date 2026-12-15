const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const L = require('../logik.js');

const einheit = JSON.parse(fs.readFileSync(path.join(__dirname, '../test/einheit-test.json'), 'utf8'));
const echt = JSON.parse(fs.readFileSync(path.join(__dirname, '../inhalt/einheit-01.json'), 'utf8'));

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

test('echte Einheit 1 ist ungeprüft und deshalb nicht veröffentlichbar', () => {
  const f = L.filtereEinheit(echt, 'veroeffentlicht');
  assert.strictEqual(f.dialoge.length + f.erklaerungen.length + f.aufgaben.length, 0);
});

test('Erklärungen haben höchstens drei Sätze', () => {
  for (const e of echt.erklaerungen) {
    const saetze = e.kurz.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim()).length;
    assert.ok(saetze <= 3, e.id + ' hat ' + saetze + ' Sätze');
  }
});

test('Aufgaben haben alle nötigen Felder', () => {
  for (const a of echt.aufgaben) {
    if (a.typ === 'auswahl') assert.ok(a.optionen && a.optionen[a.richtig] !== undefined, a.id);
    else assert.ok(Array.isArray(a.erlaubt) && a.erlaubt.length > 0, a.id);
  }
});
