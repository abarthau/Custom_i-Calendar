// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
// Met à jour src/vacances.js depuis le calendrier officiel (ministère de l'Éducation nationale, data.education.gouv.fr, Licence Ouverte 2.0).
// Lancer : npm run vacances, puis npm run build. L'application, elle, ne contacte jamais ce site : les dates sont intégrées à la page.
'use strict';
const fs = require('fs'), path = require('path'), ZONES = { 'Zone A': 'A', 'Zone B': 'B', 'Zone C': 'C', Corse: 'Corse' };
const URL_API = 'https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-calendrier-scolaire/exports/json?where=' + encodeURIComponent('zones in ("Zone A","Zone B","Zone C","Corse")');
const paris = s => new Date(s).toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }), lendemain = s => new Date(Date.parse(s) + 864e5).toISOString().slice(0, 10);
(async () => {
  const rep = await fetch(URL_API, { signal: AbortSignal.timeout(30000) }); if (!rep.ok) throw Error('Réponse ' + rep.status);
  const zones = {};
  for (const z of Object.values(ZONES)) zones[z] = { jusqua: '', periodes: new Map() };
  for (const r of await rep.json()) {
    const z = zones[ZONES[r.zones]]; if (!z || r.annee_scolaire < '2025-2026' || r.population === 'Enseignants') continue;
    const nom = String(r.description).replaceAll("'", '’').trim(), d = paris(r.start_date), f = paris(r.end_date);
    if (!/^[\p{L}’ -]{3,60}$/u.test(nom) || !/^\d{4}-\d\d-\d\d$/.test(d) || !/^\d{4}-\d\d-\d\d$/.test(f) || f < d) throw Error('Ligne inattendue : ' + JSON.stringify(r));
    // « Début des Vacances d'Été » : la date de rentrée n'est pas encore publiée, la période n'est donc pas reprise.
    if (!/^Début/.test(nom)) z.periodes.set(nom + d, [nom, d, f === d ? lendemain(d) : f]);
    if (f > z.jusqua) z.jusqua = f;
  }
  for (const [n, z] of Object.entries(zones)) { z.periodes = [...z.periodes.values()].sort((a, b) => (a[1] < b[1] ? -1 : 1)); if (z.periodes.length < 5) throw Error('Trop peu de périodes : ' + n); }
  const corps = Object.entries(zones).map(([n, z]) => `  ${n}: { jusqua: '${z.jusqua}', periodes: [\n${z.periodes.map(p => '    ' + JSON.stringify(p)).join(',\n')}\n  ] }`).join(',\n');
  fs.writeFileSync(path.join(__dirname, '../src/vacances.js'), `// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE (les dates restent sous Licence Ouverte 2.0). SPDX-License-Identifier: GPL-3.0-or-later
// Fichier produit par outils/vacances.js : ne pas modifier à la main.
// Source : ministère de l'Éducation nationale, « Calendrier scolaire », data.education.gouv.fr, Licence Ouverte 2.0.
// Chaque période : nom, premier jour, jour de reprise des élèves (non compris). « jusqua » : dernière date publiée pour la zone.
'use strict';
const VACANCES = { releve: '${paris(Date.now())}', zones: {
${corps}
} };
if (typeof module !== 'undefined') module.exports = VACANCES;
`);
  console.log(Object.entries(zones).map(([n, z]) => `${n} : ${z.periodes.length} périodes, jusqu'au ${z.jusqua}`).join('\n'));
})().catch(e => { console.error('Calendrier non mis à jour :', e.message); process.exit(1); });
