(function () {
  'use strict';
  const L = window.Logik;
  const modus = window.BABLO_MODUS === 'entwurf' ? 'entwurf' : 'veroeffentlicht';
  const wurzel = document.getElementById('inhalt');
  const AKZENTE = ['à', 'è', 'é', 'ì', 'ò', 'ù'];

  // Kleiner Helfer zum Bauen von Elementen. Text wird nie als HTML eingesetzt.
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
    knopf.addEventListener('click', () => {
      if (!vorlesen(text)) knopf.textContent = 'Kein Ton';
    });
    return knopf;
  }

  // Schritte der Einheit: hören -> verstehen -> bilden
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
      if (s.art === 'aufgabe') ergebnis.gesamt++;
      if (richtig) ergebnis.richtig++;
      zeigeSchritt(einheit, schritte, i + 1, ergebnis);
    };
    const kopf = h('div', { klasse: 'kopfzeile' },
      h('span', { klasse: 'schritt' }, `${einheit.titel} · Schritt ${i + 1} von ${schritte.length}`),
      h('button', { klasse: 'klein', type: 'button', klick: zeigeMenue }, 'Menü'));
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

  function rueckmeldung(karte, r, muster) {
    karte.querySelectorAll('.rueckmeldung').forEach((el) => el.remove());
    const text = r.ergebnis === 'richtig' ? 'Richtig!' : r.hinweis || (r.ergebnis === 'info' ? '' : 'Das stimmt noch nicht.');
    const teile = text ? [text] : [];
    if (muster && r.ergebnis !== 'richtig') teile.push((teile.length ? ' ' : '') + 'Musterlösung: ' + muster);
    karte.append(h('div', { klasse: 'rueckmeldung ' + r.ergebnis, role: 'status' }, teile.join('')));
  }

  function aufgabeKarte(a, weiter) {
    const karte = h('div', { klasse: 'karte' }, h('div', { klasse: 'schritt' }, '3 · Selbst bilden'));
    let erledigt = false;
    let richtig = false;
    const weiterKnopf = h('button', { klasse: 'haupt', type: 'button', hidden: '', klick: () => weiter(richtig) }, 'Weiter');
    const fertig = (r, muster) => {
      rueckmeldung(karte, r, muster);
      if (r.ergebnis === 'richtig' || a.typ === 'auswahl' || r.ergebnis === 'akzent') {
        richtig = r.ergebnis === 'richtig';
        erledigt = true;
        weiterKnopf.removeAttribute('hidden');
      }
    };
    const ueberspringen = () => {
      if (!erledigt) { erledigt = true; richtig = false; weiterKnopf.removeAttribute('hidden'); }
    };

    if (a.typ === 'auswahl') {
      karte.append(h('h2', {}, a.frage));
      const box = h('div', { klasse: 'optionen' });
      a.optionen.forEach((opt, idx) => {
        const knopf = h('button', { type: 'button' }, opt);
        knopf.addEventListener('click', () => {
          if (erledigt) return;
          box.querySelectorAll('button').forEach((b) => (b.disabled = true));
          const ok = idx === a.richtig;
          fertig({ ergebnis: ok ? 'richtig' : 'falsch', hinweis: ok ? '' : 'Das stimmt nicht.' }, a.optionen[a.richtig]);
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
      const pruefen = h('button', { klasse: 'haupt', type: 'button', klick: () => fertig(L.pruefeAntwort(antwort.textContent, a.erlaubt), a.erlaubt[0]) }, 'Prüfen');
      karte.append(antwort, reihe, h('div', { klasse: 'aktionen' }, zurueck, pruefen));
    } else {
      // luecke und freitext
      const frage = a.typ === 'luecke' ? 'Ergänze: ' + a.satz : a.frage;
      karte.append(h('h2', {}, frage));
      const eingabe = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Deine Antwort' });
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
      const pruefen = h('button', { klasse: 'haupt', type: 'button' }, 'Prüfen');
      const muster = a.muster || a.erlaubt[0];
      const lösung = h('button', { type: 'button' }, 'Lösung zeigen');
      const pruefe = () => {
        if (erledigt) return;
        const antwortText = a.typ === 'luecke' ? a.satz.replace('___', eingabe.value) : eingabe.value;
        const erlaubt = a.typ === 'luecke' ? a.erlaubt.map((w) => a.satz.replace('___', w)) : a.erlaubt;
        fertig(L.pruefeAntwort(antwortText, erlaubt), muster);
      };
      pruefen.addEventListener('click', pruefe);
      eingabe.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') pruefe(); });
      lösung.addEventListener('click', () => { rueckmeldung(karte, { ergebnis: 'info', hinweis: '' }, muster); ueberspringen(); });
      karte.append(eingabe, tasten, h('div', { klasse: 'aktionen' }, pruefen, lösung));
    }
    karte.append(h('div', { klasse: 'aktionen' }, weiterKnopf));
    return karte;
  }

  // Fortschritt nur im eigenen Browser, ohne Konto. Fehlt der Speicher, läuft die App trotzdem.
  const SCHLUESSEL = 'bablo-fortschritt-v1';
  function ladeFortschritt() {
    try { return JSON.parse(localStorage.getItem(SCHLUESSEL)) || {}; } catch (e) { return {}; }
  }
  function speichereFortschritt(id, ergebnis) {
    try {
      const f = ladeFortschritt();
      const alt = f[id];
      const besser = !alt || ergebnis.richtig >= alt.richtig;
      f[id] = { fertig: true, richtig: besser ? ergebnis.richtig : alt.richtig, gesamt: ergebnis.gesamt };
      localStorage.setItem(SCHLUESSEL, JSON.stringify(f));
    } catch (e) { /* ohne Speicher weiterlaufen */ }
  }

  function zeigeEnde(einheit, ergebnis) {
    speichereFortschritt(einheit.id, ergebnis);
    wurzel.append(h('div', { klasse: 'karte' },
      h('h2', {}, 'Geschafft!'),
      h('p', {}, `Du hast ${ergebnis.richtig} von ${ergebnis.gesamt} Aufgaben auf Anhieb richtig gelöst.`),
      h('div', { klasse: 'aktionen' },
        h('button', { klasse: 'haupt', type: 'button', klick: zeigeMenue }, 'Zum Menü'),
        h('button', { type: 'button', klick: () => start(einheit.__roh) }, 'Noch einmal'))));
  }

  let alleEinheiten = [];
  function zeigeMenue() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    const fortschritt = ladeFortschritt();
    wurzel.replaceChildren(h('div', { klasse: 'schritt' }, 'Einheiten Italienisch A1'));
    alleEinheiten.forEach((roh, nr) => {
      const sichtbar = L.filtereEinheit(roh, modus);
      const leer = !sichtbar.dialoge.length && !sichtbar.erklaerungen.length && !sichtbar.aufgaben.length;
      const f = fortschritt[roh.id];
      const unter = leer ? 'Wartet auf die Prüfung durch einen Muttersprachler'
        : f ? `Erledigt · ${f.richtig} von ${f.gesamt} auf Anhieb richtig` : `${sichtbar.aufgaben.length} Aufgaben`;
      const knopf = h('button', { type: 'button', klasse: 'einheit' + (f ? ' fertig' : '') },
        h('strong', {}, `${nr + 1}. ${roh.titel}`), h('span', { klasse: 'leise' }, unter));
      if (leer) knopf.disabled = true;
      knopf.addEventListener('click', () => start(roh));
      wurzel.append(knopf);
    });
  }

  function start(roh) {
    const einheit = L.filtereEinheit(roh, modus);
    einheit.__roh = roh;
    const schritte = schritteAus(einheit);
    if (!schritte.length) {
      wurzel.replaceChildren(h('div', { klasse: 'karte' }, h('h2', {}, 'Noch keine geprüften Inhalte'),
        h('p', {}, 'Diese Einheit wartet noch auf die Prüfung durch einen Muttersprachler.')));
      return;
    }
    zeigeSchritt(einheit, schritte, 0, { richtig: 0, gesamt: 0 });
  }

  if (modus === 'entwurf') document.getElementById('warnung').hidden = false;
  Promise.all(window.BABLO_EINHEITEN.map((pfad) => fetch(pfad).then((r) => {
    if (!r.ok) throw new Error(pfad + ' nicht gefunden');
    return r.json();
  })))
    .then((liste) => { alleEinheiten = liste; zeigeMenue(); })
    .catch((e) => wurzel.replaceChildren(h('div', { klasse: 'karte' }, 'Die Einheiten konnten nicht geladen werden: ' + e.message)));
})();
