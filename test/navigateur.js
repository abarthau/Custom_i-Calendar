// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE. SPDX-License-Identifier: GPL-3.0-or-later
// Ouvre Custom_i-Calendar.html dans Edge ou Chrome (sans fenêtre, profil jetable) et essaie de contourner ses protections. Aucune dépendance : protocole de débogage du navigateur.
// Lancer : node test/navigateur.js [capture.png]. Node.js 22 ou plus. Autre navigateur : variable NAVIGATEUR.
'use strict';
const A = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process'), { pathToFileURL } = require('url');
const PF = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
const exe = [process.env.NAVIGATEUR, ...PF.flatMap(p => [path.join(p, 'Microsoft/Edge/Application/msedge.exe'), path.join(p, 'Google/Chrome/Application/chrome.exe')]), '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f => f && fs.existsSync(f));
const API = 'https://api.github.com/repos/abarthau/Custom_i-Calendar/releases/latest';
const attendre = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!exe) throw Error('Edge ou Chrome introuvable : indiquez son chemin dans la variable NAVIGATEUR.'); if (typeof WebSocket === 'undefined') throw Error('Node.js 22 ou plus est nécessaire.');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cic-')), tele = path.join(tmp, 'telechargements'); fs.mkdirSync(tele);
  // GitHub : la page testée est la nôtre et la machine est jetable, le bac à sable du navigateur n'y est pas toujours disponible.
  const nav = spawn(exe, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + path.join(tmp, 'profil'), '--no-first-run', '--disable-gpu', '--disable-extensions', ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let ws;
  try {
    const url = await new Promise((ok, ko) => { let s = ''; const t = setTimeout(() => ko(Error('Le navigateur ne répond pas')), 30000); nav.on('error', ko); nav.stderr.on('data', d => { s += d; const m = s.match(/ws:\/\/\S+/); if (m) { clearTimeout(t); ok(m[0]); } }); });
    ws = new WebSocket(url); await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = () => ko(Error('Connexion au navigateur impossible')); });
    let n = 0, session, reponse = { code: 404, corps: '{}' }; const suites = new Map(), evts = [], appels = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const s = suites.get(d.id); suites.delete(d.id); if (!s) return; if (d.error) s[1](Error(d.error.message)); else s[0](d.result); return; } evts.push(d);
      // GitHub n'est jamais joint pendant les tests : la réponse est simulée ici, et chaque demande est retenue.
      if (d.method === 'Fetch.requestPaused') { const q = d.params; appels.push(q.request); cdp('Fetch.fulfillRequest', { requestId: q.requestId, responseCode: reponse.code, responseHeaders: [{ name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Content-Type', value: 'application/json' }], body: Buffer.from(reponse.corps).toString('base64') }).catch(() => {}); }
    };
    const cdp = (method, params = {}) => new Promise((ok, ko) => { suites.set(++n, [ok, ko]); ws.send(JSON.stringify({ id: n, method, params, sessionId: session })); });
    await cdp('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: tele });
    const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' }); session = (await cdp('Target.attachToTarget', { targetId, flatten: true })).sessionId;
    for (const d of ['Page', 'Network', 'Runtime', 'Log']) await cdp(d + '.enable');
    await cdp('Fetch.enable', { patterns: [{ urlPattern: 'https://api.github.com/*' }] });
    await cdp('Emulation.setDeviceMetricsOverride', { width: 1400, height: 1000, deviceScaleFactor: 1, mobile: false }); await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
    const js = async f => { const r = await cdp('Runtime.evaluate', { expression: '(' + f + ')()', awaitPromise: true, returnByValue: true, userGesture: true, allowUnsafeEvalBlockedByCSP: false }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception.description); return r.result.value; };
    const ouvrir = async () => { await cdp('Page.navigate', { url: pathToFileURL(path.join(__dirname, '../Custom_i-Calendar.html')).href }); for (let i = 0; i < 100; i++) { await attendre(50); if (await js(() => document.readyState === 'complete' && !!document.getElementById('titre')?.textContent)) return; } throw Error('La page ne s’affiche pas'); };
    const refus = () => evts.filter(e => !(e.params?.entry?.source === 'network' && e.params.entry.url === API) && (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') || e.method === 'Runtime.exceptionThrown').map(e => JSON.stringify(e.params)), verifie = t => console.log('✔ ' + t);

    reponse = { code: 200, corps: '{"tag_name":"v0.0.1"}' }; await ouvrir(); await attendre(300);
    A.equal(appels.length, 1); A.equal(appels[0].url, API); A.equal(appels[0].method, 'GET'); A.equal(appels[0].postData, undefined); A.ok(!Object.keys(appels[0].headers).some(k => /cookie|referer|authorization/i.test(k)), JSON.stringify(appels[0].headers));
    await ouvrir(); await attendre(300); A.equal(appels.length, 1); A.equal(await js(() => document.getElementById('maj-avis').hidden), true); verifie('nouvelle version : une demande par jour, sans donnée, cookie ni provenance');
    const chercher = async r => { reponse = r; return js(async () => { const $ = i => document.getElementById(i); $('maj-verifier').click(); for (let i = 0; i < 100 && $('maj-verifier').disabled; i++) await new Promise(z => setTimeout(z, 30)); return [$('maj-etat').textContent, !$('maj-avis').hidden]; }); };
    A.deepEqual(await chercher({ code: 200, corps: '{"tag_name":"v9.8.7"}' }), ['La version 9.8.7 est disponible.', true]); await ouvrir(); A.equal(await js(() => document.getElementById('maj-avis').hidden), false);
    A.deepEqual(await chercher({ code: 404, corps: '{}' }), ['Aucune version n’est encore publiée.', false]);
    for (const x of [{ code: 200, corps: '{"tag_name":"<img src=x onerror=window.pirate=1>"}' }, { code: 200, corps: 'pas du json' }, { code: 200, corps: 'null' }, { code: 403, corps: '{}' }]) A.match((await chercher(x))[0], /^GitHub n’a pas répondu comme prévu/);
    verifie('nouvelle version : annoncée si plus récente, réponse piégée ou erreur ignorée');
    const total = appels.length; await js(() => { document.getElementById('maj').click(); localStorage.removeItem('custom-i-calendar-maj'); }); await ouvrir(); await attendre(300); A.equal(appels.length, total); verifie('nouvelle version : aucune demande une fois la recherche désactivée');

    await js(() => {
      const $ = i => document.getElementById(i), mettre = (i, v) => { $(i).value = v; $(i).dispatchEvent(new Event('change')); }; mettre('annee', '2027'); mettre('zone', 'B');
      for (const [t, d, f, e] of [['Formation', '2027-03-15', '2027-03-19', 'WORKINGELSEWHERE'], ['Congés', '2027-08-02', '2027-08-20', 'OOF'], ['Salon', '2027-09-20', '2027-09-22', 'TENTATIVE']]) { $('p-titre').value = t; $('p-debut').value = d; $('p-fin').value = f; $('p-etat').value = e; $('p-ajouter').click(); }
    });
    if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    await js(() => document.getElementById('exporter').click());
    const ics = path.join(tele, 'calendrier-2027.ics'); for (let i = 0; i < 100 && !fs.existsSync(ics); i++) await attendre(50);
    const t = fs.readFileSync(ics, 'utf8'); A.equal((t.match(/^BEGIN:VEVENT/gm) || []).length, 23); A.ok(t.endsWith('END:VCALENDAR\r\n')); A.match(t, /X-MICROSOFT-CDO-BUSYSTATUS:OOF/); verifie('utilisation normale et fichier .ics téléchargé');
    await ouvrir(); A.equal(await js(() => document.querySelectorAll('#perso-liste li').length), 3); verifie('réglages retrouvés à la réouverture');
    A.deepEqual(refus(), []); verifie('aucun refus ni erreur pendant l’utilisation normale');

    A.ok(await js(() => { const $ = i => document.getElementById(i); $('p-titre').value = '<img src=x onerror="window.pirate=1"><script>window.pirate=1</' + 'script>'; $('p-debut').value = '2027-10-04'; $('p-ajouter').click(); return !document.querySelector('main img, main script, form img, form script') && $('perso-liste').textContent.includes('<img'); }));
    verifie('R4, R7 : un titre contenant du HTML reste du texte');
    A.ok(await js(async () => { const d = new DataTransfer(), $ = i => document.getElementById(i); d.items.add(new File([JSON.stringify({ version: 1, annee: 2027, ponts: { titre: '"><svg onload=window.pirate=1>' }, perso: [{ titre: '<script>window.pirate=1</' + 'script>', debut: '2027-01-04', fin: '2027-01-05', etat: '" onclick="' }] })], 'x.json')); $('fichier').files = d.files; $('fichier').dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 300)); return $('perso-liste').textContent.includes('<script>') && !document.querySelector('[onclick],[onload]'); }));
    verifie('R8 : un fichier de réglages piégé reste du texte');
    A.deepEqual(await js(() => ['innerHTML', 'outerHTML'].map(k => { const e = document.createElement('div'); document.body.append(e); try { e[k] = '<b>x</b>'; return 'permis'; } catch { return 'refusé'; } finally { e.remove(); } }).concat((() => { try { trustedTypes.createPolicy('pirate', { createHTML: s => s }); return 'permis'; } catch { return 'refusé'; } })())), ['refusé', 'refusé', 'refusé']);
    verifie('R4 : le navigateur refuse tout HTML écrit en texte');
    A.deepEqual(await js(() => [() => (0, eval)('1'), () => Function('return 1')(), () => setTimeout('window.pirate=1', 0)].map(f => { try { f(); return 'permis'; } catch { return 'refusé'; } })), ['refusé', 'refusé', 'refusé']); verifie('R9, R10 : le navigateur refuse l’évaluation de code');
    await js(async () => { const s = document.createElement('script'); try { s.textContent = 'window.pirate=1'; } catch { s.append('window.pirate=1'); } try { document.body.append(s); } catch { /* refusé */ } const b = document.createElement('button'); try { b.setAttribute('onclick', 'window.pirate=1'); } catch { /* refusé */ } document.body.append(b); b.click(); b.remove(); await new Promise(r => setTimeout(r, 200)); });
    A.equal(await js(() => window.pirate), undefined); verifie('R11, R15 : ni script ni gestionnaire ajoutés ne s’exécutent');
    A.equal(await js(() => { const s = document.createElement('style'); s.textContent = 'body{outline:7px solid red}'; document.head.append(s); const v = getComputedStyle(document.body).outlineWidth; s.remove(); return v; }) === '7px', false); verifie('R12, R15 : une feuille de style ajoutée est refusée');
    const avant = evts.length, sorties = await js(async () => {
      const u = 'https://exemple.invalid/', r = [], image = new Promise(ok => { const i = new Image(); i.onload = () => ok('permis'); i.onerror = () => ok('refusé'); i.src = u + 'i.png'; }), motifs = new Set(); document.addEventListener('securitypolicyviolation', e => motifs.add(e.effectiveDirective));
      for (const f of [() => fetch(u), () => fetch('data:,x'), () => fetch('https://api.github.com/user'), () => fetch('https://api.github.com/repos/abarthau/Custom_i-Calendar/issues', { method: 'POST', body: 'x' }), () => new Promise((ok, ko) => { const x = new XMLHttpRequest(); x.onload = ok; x.onerror = ko; x.open('GET', u); x.send(); })]) r.push(await f().then(() => 'permis', () => 'refusé'));
      navigator.sendBeacon(u, 'x'); try { const w = new WebSocket('wss://exemple.invalid/'); r.push(await new Promise(ok => { w.onopen = () => ok('permis'); w.onerror = () => ok('refusé'); })); } catch { r.push('refusé'); } r.push(await image);
      const c = document.createElement('iframe'); c.src = u; document.body.append(c); const f = document.createElement('form'); f.action = u; f.method = 'post'; document.body.append(f); f.submit(); await new Promise(z => setTimeout(z, 300)); c.remove(); f.remove(); return { r, motifs: [...motifs].sort() };
    });
    A.ok(sorties.r.every(x => x === 'refusé'), JSON.stringify(sorties)); A.deepEqual(sorties.motifs, ['connect-src', 'form-action', 'frame-src', 'img-src']);
    // Aucune réponse, et chaque demande a été arrêtée par la politique de sécurité (« csp ») avant de partir.
    const reseau = evts.slice(avant), id = new Set(reseau.filter(e => e.method === 'Network.requestWillBeSent' && /exemple\.invalid|api\.github\.com/.test(e.params.request.url)).map(e => e.params.requestId)), arret = new Set(reseau.filter(e => e.method === 'Network.loadingFailed' && e.params.blockedReason === 'csp').map(e => e.params.requestId));
    A.deepEqual([...id].filter(x => !arret.has(x)), []); verifie('R20, R34 à R44 : rien ne sort de la page (requête, image, cadre, formulaire, balise)');
    A.deepEqual(await js(() => { let u; const don = document.getElementById('don'), f = e => { u = e.target.href; e.preventDefault(); }; document.addEventListener('click', f); don.click(); document.removeEventListener('click', f); return [document.querySelectorAll('a[href]').length, u, don.rel, don.referrerPolicy || document.querySelector('meta[name=referrer]').content]; }), [2, 'https://paypal.me/ThankYouCaVino', 'noopener noreferrer', 'no-referrer']);
    verifie('R45 : lien de don isolé de la page et sans donnée ajoutée');
    A.equal(await js(() => { try { document.cookie = 'a=1'; } catch { /* refusé */ } return document.cookie; }), ''); verifie('R26 à R33 : aucun cookie');
    A.equal(await js(() => { document.getElementById('effacer').click(); return localStorage.length; }), 0); verifie('R23, R24 : « Tout effacer » ne laisse rien dans le navigateur');
  } finally {
    if (ws && ws.readyState === 1) { ws.send(JSON.stringify({ id: 1e9, method: 'Browser.close' })); await Promise.race([new Promise(r => nav.once('exit', r)), attendre(5000)]); } nav.kill();
    try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* le navigateur tient encore un fichier : dossier temporaire du système */ }
  }
})().catch(e => { console.error('✖ ' + (e.stack || e)); process.exitCode = 1; });
