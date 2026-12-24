# Grille ANSSI

L'ANSSI publie un guide pour les développeurs d'applications web : [*Recommandations pour la mise en œuvre d'un site web : maîtriser les standards de sécurité côté navigateur*](https://cyber.gouv.fr/uploads/2013/05/anssi-guide-recommandations_mise_en_oeuvre_site_web_maitriser_standards_securite_cote_navigateur-v2.0.pdf) (version 2.0, avril 2021). Il compte 63 recommandations, numérotées R1 à R63.

Custom_i-Calendar est un fichier ouvert dans Edge ou Chrome, sans serveur, et sans compte. Les recommandations sur le serveur web sont donc sans objet. Les autres sont vérifiées à chaque envoi sur GitHub :

- [`test/anssi.test.js`](../test/anssi.test.js) (« code ») lit le code et la page livrée ;
- [`test/navigateur.js`](../test/navigateur.js) (« navigateur ») ouvre la page dans un vrai navigateur et essaie de contourner ses protections.

| N° | Recommandation, en résumé | Pour Custom_i-Calendar | Vérifié par |
| --- | --- | --- | --- |
| R1 à R3 | HTTPS, HSTS, certificats | Sans objet : pas de serveur. La seule connexion, vers GitHub, passe par HTTPS | |
| R4 | Construire la page par le DOM | **Appliquée** : aucun texte ne devient du HTML | code, navigateur |
| R5 | Séparer données, structure, style et code | **Appliquée** : le HTML ne contient ni code ni style | code |
| R6 | Annoncer le type de chaque ressource | Sans objet : pas de serveur. La page annonce son encodage | |
| R7, R8 | Échapper et contrôler les données venues d'ailleurs | **Appliquée** : 1 000 fichiers de réglages falsifiés sont essayés | code, navigateur |
| R9, R10 | Interdire l'évaluation de code | **Appliquée** | code, navigateur |
| R11, R12 | Intégrité des scripts et des styles | **Appliquée** : chacun est reconnu à son empreinte SHA-256 | code, navigateur |
| R13, R16 | Politique de sécurité (CSP), tout interdit par défaut | **Appliquée** : `default-src 'none'` | code |
| R14 | Politique dans l'en-tête HTTP | Variante R14- : sans serveur, la politique est dans la page | code |
| R15 | Pas de contenu intégré, pas de mot-clé « unsafe » | **Appliquée** : aucun « unsafe ». Scripts et styles sont dans la page, puisque tout tient dans un fichier, mais seulement s'ils correspondent à leur empreinte | code, navigateur |
| R17, R18 | Empêcher l'affichage dans un cadre | Sans objet pour un fichier local. Si vous placez la page sur un serveur web, ajoutez l'en-tête `Content-Security-Policy: frame-ancestors 'none'` | |
| R19 | Rapports de violation | **Appliquée** : aucun rapport envoyé | code |
| R20 | Limiter les requêtes silencieuses | **Appliquée** : ni préchargement ni `ping` ; une seule adresse peut être jointe, chez GitHub | code, navigateur |
| R21, R22 | Provenance (Referer) | **Appliquée** : jamais envoyée | code |
| R23, R24 | Pas de données sensibles dans le stockage du navigateur | **Partielle** : les réglages et les périodes, donc vos absences, y restent sans chiffrement, avec la date de la dernière recherche de version. **Tout effacer** les supprime | code, navigateur |
| R25 | Interdire Web SQL | **Appliquée** | code |
| R26 à R33 | Cookies | **Appliquée** : aucun cookie | code, navigateur |
| R34 à R44 | Appels réseau, CORS, requêtes forgées | **Appliquée** : un seul appel `fetch`, en lecture et sans identifiants, vers une adresse exacte. Le reste est sans objet : pas de serveur à protéger | code, navigateur |
| R45 | Liens externes | **Appliquée** : deux liens, vers la dernière version et vers PayPal pour les dons, en `rel="noopener noreferrer"` | code, navigateur |
| R46 | Isoler la page des autres fenêtres (COOP) | Sans objet : en-tête de serveur | |
| R47 | Mode strict | **Appliquée** dans tous les fichiers de la page | code |
| R48 à R56 | Travailleurs, cadres, messages entre fenêtres | Sans objet : aucun n'est utilisé, ce qui est vérifié | code |
| R57, R58 | `document.domain`, JSON-P | **Appliquée** : absents | code |
| R59, R60 | Profils de déploiement | Sans objet : un seul fichier, le même pour tous | |
| R61 à R63 | Composants tiers limités, à jour, non modifiés | **Appliquée** : aucun composant tiers | code |

## Au-delà du guide

- **Trusted Types** : le navigateur refuse de transformer un texte en HTML ou en code, sans aucune exception.
- **CodeQL** analyse le code à chaque envoi et chaque semaine.
- **Automatisations GitHub** figées par empreinte, avec des droits réduits.

## À savoir

Cette grille est tenue par le projet. Ce n'est ni une certification ni un audit par l'ANSSI ou par un organisme indépendant.
