# Sécurité

## Signaler une faille

Ne décrivez pas la faille dans une demande publique. Sur GitHub, ouvrez l'onglet **Security** du dépôt, puis **Report a vulnerability**.

Seule la dernière version publiée est corrigée.

## Protections

- **Une seule connexion possible.** La politique de sécurité de la page (CSP) n'autorise qu'une adresse exacte : celle de la dernière version de ce dépôt, chez GitHub. Elle est lue une fois par jour au plus à l'ouverture, ou sur clic, sans cookie ni identifiant. Aucune donnée de la page n'est envoyée, et seul le numéro de version est lu dans la réponse. Cette recherche se désactive dans la page.
- **Ni statistique, ni ressource externe.** Les deux liens externes, vers la dernière version sur GitHub et vers PayPal pour les dons, s'ouvrent dans un nouvel onglet, uniquement si vous cliquez dessus, sans transmettre de donnée de la page.
- **Code figé.** Seuls les scripts et la feuille de style de la page, reconnus à leur empreinte SHA-256, peuvent s'exécuter.
- **Pas d'injection.** Aucun texte ne peut devenir du HTML ou du code (Trusted Types, sans exception). Les titres sont nettoyés et échappés avant d'être écrits dans le fichier `.ics`.
- **Fichiers relus avec méfiance.** Un fichier de réglages est limité à 1 Mo, et seuls ses champs connus et valables sont repris.
- **Aucune dépendance**, ni dans la page ni dans les outils de développement.

Les tests vérifient ces points à chaque envoi sur GitHub, avec l'analyse CodeQL. Le suivi des 63 recommandations du guide de l'ANSSI est dans la [grille ANSSI](docs/GRILLE-ANSSI.md).

## Vérifier votre téléchargement

Chaque version est publiée avec le fichier `Custom_i-Calendar.html.sha256`. Dans PowerShell, depuis le dossier du téléchargement :

```powershell
(Get-FileHash .\Custom_i-Calendar.html -Algorithm SHA256).Hash.ToLower()
```

Le résultat doit être identique à la valeur du fichier `.sha256`.

## Limites

- Les réglages sont gardés dans le navigateur (`localStorage`), sans chiffrement. Une personne qui utilise la même session Windows peut les lire. Une autre page HTML ouverte depuis le même disque ou le même partage peut y accéder aussi. **Tout effacer** les supprime.
- GitHub voit l'adresse IP de votre connexion lors d'une recherche de version, comme tout site visité. Pour l'éviter dès la première ouverture, bloquez `api.github.com` ou ouvrez la page hors connexion, puis décochez la recherche.
- Le fichier `.ics` et le fichier de réglages contiennent vos absences en clair.
- Une extension du navigateur autorisée à lire les fichiers locaux peut voir la page.
- `npm run vacances` contacte data.education.gouv.fr. C'est un outil de développement : la page ne l'utilise pas.
