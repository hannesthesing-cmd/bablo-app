(function () {
  'use strict';
  const L = window.Logik;
  const modus = window.BABLO_MODUS === 'entwurf' ? 'entwurf' : 'veroeffentlicht';
  const wurzel = document.getElementById('inhalt');
  const reiterBox = document.getElementById('reiter');
  const AKZENTE = ['à', 'è', 'é', 'ì', 'ò', 'ù'];
  const SCHL_FORT = 'bablo-fortschritt-v1';
  const SCHL_WDH = 'bablo-wiederholung-v1';
  const SITZUNG = 10; // Karten pro Wiederholung

  // ---------- Helfer ----------
  // Text wird nie als HTML eingesetzt.
  function h(tag, attribute, ...kinder) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attribute || {})) {
      if (k === 'klick') el.addEventListener('click', v);
      else if (k === 'klasse') el.className = v;
      else el.setAttribute(k, v);
    }
    for (const kind of kinder.flat()) {
      if (kind == null) continue;
      el.append(kind.nodeType ? kind : document.createTextNode(kind));
    }
    return el;
  }

  function vorlesen(text) {
    if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'it-IT';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
    return true;
  }

  function vorleseKnopf(text) {
    const knopf = h('button', { klasse: 'klein', type: 'button', 'aria-label': 'Vorlesen' }, '🔊');
    knopf.addEventListener('click', () => { if (!vorlesen(text)) knopf.textContent = 'Kein Ton'; });
    return knopf;
  }

  function mischen(liste) {
    const k = liste.slice();
    for (let i = k.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [k[i], k[j]] = [k[j], k[i]];
    }
    return k;
  }

  // ---------- Speicher (nur im eigenen Browser, ohne Konto) ----------
  function lies(schluessel) {
    try { return JSON.parse(localStorage.getItem(schluessel)) || {}; } catch (e) { return {}; }
  }
  function schreibe(schluessel, wert) {
    try { localStorage.setItem(schluessel, JSON.stringify(wert)); } catch (e) { /* ohne Speicher weiterlaufen */ }
  }
  function merke(id, richtig) {
    const z = lies(SCHL_WDH);
    z[id] = L.bewerte(z[id], richtig, Date.now());
    schreibe(SCHL_WDH, z);
  }
  function speichereFortschritt(id, ergebnis) {
    const f = lies(SCHL_FORT);
    const alt = f[id];
    f[id] = { fertig: true, richtig: !alt || ergebnis.richtig >= alt.richtig ? ergebnis.richtig : alt.richtig, gesamt: ergebnis.gesamt };
    schreibe(SCHL_FORT, f);
  }

  // ---------- Zustand ----------
  let alleEinheiten = [];
  let reiter = 'lernen';

  const sichtbar = (roh) => L.filtereEinheit(roh, modus);
  const istLeer = (e) => !e.dialoge.length && !e.erklaerungen.length && !e.aufgaben.length && !(e.vokabeln || []).length;

  function sammleKarten() {
    const fort = lies(SCHL_FORT);
    const z = lies(SCHL_WDH);
    const karten = {};
    alleEinheiten.forEach((roh) => {
      const e = sichtbar(roh);
      const fertig = !!fort[roh.id];
      e.vokabeln.forEach((k) => { const id = L.vokabelId(e, k); if (fertig || z[id]) karten[id] = { art: 'vokabel', k }; });
      e.aufgaben.forEach((a) => { const id = L.aufgabeId(e, a); if (fertig || z[id]) karten[id] = { art: 'aufgabe', a }; });
    });
    return karten;
  }
  function faelligAnzahl() {
    return L.waehleWiederholung(Object.keys(sammleKarten()), lies(SCHL_WDH), Date.now(), 100000).length;
  }

  // ---------- Reiter ----------
  function zeigeReiter() {
    const n = faelligAnzahl();
    const felder = [['lernen', 'Lernen', 0], ['vokabeln', 'Vokabeln', 0], ['wiederholen', 'Wiederholen', n]];
    reiterBox.replaceChildren(...felder.map(([k, t, zahl]) =>
      h('button', { type: 'button', klasse: 'reiter' + (k === reiter ? ' aktiv' : ''), 'aria-pressed': String(k === reiter), klick: () => wechsle(k) },
        t, zahl ? h('span', { klasse: 'zaehler', 'aria-label': zahl + ' fällig' }, String(zahl)) : null)));
  }
  function wechsle(k) {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    reiter = k;
    zeigeReiter();
    if (k === 'lernen') zeigeMenue();
    else if (k === 'vokabeln') zeigeVokabelMenue();
    else zeigeWiederholen();
  }

  // ---------- Eingabefeld mit Akzenttasten ----------
  function eingabeMitTasten(vorbelegt) {
    const eingabe = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Deine Antwort' });
    if (vorbelegt) eingabe.value = vorbelegt;
    const tasten = h('div', { klasse: 'akzenttasten' }, AKZENTE.map((z) => {
      const t = h('button', { klasse: 'klein', type: 'button', 'aria-label': 'Buchstabe ' + z }, z);
      t.addEventListener('click', () => {
        const von = eingabe.selectionStart ?? eingabe.value.length;
        const bis = eingabe.selectionEnd ?? eingabe.value.length;
        eingabe.value = eingabe.value.slice(0, von) + z + eingabe.value.slice(bis);
        eingabe.focus();
        eingabe.setSelectionRange(von + 1, von + 1);
      });
      return t;
    }));
    return { eingabe, tasten };
  }

  function rueckmeldung(karte, r, muster, erklaerung) {
    karte.querySelectorAll('.rueckmeldung').forEach((el) => el.remove());
    const vorWeiter = (el) => { const w = karte.querySelector('.weiter-zeile'); if (w) karte.insertBefore(el, w); else karte.append(el); };
    const text = r.ergebnis === 'richtig' ? 'Richtig!' : r.hinweis || (r.ergebnis === 'info' ? '' : 'Das stimmt noch nicht.');
    const teile = text ? [text] : [];
    if (muster && r.ergebnis !== 'richtig') teile.push((teile.length ? ' ' : '') + 'Musterlösung: ' + muster);
    if (erklaerung) teile.push((teile.length ? ' ' : '') + erklaerung);
    vorWeiter(h('div', { klasse: 'rueckmeldung ' + r.ergebnis, role: 'status' }, teile.join('')));
  }

  // ---------- Einheit: Schritte hören -> verstehen -> bilden ----------
  function schritteAus(einheit) {
    const s = [];
    einheit.dialoge.forEach((d) => s.push({ art: 'dialog', daten: d }));
    einheit.erklaerungen.forEach((e) => s.push({ art: 'erklaerung', daten: e }));
    einheit.aufgaben.forEach((a) => s.push({ art: 'aufgabe', daten: a }));
    return s;
  }

  function zeigeSchritt(einheit, schritte, i, ergebnis) {
    wurzel.replaceChildren();
    if (i >= schritte.length) return zeigeEnde(einheit, ergebnis);
    const s = schritte[i];
    const weiter = (richtig) => {
      if (s.art === 'aufgabe') {
        ergebnis.gesamt++;
        if (richtig) ergebnis.richtig++;
        merke(L.aufgabeId(einheit, s.daten), richtig);
      }
      zeigeSchritt(einheit, schritte, i + 1, ergebnis);
    };
    const kopf = h('div', { klasse: 'kopfzeile' },
      h('span', { klasse: 'schritt' }, `${einheit.titel} · Schritt ${i + 1} von ${schritte.length}`),
      h('button', { klasse: 'klein', type: 'button', klick: () => wechsle('lernen') }, 'Menü'));
    if (s.art === 'dialog') wurzel.append(kopf, dialogKarte(s.daten, () => weiter(false)));
    else if (s.art === 'erklaerung') wurzel.append(kopf, erklaerungKarte(s.daten, () => weiter(false)));
    else wurzel.append(kopf, aufgabeKarte(s.daten, weiter));
  }

  function dialogKarte(d, weiter) {
    const karte = h('div', { klasse: 'karte' }, h('div', { klasse: 'schritt' }, '1 · Hören'), h('h2', {}, d.titel || 'Dialog'));
    const deutsch = [];
    d.zeilen.forEach((z) => {
      const de = h('div', { klasse: 'de', hidden: '' }, z.de);
      deutsch.push(de);
      karte.append(h('div', { klasse: 'zeile' },
        h('span', { klasse: 'sprecher' }, z.sprecher),
        h('div', {}, h('div', { klasse: 'it' }, z.it), de),
        vorleseKnopf(z.it)));
    });
    const zeigen = h('button', { type: 'button' }, 'Deutsch anzeigen');
    zeigen.addEventListener('click', () => {
      const offen = deutsch[0].hasAttribute('hidden');
      deutsch.forEach((el) => (offen ? el.removeAttribute('hidden') : el.setAttribute('hidden', '')));
      zeigen.textContent = offen ? 'Deutsch verbergen' : 'Deutsch anzeigen';
    });
    karte.append(h('div', { klasse: 'aktionen' }, zeigen, h('button', { klasse: 'haupt', type: 'button', klick: weiter }, 'Weiter')));
    return karte;
  }

  function erklaerungKarte(e, weiter) {
    const karte = h('div', { klasse: 'karte' }, h('div', { klasse: 'schritt' }, '2 · Verstehen'), h('h2', {}, e.titel || 'Erklärung'), h('p', {}, e.kurz));
    const aktionen = h('div', { klasse: 'aktionen' });
    if (e.mehr) {
      const mehr = h('p', { klasse: 'leise', hidden: '' }, e.mehr);
      const knopf = h('button', { type: 'button' }, 'Mehr dazu');
      knopf.addEventListener('click', () => { mehr.removeAttribute('hidden'); knopf.remove(); });
      karte.append(mehr);
      aktionen.append(knopf);
    }
    aktionen.append(h('button', { klasse: 'haupt', type: 'button', klick: weiter }, 'Weiter'));
    karte.append(aktionen);
    return karte;
  }

  // ---------- Aufgaben (auch in der Wiederholung benutzt) ----------
  const KOPF = { fehlerjagd: '3 · Fehlerjagd', gespraech: '3 · Gespräch' };

  // weiter(richtig): richtig nur, wenn gleich der erste Versuch stimmt.
  function aufgabeKarte(a, weiter, kopfText) {
    const karte = h('div', { klasse: 'karte' }, h('div', { klasse: 'schritt' }, kopfText || KOPF[a.typ] || '3 · Selbst bilden'));
    let erledigt = false;
    let versucht = false;
    let ersteRichtig = false;
    const weiterKnopf = h('button', { klasse: 'haupt', type: 'button', hidden: '', klick: () => weiter(ersteRichtig) }, 'Weiter');
    const abschliessen = () => { erledigt = true; weiterKnopf.removeAttribute('hidden'); };
    const wertung = (r) => {
      if (!versucht) { versucht = true; ersteRichtig = r.ergebnis === 'richtig'; }
      if (r.ergebnis === 'richtig' || r.ergebnis === 'akzent') abschliessen();
    };

    if (a.typ === 'auswahl' || a.typ === 'gespraech') {
      if (a.typ === 'gespraech') {
        karte.append(h('h2', {}, a.frage || 'Was passt als Antwort?'));
        a.kontext.forEach((z) => karte.append(h('div', { klasse: 'zeile' },
          h('span', { klasse: 'sprecher' }, z.sprecher), h('div', {}, h('div', { klasse: 'it' }, z.it), z.de ? h('div', { klasse: 'de' }, z.de) : null), vorleseKnopf(z.it))));
        karte.append(h('div', { klasse: 'zeile luecke' }, h('span', { klasse: 'sprecher' }, a.luecke_sprecher || 'Du'), h('div', { klasse: 'it' }, '___')));
      } else {
        karte.append(h('h2', {}, a.frage));
      }
      const box = h('div', { klasse: 'optionen' });
      a.optionen.forEach((opt, idx) => {
        const knopf = h('button', { type: 'button' }, opt);
        knopf.addEventListener('click', () => {
          if (erledigt) return;
          box.querySelectorAll('button').forEach((b) => (b.disabled = true));
          const ok = L.pruefeAuswahl(idx, a);
          wertung({ ergebnis: ok ? 'richtig' : 'falsch' });
          abschliessen();
          rueckmeldung(karte, { ergebnis: ok ? 'richtig' : 'falsch', hinweis: ok ? '' : 'Das stimmt nicht.' }, ok ? '' : a.optionen[a.richtig], a.erklaerung);
          if (a.typ === 'gespraech') vorlesen(a.optionen[a.richtig]);
        });
        box.append(knopf);
      });
      karte.append(box);
    } else if (a.typ === 'ordnen') {
      karte.append(h('h2', {}, 'Bilde den Satz: ' + a.de));
      const gewaehlt = [];
      const antwort = h('div', { klasse: 'antwortzeile', 'aria-label': 'Dein Satz' });
      const reihe = h('div', { klasse: 'baustein-reihe' });
      const zeichne = () => { antwort.textContent = gewaehlt.map((g) => g.wort).join(' '); };
      a.woerter.forEach((w) => {
        const k = h('button', { type: 'button' }, w);
        k.addEventListener('click', () => { if (erledigt) return; gewaehlt.push({ wort: w, k }); k.disabled = true; zeichne(); });
        reihe.append(k);
      });
      const zurueck = h('button', { type: 'button', klick: () => { const g = gewaehlt.pop(); if (g) { g.k.disabled = false; zeichne(); } } }, 'Zurück');
      const pruefen = h('button', { klasse: 'haupt', type: 'button', klick: () => {
        if (erledigt) return;
        const r = L.pruefeAntwort(antwort.textContent, a.erlaubt);
        wertung(r);
        rueckmeldung(karte, r, a.erlaubt[0]);
      } }, 'Prüfen');
      karte.append(antwort, reihe, h('div', { klasse: 'aktionen' }, zurueck, pruefen));
    } else {
      // luecke, freitext, fehlerjagd
      const frage = a.typ === 'luecke' ? 'Ergänze: ' + a.satz : a.typ === 'fehlerjagd' ? a.frage || 'Finde den Fehler und schreibe den Satz richtig auf.' : a.frage;
      karte.append(h('h2', {}, frage));
      const { eingabe, tasten } = eingabeMitTasten(a.typ === 'fehlerjagd' ? a.satz : '');
      const muster = a.muster || a.erlaubt[0];
      const pruefe = () => {
        if (erledigt) return;
        const text = a.typ === 'luecke' ? a.satz.replace('___', eingabe.value) : eingabe.value;
        const erlaubt = a.typ === 'luecke' ? a.erlaubt.map((w) => a.satz.replace('___', w)) : a.erlaubt;
        let r = L.pruefeAntwort(text, erlaubt);
        if (a.typ === 'fehlerjagd' && r.ergebnis === 'falsch' && L.normalisiere(text) === L.normalisiere(a.satz)) {
          r = { ergebnis: 'falsch', hinweis: 'Du hast den Satz noch nicht verändert. Such den Fehler.' };
        }
        wertung(r);
        rueckmeldung(karte, r, null, a.typ === 'fehlerjagd' && erledigt ? a.erklaerung : null);
      };
      const pruefen = h('button', { klasse: 'haupt', type: 'button', klick: pruefe }, 'Prüfen');
      const loesung = h('button', { type: 'button', klick: () => {
        wertung({ ergebnis: 'falsch' });
        abschliessen();
        rueckmeldung(karte, { ergebnis: 'info', hinweis: '' }, muster, a.typ === 'fehlerjagd' ? a.erklaerung : null);
      } }, 'Lösung zeigen');
      eingabe.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') pruefe(); });
      karte.append(eingabe, tasten, h('div', { klasse: 'aktionen' }, pruefen, loesung));
    }
    karte.append(h('div', { klasse: 'aktionen weiter-zeile' }, weiterKnopf));
    return karte;
  }

  function zeigeEnde(einheit, ergebnis) {
    speichereFortschritt(einheit.id, ergebnis);
    zeigeReiter();
    wurzel.append(h('div', { klasse: 'karte' },
      h('h2', {}, 'Geschafft!'),
      h('p', {}, `Du hast ${ergebnis.richtig} von ${ergebnis.gesamt} Aufgaben auf Anhieb richtig gelöst.`),
      h('p', { klasse: 'leise' }, 'Die Aufgaben kommen im Reiter „Wiederholen“ nach und nach wieder, so bleibt es im Kopf.'),
      h('div', { klasse: 'aktionen' },
        h('button', { klasse: 'haupt', type: 'button', klick: () => wechsle('lernen') }, 'Zum Menü'),
        h('button', { type: 'button', klick: () => start(einheit.__roh) }, 'Noch einmal'),
        h('button', { type: 'button', klick: () => { reiter = 'vokabeln'; zeigeReiter(); zeigeVokabeln(einheit.__roh); } }, 'Vokabeln dazu'))));
  }

  function start(roh) {
    const einheit = sichtbar(roh);
    einheit.__roh = roh;
    const schritte = schritteAus(einheit);
    if (!schritte.length) return zeigeMenue();
    zeigeSchritt(einheit, schritte, 0, { richtig: 0, gesamt: 0 });
  }

  // ---------- Reiter Lernen: Menü ----------
  function einheitenKnoepfe(unterText, aktion) {
    const fortschritt = lies(SCHL_FORT);
    alleEinheiten.forEach((roh, nr) => {
      const e = sichtbar(roh);
      const leer = istLeer(e);
      const f = fortschritt[roh.id];
      const knopf = h('button', { type: 'button', klasse: 'einheit' + (f ? ' fertig' : '') },
        h('strong', {}, `${nr + 1}. ${roh.titel}`),
        h('span', { klasse: 'leise' }, leer ? 'Wartet auf die Prüfung durch einen Muttersprachler' : unterText(e, f)));
      if (leer) knopf.disabled = true;
      knopf.addEventListener('click', () => aktion(roh));
      wurzel.append(knopf);
    });
  }

  function zeigeMenue() {
    reiter = 'lernen';
    zeigeReiter();
    wurzel.replaceChildren(h('div', { klasse: 'schritt' }, 'Einheiten Italienisch A1'));
    einheitenKnoepfe((e, f) => (f ? `Erledigt · ${f.richtig} von ${f.gesamt} auf Anhieb richtig` : `${e.dialoge.length} Dialoge · ${e.aufgaben.length} Aufgaben`), start);
  }

  // ---------- Reiter Vokabeln ----------
  function zeigeVokabelMenue() {
    reiter = 'vokabeln';
    zeigeReiter();
    wurzel.replaceChildren(h('div', { klasse: 'schritt' }, 'Vokabeln zu den Einheiten'),
      h('p', { klasse: 'leise' }, 'Jede Vokabel kommt mit einem Beispielsatz. Erst ansehen und anhören, dann abfragen lassen.'));
    einheitenKnoepfe((e) => `${e.vokabeln.length} Vokabeln`, zeigeVokabeln);
  }

  function zeigeVokabeln(roh) {
    const e = sichtbar(roh);
    const z = lies(SCHL_WDH);
    wurzel.replaceChildren(h('div', { klasse: 'kopfzeile' },
      h('span', { klasse: 'schritt' }, `Vokabeln · ${e.titel}`),
      h('button', { klasse: 'klein', type: 'button', klick: zeigeVokabelMenue }, 'Zurück')));
    const karte = h('div', { klasse: 'karte' });
    e.vokabeln.forEach((k) => {
      const box = (z[L.vokabelId(e, k)] || {}).box;
      karte.append(h('div', { klasse: 'vokabel' },
        h('div', { klasse: 'vokabel-kopf' },
          h('div', {}, h('span', { klasse: 'it' }, k.it), ' – ', h('span', {}, k.de)),
          vorleseKnopf(k.it)),
        h('div', { klasse: 'leise' }, k.beispiel_it + ' – ' + k.beispiel_de),
        box ? h('div', { klasse: 'box' }, 'Box ' + box + ' von 5') : null));
    });
    wurzel.append(karte, h('div', { klasse: 'aktionen' },
      h('button', { klasse: 'haupt', type: 'button', klick: () => abfrage(roh) }, 'Abfragen starten')));
  }

  function vokabelKarte(k, richtung, weiter, kopfText) {
    const karte = h('div', { klasse: 'karte' }, h('div', { klasse: 'schritt' }, kopfText || 'Vokabel abfragen'));
    const nachDe = richtung === 'it-de';
    karte.append(h('h2', {}, nachDe ? 'Was bedeutet: ' + k.it + '?' : 'Wie heißt auf Italienisch: ' + k.de + '?'));
    if (nachDe) karte.append(vorleseKnopf(k.it));
    const { eingabe, tasten } = eingabeMitTasten('');
    let erledigt = false;
    let versucht = false;
    let erste = false;
    const weiterKnopf = h('button', { klasse: 'haupt', type: 'button', hidden: '', klick: () => weiter(erste) }, 'Weiter');
    const beispiel = () => h('div', { klasse: 'beispiel' }, h('span', { klasse: 'it' }, k.beispiel_it), ' ', vorleseKnopf(k.beispiel_it), h('div', { klasse: 'de' }, k.beispiel_de));
    const fertig = (r, zeigeLoesung) => {
      if (!versucht) { versucht = true; erste = r.ergebnis === 'richtig'; }
      if (r.ergebnis === 'richtig' || r.ergebnis === 'akzent' || zeigeLoesung) {
        erledigt = true;
        weiterKnopf.removeAttribute('hidden');
        rueckmeldung(karte, r, zeigeLoesung ? (nachDe ? k.de : k.it) : null);
        const wz = karte.querySelector('.weiter-zeile');
        karte.insertBefore(beispiel(), wz);
        if (!nachDe) vorlesen(k.it);
      } else rueckmeldung(karte, r, null);
    };
    const pruefe = () => { if (!erledigt) fertig(L.pruefeVokabel(eingabe.value, k, richtung), false); };
    eingabe.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') pruefe(); });
    karte.append(eingabe, nachDe ? null : tasten, h('div', { klasse: 'aktionen' },
      h('button', { klasse: 'haupt', type: 'button', klick: pruefe }, 'Prüfen'),
      h('button', { type: 'button', klick: () => { if (!erledigt) fertig({ ergebnis: 'info', hinweis: '' }, true); } }, 'Lösung zeigen')),
      h('div', { klasse: 'aktionen weiter-zeile' }, weiterKnopf));
    return karte;
  }

  function abfrage(roh) {
    const e = sichtbar(roh);
    const karten = mischen(e.vokabeln).map((k) => ({ k, richtung: Math.random() < 0.5 ? 'it-de' : 'de-it' }));
    const ergebnis = { richtig: 0, gesamt: karten.length };
    const schritt = (i) => {
      wurzel.replaceChildren();
      if (i >= karten.length) {
        zeigeReiter();
        wurzel.append(h('div', { klasse: 'karte' }, h('h2', {}, 'Fertig!'),
          h('p', {}, `${ergebnis.richtig} von ${ergebnis.gesamt} Vokabeln auf Anhieb gewusst.`),
          h('p', { klasse: 'leise' }, 'Die schweren kommen im Reiter „Wiederholen“ früher wieder.'),
          h('div', { klasse: 'aktionen' },
            h('button', { klasse: 'haupt', type: 'button', klick: () => zeigeVokabeln(roh) }, 'Zur Liste'),
            h('button', { type: 'button', klick: () => abfrage(roh) }, 'Noch einmal'))));
        return;
      }
      const { k, richtung } = karten[i];
      wurzel.append(h('div', { klasse: 'kopfzeile' }, h('span', { klasse: 'schritt' }, `${e.titel} · ${i + 1} von ${karten.length}`),
        h('button', { klasse: 'klein', type: 'button', klick: () => zeigeVokabeln(roh) }, 'Abbrechen')),
        vokabelKarte(k, richtung, (richtig) => {
          if (richtig) ergebnis.richtig++;
          merke(L.vokabelId(e, k), richtig);
          schritt(i + 1);
        }));
    };
    schritt(0);
  }

  // ---------- Reiter Wiederholen ----------
  function zeigeWiederholen() {
    reiter = 'wiederholen';
    zeigeReiter();
    const karten = sammleKarten();
    const z = lies(SCHL_WDH);
    const ids = L.waehleWiederholung(Object.keys(karten), z, Date.now(), SITZUNG);
    wurzel.replaceChildren(h('div', { klasse: 'schritt' }, 'Wiederholen nach Abstand'));
    if (!Object.keys(karten).length) {
      wurzel.append(h('div', { klasse: 'karte' }, h('h2', {}, 'Noch nichts zu wiederholen'),
        h('p', {}, 'Schließe zuerst eine Einheit ab oder frage Vokabeln ab. Danach kommt hier alles zurück, kurz bevor du es vergisst.')));
      return;
    }
    if (!ids.length) {
      const naechste = Math.min(...Object.values(z).map((x) => x.faellig));
      const tage = Math.max(1, Math.ceil((naechste - Date.now()) / L.TAG));
      wurzel.append(h('div', { klasse: 'karte' }, h('h2', {}, 'Heute ist nichts fällig'),
        h('p', {}, `Gut so. Die nächste Wiederholung ist in etwa ${tage} Tag${tage === 1 ? '' : 'en'} dran.`)));
      return;
    }
    const gesamtFaellig = faelligAnzahl();
    wurzel.append(h('div', { klasse: 'karte' }, h('h2', {}, `${gesamtFaellig} Karten sind fällig`),
      h('p', {}, `Diese Runde hat ${ids.length} Karten. Was du richtig weißt, kommt später wieder. Was nicht, kommt morgen noch einmal.`),
      h('div', { klasse: 'aktionen' }, h('button', { klasse: 'haupt', type: 'button', klick: () => wiederholeRunde(ids, karten) }, 'Starten'))));
  }

  function wiederholeRunde(ids, karten) {
    const ergebnis = { richtig: 0 };
    const reihe = mischen(ids);
    const schritt = (i) => {
      wurzel.replaceChildren();
      if (i >= reihe.length) {
        zeigeReiter();
        wurzel.append(h('div', { klasse: 'karte' }, h('h2', {}, 'Runde geschafft!'),
          h('p', {}, `${ergebnis.richtig} von ${reihe.length} auf Anhieb richtig.`),
          h('div', { klasse: 'aktionen' }, h('button', { klasse: 'haupt', type: 'button', klick: zeigeWiederholen }, 'Weiter'))));
        return;
      }
      const id = reihe[i];
      const eintrag = karten[id];
      const fertig = (richtig) => { if (richtig) ergebnis.richtig++; merke(id, richtig); schritt(i + 1); };
      const kopf = h('div', { klasse: 'kopfzeile' }, h('span', { klasse: 'schritt' }, `Wiederholen · ${i + 1} von ${reihe.length}`),
        h('button', { klasse: 'klein', type: 'button', klick: zeigeWiederholen }, 'Abbrechen'));
      if (eintrag.art === 'vokabel') wurzel.append(kopf, vokabelKarte(eintrag.k, Math.random() < 0.5 ? 'it-de' : 'de-it', fertig, 'Vokabel'));
      else wurzel.append(kopf, aufgabeKarte(eintrag.a, fertig, 'Aufgabe'));
    };
    schritt(0);
  }

  // ---------- Start ----------
  if (modus === 'entwurf') document.getElementById('warnung').hidden = false;
  Promise.all(window.BABLO_EINHEITEN.map((pfad) => fetch(pfad).then((r) => {
    if (!r.ok) throw new Error(pfad + ' nicht gefunden');
    return r.json();
  })))
    .then((liste) => { alleEinheiten = liste; zeigeMenue(); })
    .catch((e) => wurzel.replaceChildren(h('div', { klasse: 'karte' }, 'Die Einheiten konnten nicht geladen werden: ' + e.message)));
})();
