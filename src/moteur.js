// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
// Moteur : jours fériés, ponts, vacances scolaires, périodes personnelles et fichier iCalendar. Aucun accès à la page ni au réseau.
// Un jour est un nombre entier (jours depuis le 1er janvier 1970, UTC) : ni fuseau ni changement d'heure. « fin » est toujours exclue.
const Moteur = (() => { 'use strict';
  const MS = 86400000, AN_MIN = 2026, AN_MAX = 2040, NB_MAX = 3, PERSO_MAX = 500, TITRE_MAX = 120;
  const ETATS = { OOF: 'Absent du bureau', BUSY: 'Occupé(e)', TENTATIVE: 'Provisoire', WORKINGELSEWHERE: 'Travaille ailleurs', FREE: 'Disponible' };
  const ZONES = ['A', 'B', 'C', 'Corse'];
  const D = (a, m, j) => Date.UTC(a, m - 1, j) / MS, iso = n => new Date(n * MS).toISOString().slice(0, 10), annee = n => new Date(n * MS).getUTCFullYear();
  const jourSemaine = n => (((n + 4) % 7) + 7) % 7; // 0 = dimanche
  // Date ISO → jour, ou null si elle n'existe pas (2027-02-30) ou sort des bornes.
  const jour = s => {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    const [a, m, j] = s.split('-').map(Number), n = D(a, m, j);
    return a >= 2000 && a <= 2100 && iso(n) === s ? n : null;
  };

  // Dimanche de Pâques (calcul grégorien de Meeus).
  const paques = a => {
    const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((8 * c + 13) / 25), h = (19 * b + c - e - g + 15) % 30;
    const i = Math.floor(d / 4), k = d % 4, l = (32 + 2 * f + 2 * i - h - k) % 7, m = Math.floor((b + 11 * h + 22 * l) / 451), p = h + l - 7 * m + 114;
    return D(a, Math.floor(p / 31), p % 31 + 1);
  };
  // Jours fériés français d'une année : jour → nom. Deux fêtes le même jour partagent la même entrée.
  const feriesAnnee = (a, alsace) => {
    const P = paques(a), m = new Map(), l = [[D(a, 1, 1), 'Jour de l’an'], [P + 1, 'Lundi de Pâques'], [D(a, 5, 1), 'Fête du Travail'], [D(a, 5, 8), 'Victoire 1945'], [P + 39, 'Ascension'], [P + 50, 'Lundi de Pentecôte'],
      [D(a, 7, 14), 'Fête nationale'], [D(a, 8, 15), 'Assomption'], [D(a, 11, 1), 'Toussaint'], [D(a, 11, 11), 'Armistice 1918'], [D(a, 12, 25), 'Noël']];
    if (alsace) l.push([P - 2, 'Vendredi saint'], [D(a, 12, 26), 'Saint-Étienne']);
    for (const [j, nom] of l.sort((x, y) => x[0] - y[0])) m.set(j, m.has(j) ? m.get(j) + ' et ' + nom : nom);
    return m;
  };

  const defaut = (auj = new Date()) => ({
    version: 1, annee: Math.min(AN_MAX, Math.max(AN_MIN, auj.getFullYear() + (auj.getMonth() >= 9 ? 1 : 0))), nb: 1, nonOuvres: [0, 6], alsace: false,
    feries: { etat: 'OOF', exclus: [] }, ponts: { actif: true, etat: 'OOF', titre: 'Pont', exclus: [] }, vacances: { zone: '', etat: 'FREE' }, maj: true, perso: []
  });
  // Texte sur une ligne, sans caractère de contrôle ni marque d'inversion du sens d'écriture.
  const texte = (s, repli = '') => [...(typeof s === 'string' ? s.slice(0, 2000).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim() : '')].slice(0, TITRE_MAX).join('').toWellFormed().trim() || repli;
  // Configuration lue (navigateur ou fichier) → configuration sûre : seuls les champs connus et valides sont repris, le reste est ignoré.
  const normaliser = (o, auj) => {
    const d = defaut(auj), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), etat = (e, r) => (typeof e === 'string' && Object.hasOwn(ETATS, e) ? e : r);
    const ent = (x, min, max, r) => (Number.isInteger(x) && x >= min && x <= max ? x : r), dates = x => (Array.isArray(x) ? [...new Set(x.slice(0, 1000).filter(s => jour(s) !== null))].sort() : []);
    o = obj(o); const f = obj(o.feries), p = obj(o.ponts), v = obj(o.vacances), ids = new Set(), perso = [];
    for (const q of (Array.isArray(o.perso) ? o.perso : []).slice(0, PERSO_MAX)) {
      const x = obj(q), a = jour(x.debut), b = jour(x.fin); if (a === null || b === null || b < a) continue;
      const id = typeof x.id === 'string' && /^[a-z0-9-]{8,40}$/.test(x.id) && !ids.has(x.id) ? x.id : nouvelId(); ids.add(id);
      perso.push({ id, titre: texte(x.titre, 'Période'), debut: x.debut, fin: x.fin, etat: etat(x.etat, 'OOF') });
    }
    return {
      version: 1, annee: ent(o.annee, AN_MIN, AN_MAX, d.annee), nb: ent(o.nb, 1, NB_MAX, 1), alsace: o.alsace === true,
      nonOuvres: Array.isArray(o.nonOuvres) ? [0, 1, 2, 3, 4, 5, 6].filter(j => o.nonOuvres.includes(j)) : d.nonOuvres,
      feries: { etat: etat(f.etat, 'OOF'), exclus: dates(f.exclus) }, ponts: { actif: p.actif !== false, etat: etat(p.etat, 'OOF'), titre: texte(p.titre, 'Pont'), exclus: dates(p.exclus) },
      vacances: { zone: ZONES.includes(v.zone) ? v.zone : '', etat: etat(v.etat, 'FREE') }, maj: o.maj !== false, perso
    };
  };
  const nouvelId = () => globalThis.crypto.randomUUID();

  const bornes = c => [D(c.annee, 1, 1), D(c.annee + c.nb, 1, 1)];
  // Tous les jours fériés de la période, y compris ceux que l'on a décochés (travaillés).
  const feries = c => {
    const l = []; for (let a = c.annee; a < c.annee + c.nb; a++) for (const [j, nom] of feriesAnnee(a, c.alsace)) l.push({ jour: j, nom, actif: !c.feries.exclus.includes(iso(j)) });
    return l;
  };
  // Pont : un seul jour ouvré, entouré de deux jours non ouvrés dont au moins un férié. Un férié décoché est un jour ouvré.
  const ponts = c => {
    const F = new Set(), [a, b] = bornes(c), l = [];
    for (let y = c.annee - 1; y <= c.annee + c.nb; y++) for (const j of feriesAnnee(y, c.alsace).keys()) if (!c.feries.exclus.includes(iso(j))) F.add(j);
    const libre = j => F.has(j) || c.nonOuvres.includes(jourSemaine(j));
    for (let j = a; j < b; j++) if (!libre(j) && libre(j - 1) && libre(j + 1) && (F.has(j - 1) || F.has(j + 1))) l.push({ jour: j, actif: !c.ponts.exclus.includes(iso(j)) });
    return l;
  };
  // Vacances de la zone qui touchent la période. « reprise » est le jour du retour en classe : il n'est pas compris.
  const vacances = (c, V) => {
    const z = V.zones[c.vacances.zone], [a, b] = bornes(c); if (!z) return { liste: [], jusqua: null, complet: true };
    const jusqua = jour(z.jusqua);
    return { liste: z.periodes.map(([nom, d, r]) => ({ nom, debut: jour(d), fin: jour(r) })).filter(p => p.debut < b && p.fin > a), jusqua, complet: jusqua >= b };
  };
  const evenements = (c, V) => {
    const [a, b] = bornes(c), l = [], z = c.vacances.zone;
    for (const f of feries(c)) if (f.actif) l.push({ uid: 'ferie-' + iso(f.jour), type: 'ferie', titre: f.nom, debut: f.jour, fin: f.jour + 1, etat: c.feries.etat });
    if (c.ponts.actif) for (const p of ponts(c)) if (p.actif) l.push({ uid: 'pont-' + iso(p.jour), type: 'pont', titre: c.ponts.titre, debut: p.jour, fin: p.jour + 1, etat: c.ponts.etat });
    for (const v of vacances(c, V).liste) l.push({ uid: 'vacances-' + z.toLowerCase() + '-' + iso(v.debut), type: 'vacances', titre: v.nom + (z === 'Corse' ? ' (Corse)' : ' (zone ' + z + ')'), debut: v.debut, fin: v.fin, etat: c.vacances.etat });
    for (const p of c.perso) { const d = jour(p.debut), f = jour(p.fin) + 1; if (d < b && f > a) l.push({ uid: 'perso-' + p.id, type: 'perso', titre: p.titre, debut: d, fin: f, etat: p.etat }); }
    return l.sort((x, y) => x.debut - y.debut || x.fin - y.fin || (x.uid < y.uid ? -1 : 1));
  };

  // iCalendar (RFC 5545) : texte échappé, lignes de 75 octets au plus, coupées entre deux caractères.
  const TYPES = { ferie: 'Jours fériés', pont: 'Ponts', vacances: 'Vacances scolaires', perso: 'Périodes personnalisées' };
  const esc = s => texte(s).replace(/[\\;,]/g, '\\$&');
  const plier = s => {
    const enc = new TextEncoder(); let r = '', n = 0;
    for (const ch of s) { const o = enc.encode(ch).length; if (n + o > 75) { r += '\r\n '; n = 1; } r += ch; n += o; }
    return r;
  };
  // Les identifiants (UID) ne changent pas d'un export à l'autre et SEQUENCE augmente : un agenda qui les suit met à jour au lieu d'ajouter.
  const ics = (evts, maintenant = new Date()) => {
    const tampon = maintenant.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', seq = Math.max(0, Math.floor((maintenant - Date.UTC(2026, 0, 1)) / 60000)), d8 = n => iso(n).replaceAll('-', '');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//abarthau//Custom_i-Calendar//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    for (const e of evts) L.push('BEGIN:VEVENT', 'UID:' + e.uid + '@custom-i-calendar', 'DTSTAMP:' + tampon, 'SEQUENCE:' + seq, 'DTSTART;VALUE=DATE:' + d8(e.debut), 'DTEND;VALUE=DATE:' + d8(e.fin), 'SUMMARY:' + esc(e.titre), 'CATEGORIES:' + esc(TYPES[e.type]),
      'TRANSP:' + (e.etat === 'FREE' ? 'TRANSPARENT' : 'OPAQUE'), 'X-MICROSOFT-CDO-ALLDAYEVENT:TRUE', 'X-MICROSOFT-CDO-BUSYSTATUS:' + e.etat, 'X-MICROSOFT-CDO-INTENDEDSTATUS:' + e.etat, 'END:VEVENT');
    return L.concat('END:VCALENDAR', '').map(plier).join('\r\n');
  };
  // Numéro de version « 1.2.3 » ou « v1.2.3 » → [1, 2, 3], ou null. Rien d'autre n'est accepté d'une réponse de GitHub.
  const version = s => { const m = typeof s === 'string' && /^v?(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/.exec(s); return m ? m.slice(1).map(Number) : null; };
  const plusRecente = (a, b) => { const x = version(a), y = version(b); if (!x || !y) return false; const i = x.findIndex((n, k) => n !== y[k]); return i >= 0 && x[i] > y[i]; };
  return { version, plusRecente, ETATS, ZONES, TYPES, AN_MIN, AN_MAX, NB_MAX, PERSO_MAX, TITRE_MAX, D, iso, jour, annee, jourSemaine, paques, feriesAnnee, defaut, normaliser, nouvelId, texte, bornes, feries, ponts, vacances, evenements, ics };
})();
if (typeof module !== 'undefined') module.exports = Moteur;
