// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
// Grille ANSSI : « Recommandations pour la mise en œuvre d'un site web : maîtriser les standards de sécurité côté navigateur » (v2.0, 2021).
// Chaque test porte le numéro de la recommandation vérifiée ; le détail est dans docs/GRILLE-ANSSI.md. Le comportement réel du navigateur est vérifié dans test/navigateur.js.
'use strict';
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const M = require('../src/moteur.js'), V = require('../src/vacances.js'), racine = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(racine, f), 'utf8');
const FICHIERS = ['moteur.js', 'vacances.js', 'app.js'], src = Object.fromEntries(FICHIERS.map(f => [f, lire('src/' + f)])), tout = Object.values(src).join('\n'), page = lire('Custom_i-Calendar.html');
const csp = (page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '', dir = n => (csp.split('; ').find(s => s.split(' ')[0] === n) || '').split(' ').slice(1);
const API = 'https://api.github.com/repos/abarthau/Custom_i-Calendar/releases/latest', DON = 'https://paypal.me/ThankYouCaVino', PAGE = 'https://github.com/abarthau/Custom_i-Calendar/releases/latest';
const h = s => "'sha256-" + crypto.createHash('sha256').update(s).digest('base64') + "'", html = page.replace(/<!--[\s\S]*?-->|<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, '');

test('R4 : la page est construite par le DOM, jamais par du HTML en texte', () => { A.ok(!/innerHTML|outerHTML|insertAdjacentHTML|setHTML|document\.write|srcdoc|createContextualFragment|DOMParser/.test(tout)); });
test('R5 : le HTML de la page ne contient ni code ni style', () => { A.ok(!/\son[a-z]+=|\sstyle=|javascript:/i.test(html)); });
test('R7, R8 : 1 000 fichiers de réglages falsifiés sont ramenés à des valeurs sûres', () => {
  let g = 20210401; const alea = n => { g = (Math.imul(g, 1103515245) + 12345) >>> 0; return (g >>> 8) % n; }; // tirage reproductible
  const pieges = [null, true, -1, 1e308, '', '2027-02-30', '2027-05-06', '9999-12-31', '__proto__', 'constructor', '<script>alert(1)</script>', 'x\r\nEND:VEVENT\r\nBEGIN:VALARM', '\u202e\u0000\u2028', '\ud800', 'a'.repeat(5000), [], [[]], {}, { toString: 1 }, { length: 9 }, 'OOF', 2027, 3];
  const tirer = p => (p > 0 && alea(3) === 0 ? Array.from({ length: alea(4) }, () => tirer(p - 1)) : pieges[alea(pieges.length)]);
  const DATE = /^\d{4}-\d\d-\d\d$/, sur = t => typeof t === 'string' && t.length > 0 && [...t].length <= M.TITRE_MAX && !/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e]/.test(t) && t.isWellFormed();
  for (let i = 0; i < 1000; i++) {
    const o = {}; for (const k of ['version', 'annee', 'nb', 'nonOuvres', 'alsace', 'feries', 'ponts', 'vacances', 'perso']) if (alea(4)) o[k] = tirer(2);
    if (alea(2)) o.perso = Array.from({ length: 3 }, () => ({ id: tirer(0), titre: tirer(1), debut: alea(2) ? '2027-03-01' : tirer(0), fin: alea(2) ? '2027-03-05' : tirer(0), etat: tirer(0) }));
    if (alea(2)) o.ponts = { actif: tirer(0), titre: tirer(0), etat: tirer(0), exclus: tirer(1) };
    const c = M.normaliser(o), etats = [c.feries.etat, c.ponts.etat, c.vacances.etat, ...c.perso.map(p => p.etat)];
    A.ok(c.annee >= M.AN_MIN && c.annee <= M.AN_MAX && c.nb >= 1 && c.nb <= M.NB_MAX); A.ok(etats.every(e => Object.hasOwn(M.ETATS, e))); A.ok([c.ponts.titre, ...c.perso.map(p => p.titre)].every(sur));
    A.ok([...c.feries.exclus, ...c.ponts.exclus, ...c.perso.flatMap(p => [p.debut, p.fin])].every(d => DATE.test(d) && M.jour(d) !== null)); A.ok(['', ...M.ZONES].includes(c.vacances.zone));
    const e = M.evenements(c, V), l = M.ics(e).split('\r\n'); A.equal(l.filter(x => x === 'END:VEVENT').length, e.length); A.ok(!l.some(x => /^BEGIN:(?!VCALENDAR$|VEVENT$)/.test(x))); A.ok(l.every(x => !/[\r\n]/.test(x) && Buffer.byteLength(x) <= 75));
  }
  A.equal({}.x, undefined);
});
test('R7, R8 : la taille d’un fichier de réglages et le nombre de périodes sont limités', () => {
  A.match(src['app.js'], /f\.size > OCTETS_MAX/); const p = { titre: 'x', debut: '2027-01-01', fin: '2027-01-01', etat: 'OOF' }; A.equal(M.normaliser({ perso: Array(5000).fill(p) }).perso.length, M.PERSO_MAX);
});
test('R9, R10 : aucune évaluation de code', () => { A.ok(!/\beval\b|\bFunction\s*\(|set(Timeout|Interval)\s*\(\s*['"`]|\bimport\s*\(/.test(tout)); A.ok(!/unsafe-eval/.test(csp)); });
test('R11, R12 : scripts et feuille de style reconnus à leur empreinte, aucun script externe', () => {
  const s = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => h(m[1])), c = [...page.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => h(m[1]));
  A.equal(s.length, FICHIERS.length); A.deepEqual(s, dir('script-src')); A.equal(c.length, 1); A.deepEqual(c, dir('style-src')); A.ok(!/<script[^>]|<link[^>]+stylesheet|<(iframe|object|embed)\b/i.test(html));
});
test('R13, R14-, R16 : politique de sécurité dans la page, tout interdit par défaut', () => {
  for (const n of ['default-src', 'object-src', 'base-uri', 'form-action']) A.deepEqual(dir(n), ["'none'"], n); A.deepEqual(dir('img-src'), ['data:']); A.ok(page.indexOf('Content-Security-Policy') < page.indexOf('<style>'));
});
test('R15 : aucun mot-clé « unsafe », aucun joker, une seule adresse, complète', () => { A.ok(csp); A.ok(!/unsafe-|\*|strict-dynamic|http:|blob:/.test(csp), csp); A.deepEqual(csp.match(/https:[^\s;]+/g), [API]); for (const s of dir('script-src').concat(dir('style-src'))) A.match(s, /^'sha256-[A-Za-z0-9+/]{43}='$/); });
test('R19, R20 : aucun rapport envoyé, aucune requête silencieuse', () => {
  A.ok(!/report-uri|report-to/.test(csp)); A.ok(!/rel="?(prefetch|preconnect|dns-prefetch|preload|prerender)|\sping=|http-equiv="refresh"/i.test(html)); A.ok(!/url\(|@import/.test(lire('src/style.css'))); A.deepEqual(html.slice(html.indexOf('<body>')).match(/https?:\/\/[^"\s<]+/g), [PAGE, DON]);
});
test('R21, R22 : aucune adresse de provenance envoyée', () => { A.match(page, /<meta name="referrer" content="no-referrer">/); });
test('R23, R24 : deux enregistrements dans le navigateur, effaçables', () => {
  A.ok(!/sessionStorage|indexedDB|caches\./.test(tout)); A.deepEqual([...new Set([...tout.matchAll(/localStorage\.(\w+)\((\w+)/g)].map(m => m[1] + ' ' + m[2]))].sort(), ['getItem CLE', 'getItem CLE_MAJ', 'removeItem CLE', 'removeItem CLE_MAJ', 'setItem CLE', 'setItem CLE_MAJ']);
});
test('R25 à R33 : ni Web SQL, ni cookie', () => { A.ok(!/openDatabase|document\.cookie|cookieStore/.test(tout)); });
test('R34 à R44 : un seul appel réseau, en lecture, sans identifiants, vers la seule adresse permise', () => {
  A.deepEqual(dir('connect-src'), [API]); const l = [...tout.matchAll(/\bfetch\s*\((.*)/g)].map(m => m[1]); A.equal(l.length, 1); A.ok(l[0].startsWith("'" + API + "', { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error', ")); A.ok(!/method:|body:|headers:/.test(l[0]));
  A.ok(!/XMLHttpRequest|WebSocket|WebTransport|EventSource|sendBeacon|RTCPeerConnection/.test(tout)); });
test('R45 : deux liens externes, nouvelle version et dons, qui ne donnent pas la main sur la page', () => {
  const l = html.match(/<(a|area)\b[^>]*>/gi) || []; A.equal(l.length, 2); for (const [i, u] of [PAGE, DON].entries()) A.ok(l[i].includes('href="' + u + '" target="_blank" rel="noopener noreferrer"'), l[i]);
  A.ok(!/window\.open|target=|location\s*[.=]/.test(tout)); });
test('R47 : mode strict dans tous les fichiers', () => { for (const [f, s] of Object.entries(src)) A.match(s.replace(/^(\/\/[^\n]*\n)+/, ''), /^('use strict';|\(\(\) => \{ 'use strict';|const \w+ = \(\(\) => \{ 'use strict';)/, f); });
test('R48 à R58 : ni travailleur, ni cadre, ni message entre fenêtres, ni document.domain, ni JSON-P', () => { A.ok(!/Worker\b|postMessage|onmessage|'message',|createElement\(\s*'(iframe|script)'|document\.domain|BroadcastChannel/.test(tout)); });
test('R61 à R63 : aucun composant tiers', () => {
  const p = JSON.parse(lire('package.json')); for (const k of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) A.equal(p[k], undefined, k);
  A.deepEqual(fs.readdirSync(path.join(racine, 'src')).sort(), ['app.js', 'moteur.js', 'page.html', 'style.css', 'vacances.js']);
  for (const f of ['build.js', 'outils/vacances.js', 'test/moteur.test.js', 'test/anssi.test.js', 'test/navigateur.js']) for (const [, m] of lire(f).matchAll(/\brequire\('([^']+)'\)/g)) A.ok(m.startsWith('.') || require('node:module').isBuiltin(m), f + ' : ' + m);
});
test('Copyright : dans la page et dans chaque fichier de code', () => {
  A.match(page, /<footer>© 2026 abarthau\./); A.match(page, /Copyright \(C\) 2026 abarthau/); for (const f of ['src/moteur.js', 'src/vacances.js', 'src/app.js', 'src/style.css', 'build.js', 'outils/vacances.js', 'test/moteur.test.js', 'test/anssi.test.js', 'test/navigateur.js']) A.match(lire(f).split('\n')[0], /© 2026 abarthau.*GPL-3\.0-or-later/, f);
});
test('Au-delà du guide : Trusted Types sans aucune exception', () => { A.deepEqual(dir('require-trusted-types-for'), ["'script'"]); A.deepEqual(dir('trusted-types'), ["'none'"]); A.ok(!/createPolicy|trustedTypes/.test(tout)); });
test('Au-delà du guide : automatisations GitHub figées par empreinte, droits réduits', () => {
  for (const f of fs.readdirSync(path.join(racine, '.github/workflows'))) { const y = lire('.github/workflows/' + f); for (const [, u] of y.matchAll(/uses:\s*(\S+)/g)) A.match(u, /@[0-9a-f]{40}$/, f); A.match(y, /^permissions:\n {2}contents: read$/m, f); A.ok(!/pull_request_target/.test(y), f); }
});
