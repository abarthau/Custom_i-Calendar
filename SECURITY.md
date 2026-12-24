# Sécurité

## Signaler une faille

Ne décrivez pas la faille dans une demande publique. Sur GitHub, ouvrez l'onglet **Security** du dépôt, puis **Report a vulnerability**.

Seule la dernière version publiée est corrigée.

## Protections

- **Aucune connexion.** La politique de sécurité de la page (CSP) interdit toute requête (`connect-src 'none'`). Il n'y a ni recherche de mise à jour, ni statistique, ni ressource externe.
- **Code figé.** Seuls les scripts et la feuille de style de la page, reconnus à leur empreinte SHA-256, peuvent s'exécuter.
- **Pas d'injection.** Aucun texte ne peut devenir du HTML ou du code (Trusted Types, sans exception). Les titres sont nettoyés et échappés avant d'être écrits dans le fichier `.ics`.
- **Fichiers relus avec méfiance.** Un fichier de réglages est limité à 1 Mo, et seuls ses champs connus et valables sont repris.
- **Aucune dépendance**, ni dans la page ni dans les outils de développement.

Les tests vérifient ces points à chaque envoi sur GitHub, avec l'analyse CodeQL. Le suivi des 63 recommandations du guide de l'ANSSI est dans la [grille ANSSI](docs/GRILLE-ANSSI.md). Chaque version publiée est accompagnée de son empreinte SHA-256.

## Limites

- Les réglages sont gardés dans le navigateur (`localStorage`), sans chiffrement. Une personne qui utilise la même session Windows peut les lire. Selon le navigateur, une autre page HTML ouverte depuis un fichier local peut y accéder aussi.
- Le fichier `.ics` et le fichier de réglages contiennent vos absences en clair.
- Une extension du navigateur autorisée à lire les fichiers locaux peut voir la page.
- `npm run vacances` contacte data.education.gouv.fr. C'est un outil de développement : la page ne l'utilise pas.
