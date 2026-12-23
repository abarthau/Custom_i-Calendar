// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
// Protections de la page livrée, d'après les recommandations de l'ANSSI sur la sécurité côté navigateur.
'use strict';
const test = require('node:test'), A = require('node:assert/strict'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const lire = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), page = lire('Custom_i-Calendar.html'), src = ['moteur.js', 'vacances.js', 'app.js'].map(f => lire('src/' + f)).join('\n');
const csp = page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1], dir = n => (csp.split('; ').find(s => s.split(' ')[0] === n) || '').split(' ').slice(1);
const h = s => "'sha256-" + crypto.createHash('sha256').update(s).digest('base64') + "'";

test('tout est interdit par défaut, aucune connexion possible', () => {
  for (const n of ['default-src', 'connect-src', 'base-uri', 'form-action', 'object-src', 'trusted-types']) A.deepEqual(dir(n), ["'none'"], n);
  A.deepEqual(dir('require-trusted-types-for'), ["'script'"]); A.deepEqual(dir('img-src'), ['data:']); A.ok(!/unsafe|\*|https?:|report/.test(csp), csp);
});
test('chaque script et la feuille de style correspondent à leur empreinte', () => {
  const s = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => h(m[1])), c = [...page.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => h(m[1]));
  A.equal(s.length, 3); A.deepEqual(s, dir('script-src')); A.deepEqual(c, dir('style-src')); A.ok(page.indexOf('Content-Security-Policy') < page.indexOf('<style>'));
});
test('ni code ni style dans le HTML, aucune ressource ni lien externe', () => {
  const m = page.replace(/<!--[\s\S]*?-->|<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, '');
  A.ok(!/\son[a-z]+=|\sstyle=|javascript:|<(iframe|object|embed|a|img)\b|\ssrc=/i.test(m)); A.ok(!/https?:\/\//.test(m)); A.ok(!/url\(|@import/.test(lire('src/style.css'))); A.match(page, /<meta name="referrer" content="no-referrer">/);
});
test('le code n’utilise ni réseau, ni HTML en texte, ni évaluation, ni cookie', () => {
  A.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeer|\bimport\s*\(|serviceWorker|Worker\(/.test(src));
  A.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|srcdoc|createContextualFragment|createPolicy/.test(src));
  A.ok(!/\beval\b|\bFunction\s*\(|setTimeout\s*\(\s*['"`]|document\.cookie|window\.open|postMessage|location\s*=/.test(src));
});
test('aucune dépendance', () => { const p = JSON.parse(lire('package.json')); A.equal(p.dependencies, undefined); A.equal(p.devDependencies, undefined); });
