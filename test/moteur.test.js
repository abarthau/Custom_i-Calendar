// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const test = require('node:test'), A = require('node:assert/strict'), M = require('../src/moteur.js'), V = require('../src/vacances.js');
const conf = o => M.normaliser({ ...M.defaut(new Date(2027, 0, 5)), annee: 2027, ...o }), ponts = c => M.ponts(c).map(p => M.iso(p.jour)), deplier = s => s.replace(/\r\n /g, '');

test('jours fériés : dates publiées de 2026, 2027 et 2028', () => {
  const l = a => [...M.feriesAnnee(a).keys()].map(M.iso).map(s => s.slice(5)).join(' ');
  A.equal(l(2026), '01-01 04-06 05-01 05-08 05-14 05-25 07-14 08-15 11-01 11-11 12-25');
  A.equal(l(2027), '01-01 03-29 05-01 05-06 05-08 05-17 07-14 08-15 11-01 11-11 12-25');
  A.equal(l(2028), '01-01 04-17 05-01 05-08 05-25 06-05 07-14 08-15 11-01 11-11 12-25');
  A.equal(M.iso(M.paques(2038)), '2038-04-25'); // Pâques le plus tardif possible
  A.deepEqual([...M.feriesAnnee(2027, true).keys()].map(M.iso).filter(s => ['2027-03-26', '2027-12-26'].includes(s)), ['2027-03-26', '2027-12-26']);
});
test('ponts : un jour ouvré seul entre un férié et un jour non travaillé', () => {
  A.deepEqual(ponts(conf({ annee: 2026 })), ['2026-01-02', '2026-05-15', '2026-07-13']);
  A.deepEqual(ponts(conf()), ['2027-05-07', '2027-11-12']);
  // Vendredi non travaillé : le mercredi 14 juillet 2027 crée un pont le jeudi 15, l'Ascension n'en crée plus
  A.deepEqual(ponts(conf({ nonOuvres: [0, 5, 6] })), ['2027-07-15']);
});
test('ponts : un férié travaillé ne crée pas de pont, un pont décoché n’est pas exporté', () => {
  A.deepEqual(ponts(conf({ feries: { etat: 'OOF', exclus: ['2027-05-06'] } })), ['2027-11-12']);
  const e = M.evenements(conf({ ponts: { actif: true, etat: 'BUSY', titre: 'RTT', exclus: ['2027-05-07'] } }), V).filter(x => x.type === 'pont');
  A.deepEqual(e.map(x => [M.iso(x.debut), x.titre, x.etat]), [['2027-11-12', 'RTT', 'BUSY']]);
  A.equal(M.evenements(conf({ ponts: { actif: false } }), V).filter(x => x.type === 'pont').length, 0);
});
test('par défaut : fériés et ponts « Absent du bureau », vacances absentes', () => {
  const e = M.evenements(conf(), V); A.equal(e.length, 13); A.ok(e.every(x => x.etat === 'OOF'));
});
test('vacances scolaires : zone choisie seulement, jour de reprise non compris', () => {
  const e = M.evenements(conf({ vacances: { zone: 'B', etat: 'FREE' } }), V).filter(x => x.type === 'vacances'), h = e.find(x => /Hiver/.test(x.titre));
  A.deepEqual([M.iso(h.debut), M.iso(h.fin), h.titre, h.etat], ['2027-02-20', '2027-03-08', 'Vacances d’Hiver (zone B)', 'FREE']);
  A.equal(e.length, 7); // Noël 2026 et Noël 2027 débordent sur l'année et sont compris
});
test('vacances scolaires : alerte quand les dates officielles manquent', () => {
  A.equal(M.vacances(conf({ vacances: { zone: 'A' } }), V).complet, true);
  A.equal(M.vacances(conf({ annee: 2028, vacances: { zone: 'A' } }), V).complet, false);
  A.equal(M.vacances(conf({ annee: 2028 }), V).complet, true);
});
test('vacances scolaires : données intégrées ordonnées et sans chevauchement', () => {
  A.deepEqual(Object.keys(V.zones), M.ZONES);
  for (const z of Object.values(V.zones)) { let fin = 0; for (const [, d, r] of z.periodes) { const a = M.jour(d), b = M.jour(r); A.ok(a !== null && b > a && a >= fin, d); fin = b; } A.ok(M.jour(z.jusqua) >= fin); }
});
test('périodes personnelles : chaque état, fin comprise, hors période ignorée', () => {
  const perso = Object.keys(M.ETATS).map((etat, i) => ({ id: 'periode-' + i, titre: 'P' + i, debut: '2027-06-0' + (i + 1), fin: '2027-06-1' + i, etat })).concat({ id: 'periode-9', titre: 'x', debut: '2029-01-01', fin: '2029-01-02', etat: 'OOF' });
  const e = M.evenements(conf({ perso }), V).filter(x => x.type === 'perso'); A.deepEqual(e.map(x => x.etat), Object.keys(M.ETATS)); A.equal(M.iso(e[0].fin), '2027-06-11');
});
test('iCalendar : structure, états, fins de ligne', () => {
  const s = M.ics(M.evenements(conf({ vacances: { zone: 'A', etat: 'FREE' } }), V), new Date('2026-12-23T21:00:00Z')), t = deplier(s);
  A.ok(s.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:') && s.endsWith('END:VCALENDAR\r\n')); A.ok(!/[^\r]\n|\r[^\n]/.test(s));
  A.equal((t.match(/BEGIN:VEVENT/g) || []).length, (t.match(/END:VEVENT/g) || []).length);
  A.match(t, /UID:pont-2027-05-07@custom-i-calendar\r\nDTSTAMP:20261223T210000Z\r\nSEQUENCE:\d+\r\nDTSTART;VALUE=DATE:20270507\r\nDTEND;VALUE=DATE:20270508\r\nSUMMARY:Pont\r\nCATEGORIES:Ponts\r\nTRANSP:OPAQUE\r\nX-MICROSOFT-CDO-ALLDAYEVENT:TRUE\r\nX-MICROSOFT-CDO-BUSYSTATUS:OOF\r\n/);
  A.match(t, /SUMMARY:Vacances d’Hiver \(zone A\)\r\nCATEGORIES:Vacances scolaires\r\nTRANSP:TRANSPARENT\r\n/);
  const u = [...t.matchAll(/UID:(.*)\r/g)].map(m => m[1]); A.equal(new Set(u).size, u.length);
});
test('iCalendar : un titre ne peut pas ajouter de ligne ; lignes de 75 octets au plus', () => {
  const titre = 'a;b,c\\d\r\nEND:VEVENT\u2028X:1\u202e ' + 'é😀'.repeat(60), s = M.ics([{ uid: 'x', type: 'perso', titre, debut: 20000, fin: 20001, etat: 'OOF' }]);
  A.equal((s.match(/^END:VEVENT/gm) || []).length, 1); A.ok(deplier(s).includes('SUMMARY:a\\;b\\,c\\\\d END:VEVENT X:1 é😀')); A.ok(!s.includes('\ufffd'));
  for (const l of s.split('\r\n')) A.ok(Buffer.byteLength(l) <= 75, l);
});
test('réglages lus : tout ce qui est inconnu ou non valable est écarté', () => {
  for (const x of [null, 3, 'a', [], { perso: 'x', nonOuvres: { includes: 1 }, feries: [], annee: 1e9, nb: '2' }]) { const c = M.normaliser(x); A.equal(c.nb, 1); A.deepEqual(c.perso, []); A.ok(M.evenements(c, V).length > 0); }
  const c = M.normaliser(JSON.parse('{"__proto__":{"x":1},"annee":2027,"feries":{"etat":"constructor","exclus":["2027-02-30","2027-05-06",7]},"vacances":{"zone":"toString"},"perso":[{"id":"<b>","titre":"  ","debut":"2027-01-01","fin":"2027-01-02","etat":"X"},{"titre":"envers","debut":"2027-01-02","fin":"2027-01-01"},null]}'));
  A.equal(c.x, undefined); A.equal(c.feries.etat, 'OOF'); A.deepEqual(c.feries.exclus, ['2027-05-06']); A.equal(c.vacances.zone, ''); A.equal(c.perso.length, 1); A.equal(c.perso[0].titre, 'Période'); A.match(c.perso[0].id, /^[0-9a-f-]{36}$/);
  A.deepEqual(M.normaliser(JSON.parse(JSON.stringify(c))), c);
});
test('nouvelle version : seul un numéro complet est accepté, comparaison par nombre', () => {
  for (const [a, b, r] of [['v1.0.1', '1.0.0', true], ['v1.10.0', '1.9.9', true], ['v2.0.0', '1.99.99', true], ['v1.0.0', '1.0.0', false], ['v0.9.9', '1.0.0', false], ['v1.0.1-beta', '1.0.0', false], ['<b>9.9.9</b>', '1.0.0', false], [null, '1.0.0', false], [{}, '1.0.0', false], ['v9.9', '1.0.0', false]]) A.equal(M.plusRecente(a, b), r, String(a));
  A.equal(M.normaliser({}).maj, true); A.equal(M.normaliser({ maj: false }).maj, false);
});
test('année proposée : la suivante à partir d’octobre', () => { A.equal(M.defaut(new Date(2026, 8, 30)).annee, 2026); A.equal(M.defaut(new Date(2026, 9, 1)).annee, 2027); });
