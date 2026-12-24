// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
// Assemble src/ en un seul fichier : Custom_i-Calendar.html. Lancer : node build.js (après toute modification de src/ ou de package.json).
// Le résultat est reproductible : GitHub reconstruit la page et vérifie qu'elle est identique à celle du dépôt.
'use strict';
const fs = require('fs'), path = require('path'), { version } = require('./package.json');
const lire = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n').replaceAll('__VERSION__', version);
const empreinte = s => "'sha256-" + require('crypto').createHash('sha256').update(s).digest('base64') + "'";
const css = '\n' + lire('src/style.css'), scripts = ['moteur.js', 'vacances.js', 'app.js'].map(f => '\n' + lire('src/' + f).replace(/<\/script/gi, '<\\/script'));
// Politique de sécurité : tout est interdit, sauf ces scripts et cette feuille de style, reconnus à leur empreinte, et l'icône intégrée. Une seule adresse peut être jointe : la dernière version publiée sur GitHub.
const csp = ["default-src 'none'", 'script-src ' + scripts.map(empreinte).join(' '), 'style-src ' + empreinte(css), 'img-src data:', 'connect-src https://api.github.com/repos/abarthau/Custom_i-Calendar/releases/latest', "base-uri 'none'", "form-action 'none'", "object-src 'none'", "require-trusted-types-for 'script'", "trusted-types 'none'"].join('; ');
// Logo : docs/icone.svg, repris dans l'onglet et dans l'en-tête de la page.
const logo = lire('docs/icone.svg').trim(), icone = 'data:image/svg+xml,' + encodeURIComponent(logo), entete = logo.replace(/ xmlns="[^"]*"| role="img"| aria-label="[^"]*"/g, '').replace('<svg', '<svg aria-hidden="true"');
fs.writeFileSync(path.join(__dirname, 'Custom_i-Calendar.html'), `<!DOCTYPE html>
<!--
Custom_i-Calendar ${version}
Copyright (C) 2026 abarthau

Ce programme est un logiciel libre : vous pouvez le redistribuer et/ou le modifier
selon les termes de la GNU General Public License publiee par la Free Software
Foundation, version 3 ou (a votre choix) toute version ulterieure.
Il est distribue SANS AUCUNE GARANTIE. Le texte complet de la licence suit.

${lire('LICENSE').trim()}
-->
<html lang="fr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Custom_i-Calendar</title><link rel="icon" href="${icone}"><style>${css}</style></head><body>
${lire('src/page.html').replace('__LOGO__', () => entete)}${scripts.map(s => '<script>' + s + '</script>\n').join('')}</body></html>
`);
