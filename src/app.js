// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
// Interface. Tout passe par le DOM (textContent) : aucun texte saisi ou lu dans un fichier ne peut devenir du HTML ou du code.
(() => { 'use strict';
  const M = Moteur, V = VACANCES, CLE = 'custom-i-calendar', CLE_MAJ = 'custom-i-calendar-maj', VERSION = '__VERSION__', $ = id => document.getElementById(id), OCTETS_MAX = 1000000;
  const el = (nom, props = {}, ...enfants) => { const e = Object.assign(document.createElement(nom), props); e.append(...enfants); return e; };
  const fmt = o => { const f = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', ...o }); return j => f.format(new Date(j * 86400000)); };
  const fLong = fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }), fDate = fmt({ day: 'numeric', month: 'long', year: 'numeric' }), fMois = fmt({ month: 'long' });
  const plage = (a, b) => (a === b - 1 ? fLong(a) : fLong(a) + ' au ' + fLong(b - 1)), nb = (n, un, plusieurs) => n + ' ' + (n > 1 ? plusieurs : un);
  let edition = null, minuterie = 0;

  // Réglages gardés dans le navigateur. Tout ce qui est relu passe par normaliser().
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
  let c = M.normaliser(lire());
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(c)); return true; } catch { return false; } };
  const message = (texte, action, faire) => {
    clearTimeout(minuterie); const a = el('div', { className: 'avis' }, el('span', { textContent: texte }));
    if (action) a.append(el('button', { type: 'button', textContent: action, onclick: () => { $('message').replaceChildren(); faire(); } }));
    $('message').replaceChildren(a); minuterie = setTimeout(() => $('message').replaceChildren(), action ? 10000 : 6000);
  };
  const changer = f => { f(c); c = M.normaliser(c); if (!garder()) message('Ce navigateur refuse de garder les réglages. Enregistrez-les dans un fichier.'); afficher(); };
  const remplacer = n => { c = M.normaliser(n); garder(); finEdition(); afficher(); };
  const telecharger = (nom, type, contenu) => { const u = URL.createObjectURL(new Blob([contenu], { type })), a = el('a', { href: u, download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); };
  const bascule = (liste, jour, actif) => { const s = M.iso(jour), i = liste.indexOf(s); if (actif && i >= 0) liste.splice(i, 1); if (!actif && i < 0) liste.push(s); };

  const caseJour = (prefixe, x, nom, liste) => {
    const i = el('input', { type: 'checkbox', id: prefixe + M.iso(x.jour), checked: x.actif }); i.onchange = () => changer(k => bascule(liste(k), x.jour, i.checked));
    return el('li', {}, el('label', { className: 'case' }, i, el('span', {}, el('span', { textContent: nom }), el('span', { className: 'quand', textContent: fLong(x.jour) }))));
  };
  // Une année : un mois par colonne, un jour par ligne. Bande de gauche : état ; bande de droite : vacances scolaires.
  const calendrier = (a, evts) => {
    const an = el('div', { className: 'an' }), jours = new Map(), ecole = new Map(), ordre = ['OOF', 'BUSY', 'TENTATIVE', 'WORKINGELSEWHERE', 'FREE'];
    for (const e of evts) for (let j = Math.max(e.debut, M.D(a, 1, 1)); j < Math.min(e.fin, M.D(a + 1, 1, 1)); j++) { const m = e.type === 'vacances' ? ecole : jours; m.set(j, (m.get(j) || []).concat(e)); }
    for (let m = 1; m <= 12; m++) {
      const debut = M.D(a, m, 1), fin = m === 12 ? M.D(a + 1, 1, 1) : M.D(a, m + 1, 1), col = el('div', { className: 'mois' }, el('h4', { textContent: fMois(debut) }));
      for (let j = debut; j < fin; j++) {
        const l = (jours.get(j) || []).slice().sort((x, y) => ordre.indexOf(x.etat) - ordre.indexOf(y.etat)), v = ecole.get(j) || [], s = M.jourSemaine(j), p = l[0], d = el('div', { className: 'j' });
        if (c.nonOuvres.includes(s)) d.classList.add('repos');
        d.append(el('span', { className: 's', textContent: 'DLMMJVS'[s] }), el('span', { className: 'n', textContent: String(j - debut + 1) }));
        if (p) { d.classList.add('f-' + p.etat); d.prepend(el('span', { className: 'b etat ' + p.etat })); if (j === p.debut || j === debut || p.type !== 'perso') d.append(el('span', { className: 't', textContent: p.titre })); }
        if (v.length) d.append(el('span', { className: 'e' }));
        if (p || v.length) d.title = [fLong(j), ...l.concat(v).map(e => e.titre + ' : ' + M.ETATS[e.etat])].join('\n');
        col.append(d);
      }
      an.append(col);
    }
    return el('section', {}, el('h3', { textContent: String(a), hidden: c.nb === 1 }), el('div', { className: 'defile', tabIndex: 0, role: 'region', ariaLabel: 'Calendrier ' + a }, an));
  };

  function afficher() {
    const focus = document.activeElement && document.activeElement.id, evts = M.evenements(c, V), F = M.feries(c), P = M.ponts(c), W = M.vacances(c, V), n = t => evts.filter(e => e.type === t).length;
    $('annee').value = c.annee; $('nb').value = c.nb; $('alsace').checked = c.alsace; $('maj').checked = c.maj; $('feries-etat').value = c.feries.etat;
    $('ponts-actif').checked = c.ponts.actif; $('ponts-bloc').hidden = !c.ponts.actif; $('ponts-etat').value = c.ponts.etat; $('ponts-titre').value = c.ponts.titre;
    $('zone').value = c.vacances.zone; $('vacances-etat').value = c.vacances.etat; $('vacances-etat').disabled = !c.vacances.zone;
    for (const j of [0, 1, 2, 3, 4, 5, 6]) $('no-' + j).checked = c.nonOuvres.includes(j);
    $('feries-resume').textContent = F.every(f => f.actif) ? 'Choisir les jours fériés (' + F.length + ')' : nb(n('ferie'), 'jour férié retenu', 'jours fériés retenus') + ' sur ' + F.length;
    $('feries-liste').replaceChildren(...F.map(f => caseJour('f-', f, f.nom, k => k.feries.exclus)));
    $('ponts-liste').replaceChildren(...(P.length ? P.map(p => caseJour('pont-', p, c.ponts.titre, k => k.ponts.exclus)) : [el('li', { className: 'aide', textContent: 'Aucun pont sur cette période.' })]));
    $('zone-aide').textContent = { A: 'Besançon, Bordeaux, Clermont-Ferrand, Dijon, Grenoble, Limoges, Lyon, Poitiers.', B: 'Aix-Marseille, Amiens, Lille, Nancy-Metz, Nantes, Nice, Normandie, Orléans-Tours, Reims, Rennes, Strasbourg.', C: 'Créteil, Montpellier, Paris, Toulouse, Versailles.', Corse: 'Académie de Corse.' }[c.vacances.zone] || 'Choisissez une zone pour ajouter ses vacances.';
    $('zone-alerte').hidden = W.complet; $('zone-alerte').textContent = W.complet ? '' : 'Les dates officielles intégrées s’arrêtent au ' + fDate(W.jusqua) + '. Les vacances suivantes manquent dans ce fichier.';
    $('perso-liste').replaceChildren(...c.perso.slice().sort((a, b) => (a.debut < b.debut ? -1 : 1)).map(p => {
      const d = M.jour(p.debut), f = M.jour(p.fin) + 1, [x, y] = M.bornes(c), hors = d >= y || f <= x;
      return el('li', {}, el('span', { className: 'etat ' + p.etat }), el('div', {}, el('b', { textContent: p.titre }), el('small', { textContent: plage(d, f) }), el('small', { textContent: M.ETATS[p.etat] + (hors ? ', hors de la période choisie' : '') })),
        el('div', {}, el('button', { type: 'button', className: 'lien', textContent: 'Modifier', ariaLabel: 'Modifier ' + p.titre, onclick: () => modifier(p) }), el('button', { type: 'button', className: 'lien', textContent: 'Supprimer', ariaLabel: 'Supprimer ' + p.titre, onclick: () => supprimer(p) })));
    }));
    $('titre').textContent = c.nb === 1 ? String(c.annee) : c.annee + ' à ' + (c.annee + c.nb - 1);
    $('resume').textContent = [nb(n('ferie'), 'jour férié', 'jours fériés'), nb(n('pont'), 'pont', 'ponts'), c.vacances.zone && nb(n('vacances'), 'période de vacances scolaires', 'périodes de vacances scolaires'), n('perso') && nb(n('perso'), 'période personnelle', 'périodes personnelles')].filter(Boolean).join(', ');
    $('legende').replaceChildren(...Object.entries(M.ETATS).filter(([k]) => evts.some(e => e.type !== 'vacances' && e.etat === k)).map(([k, t]) => el('li', {}, el('i', { className: 'etat ' + k }), t)),
      ...(c.vacances.zone ? [el('li', {}, el('i', { className: 'i-ecole' }), 'Vacances scolaires (' + M.ETATS[c.vacances.etat] + ')')] : []), el('li', {}, el('i', { className: 'i-repos' }), 'Jour non travaillé'));
    $('calendriers').replaceChildren(...Array.from({ length: c.nb }, (_, i) => calendrier(c.annee + i, evts)));
    $('liste-resume').textContent = nb(evts.length, 'événement dans le fichier', 'événements dans le fichier');
    $('evenements').replaceChildren(...evts.map(e => el('tr', {}, el('td', { textContent: plage(e.debut, e.fin) }), el('td', { textContent: e.titre }), el('td', { textContent: M.TYPES[e.type] }), el('td', {}, el('span', { className: 'etat ' + e.etat }), M.ETATS[e.etat]))));
    $('exporter').disabled = !evts.length;
    if (focus && document.activeElement.id !== focus && $(focus)) $(focus).focus({ preventScroll: true });
  }

  // Périodes personnelles
  const erreur = t => { $('p-erreur').textContent = t || ''; $('p-erreur').hidden = !t; };
  function finEdition() { edition = null; $('p-titre').value = ''; $('p-debut').value = ''; $('p-fin').value = ''; $('p-ajouter').textContent = 'Ajouter la période'; $('p-annuler').hidden = true; erreur(); }
  function modifier(p) { edition = p.id; $('p-titre').value = p.titre; $('p-debut').value = p.debut; $('p-fin').value = p.fin; $('p-etat').value = p.etat; $('p-ajouter').textContent = 'Enregistrer la période'; $('p-annuler').hidden = false; erreur(); $('p-titre').focus(); }
  function supprimer(p) { if (edition === p.id) finEdition(); changer(k => { k.perso = k.perso.filter(x => x.id !== p.id); }); message('Période « ' + p.titre + ' » supprimée.', 'Annuler', () => changer(k => { k.perso.push(p); })); }
  $('reglages').addEventListener('submit', ev => {
    ev.preventDefault(); const titre = M.texte($('p-titre').value), debut = $('p-debut').value, fin = $('p-fin').value || debut, a = M.jour(debut), b = M.jour(fin);
    if (!titre) return erreur('Donnez un titre à la période.'); if (a === null) return erreur('Indiquez la date de début.'); if (b === null) return erreur('La date de fin n’est pas valable.');
    if (b < a) return erreur('La date de fin est avant la date de début.'); if (!edition && c.perso.length >= M.PERSO_MAX) return erreur('Limite de ' + M.PERSO_MAX + ' périodes atteinte.');
    const p = { id: edition || M.nouvelId(), titre, debut, fin, etat: $('p-etat').value }, existe = c.perso.some(x => x.id === p.id), [x, y] = M.bornes(c);
    finEdition(); changer(k => { k.perso = existe ? k.perso.map(q => (q.id === p.id ? p : q)) : k.perso.concat(p); });
    if (a >= y || b < x) message('Période gardée, mais elle est hors de la période choisie : elle ne sera pas dans le fichier.');
  });
  $('p-annuler').onclick = finEdition;
  // Entrée dans « Titre » des ponts valide le titre, sans ajouter de période.
  $('ponts-titre').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } };

  // Listes et réglages
  for (const s of document.querySelectorAll('[data-etats]')) s.append(...Object.entries(M.ETATS).map(([k, t]) => el('option', { value: k, textContent: t })));
  for (let a = M.AN_MIN; a <= M.AN_MAX; a++) $('annee').append(el('option', { value: String(a), textContent: String(a) }));
  for (const [j, t, nom] of [[1, 'L', 'lundi'], [2, 'M', 'mardi'], [3, 'M', 'mercredi'], [4, 'J', 'jeudi'], [5, 'V', 'vendredi'], [6, 'S', 'samedi'], [0, 'D', 'dimanche']]) {
    const i = el('input', { type: 'checkbox', id: 'no-' + j, ariaLabel: nom }); i.onchange = () => changer(k => { k.nonOuvres = k.nonOuvres.filter(x => x !== j).concat(i.checked ? j : []); }); $('nonouvres').append(el('label', { title: nom }, i, t));
  }
  const lier = (id, f) => { $(id).onchange = ev => changer(k => f(k, ev.target)); };
  lier('annee', (k, e) => { k.annee = Number(e.value); }); lier('nb', (k, e) => { k.nb = Number(e.value); }); lier('alsace', (k, e) => { k.alsace = e.checked; }); lier('feries-etat', (k, e) => { k.feries.etat = e.value; });
  lier('ponts-actif', (k, e) => { k.ponts.actif = e.checked; }); lier('ponts-etat', (k, e) => { k.ponts.etat = e.value; }); lier('ponts-titre', (k, e) => { k.ponts.titre = e.value; });
  lier('zone', (k, e) => { k.vacances.zone = e.value; }); lier('vacances-etat', (k, e) => { k.vacances.etat = e.value; });

  $('exporter').onclick = () => {
    const evts = M.evenements(c, V), nom = 'calendrier-' + c.annee + (c.nb > 1 ? '-' + (c.annee + c.nb - 1) : '') + '.ics';
    telecharger(nom, 'text/calendar;charset=utf-8', M.ics(evts)); message(nom + ' créé : ' + nb(evts.length, 'événement', 'événements') + '. Il est dans vos téléchargements.');
  };
  $('sauver').onclick = () => telecharger('custom-i-calendar-reglages.json', 'application/json', JSON.stringify(c, null, 2) + '\n');
  $('ouvrir').onclick = () => $('fichier').click();
  $('fichier').onchange = async ev => {
    const f = ev.target.files[0], avant = c; ev.target.value = ''; if (!f) return;
    try {
      if (f.size > OCTETS_MAX) throw Error(); const o = JSON.parse(await f.text()); if (!o || o.version !== 1 || !Array.isArray(o.perso)) throw Error();
      remplacer(o); const perdues = o.perso.length - c.perso.length; message('Réglages repris de ' + M.texte(f.name) + (perdues ? '. Périodes non valables ignorées : ' + perdues : '') + '.', 'Annuler', () => remplacer(avant));
    } catch { message('Ce fichier n’est pas un fichier de réglages de Custom_i-Calendar. Rien n’a changé.'); }
  };
  $('effacer').onclick = () => { const avant = c; remplacer(null); try { localStorage.removeItem(CLE); localStorage.removeItem(CLE_MAJ); } catch { /* rien n'était gardé */ } message('Réglages et périodes effacés.', 'Annuler', () => remplacer(avant)); };
  // Nouvelle version : seule requête de la page, en lecture, vers la seule adresse permise par la politique de sécurité. Rien n'est envoyé ; seul le numéro de version est lu, et il est contrôlé.
  const annoncer = v => { const plus = M.plusRecente(v, VERSION); $('maj-avis').hidden = !plus; $('maj-texte').textContent = plus ? 'La version ' + M.version(v).join('.') + ' est disponible.' : ''; return plus; };
  const derniere = async () => {
    const r = await fetch('https://api.github.com/repos/abarthau/Custom_i-Calendar/releases/latest', { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (r.status === 404) return null; if (!r.ok) throw Error(); const v = (await r.json())?.tag_name; if (!M.version(v)) throw Error(); return v;
  };
  const suiviMaj = () => { try { const o = JSON.parse(localStorage.getItem(CLE_MAJ)); return { jour: M.jour(o.jour) === null ? '' : o.jour, version: M.version(o.version) ? o.version : '' }; } catch { return { jour: '', version: '' }; } };
  const noterMaj = (jour, version) => { try { localStorage.setItem(CLE_MAJ, JSON.stringify({ jour, version })); return true; } catch { return false; } };
  const aujourdhui = () => { const d = new Date(); return M.iso(M.D(d.getFullYear(), d.getMonth() + 1, d.getDate())); };
  lier('maj', (k, e) => { k.maj = e.checked; });
  $('maj-verifier').onclick = async () => {
    const b = $('maj-verifier'), dire = t => { $('maj-etat').textContent = t; }; b.disabled = true; dire('Recherche…');
    try { const v = await derniere(); noterMaj(aujourdhui(), v || ''); dire(annoncer(v) ? $('maj-texte').textContent : v ? 'Vous avez la dernière version (' + VERSION + ').' : 'Aucune version n’est encore publiée.'); }
    catch { dire('GitHub n’a pas répondu comme prévu. Vérifiez votre connexion, puis réessayez.'); } finally { b.disabled = false; }
  };
  // À l'ouverture : la date est notée avant la requête, pour ne pas dépasser un essai par jour, même hors connexion. Un échec reste silencieux.
  (async () => {
    const s = suiviMaj(), jour = aujourdhui(); if (!c.maj) return; annoncer(s.version); if (s.jour === jour || !noterMaj(jour, s.version)) return;
    try { const v = await derniere(); noterMaj(jour, v || ''); annoncer(v); } catch { /* hors connexion : prochain essai demain */ }
  })();
  // La même page ouverte dans un autre onglet : reprendre ses changements plutôt que les écraser.
  addEventListener('storage', ev => { if (ev.key === CLE || ev.key === null) { c = M.normaliser(lire()); afficher(); } });
  $('releve').textContent = fDate(M.jour(V.releve)); afficher();
})();
