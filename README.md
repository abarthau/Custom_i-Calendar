<p align="center"><img src="docs/icone.svg" alt="Logo de Custom_i-Calendar" width="128" height="128"></p>

<h1 align="center">Custom_i-Calendar</h1>

<p align="center">Vos jours fériés, ponts, vacances scolaires et congés dans Outlook, déjà marqués « Absent du bureau ».</p>

<p align="center">
  <a href="https://github.com/abarthau/Custom_i-Calendar/releases/latest/download/Custom_i-Calendar.html"><b>Télécharger Custom_i-Calendar.html</b></a>
  · <a href="CHANGELOG.md">Versions</a>
  · <a href="SECURITY.md">Sécurité</a>
</p>

Custom_i-Calendar prépare un fichier iCalendar (`.ics`) à importer dans votre agenda professionnel. L'application tient dans une seule page HTML, à ouvrir dans Microsoft Edge ou Google Chrome : ni installation, ni serveur, ni compte. **Vos données ne sont jamais envoyées sur Internet.**

![Calendrier de l'année 2027 avec les jours fériés, les ponts, les vacances scolaires et trois périodes personnelles](docs/apercu.png)

## Prise en main

1. [Téléchargez la page](https://github.com/abarthau/Custom_i-Calendar/releases/latest/download/Custom_i-Calendar.html), rangez-la où vous voulez et ouvrez-la.
2. Choisissez l'année, la durée (1 à 3 ans) et vos jours non travaillés.
3. Réglez les jours fériés, les ponts, les vacances scolaires et vos périodes. Le calendrier suit chaque changement.
4. Cliquez sur **Créer le fichier .ics**, puis [importez-le dans votre agenda](#importer-dans-lagenda).

### Jours fériés, ponts et vacances scolaires

![Un pont décoché puis recoché, le titre « Pont » remplacé par « RTT », puis le choix d'une zone de vacances](docs/feries-ponts-vacances.gif)

- **Jours fériés** : les 11 jours fériés français, plus le Vendredi saint et le 26 décembre avec l'option Alsace-Moselle. Décochez ceux que vous travaillez, comme la journée de solidarité.
- **Ponts** : un pont est un jour ouvré seul entre un jour férié et un autre jour non travaillé (week-end, autre jour férié ou jour choisi dans **Jours non travaillés**). Chaque pont peut être décoché, et leur titre changé. Un jour férié décoché ne crée pas de pont.
- **Vacances scolaires** : zone A, B, C ou Corse.

### Vos périodes, puis le fichier

![Ajout de congés, puis d'un salon à l'état « Provisoire », et création du fichier .ics](docs/periodes-et-export.gif)

Congés, formation, télétravail : donnez un titre, des dates et un état. Les périodes comptent en journées entières.

### Les états

| État | Dans Outlook | Par défaut pour |
| --- | --- | --- |
| Absent du bureau | Violet | Jours fériés, ponts, nouvelles périodes |
| Occupé(e) | Bleu | |
| Provisoire | Hachures | |
| Travaille ailleurs | Points | |
| Disponible | Sans couleur | Vacances scolaires |

L'état se choisit pour tous les jours fériés, pour tous les ponts, pour les vacances scolaires, et pour chacune de vos périodes.

## Importer dans l'agenda

| Agenda | Chemin |
| --- | --- |
| Outlook classique (Windows) | **Fichier**, **Ouvrir et exporter**, **Importer/Exporter**, « Importer un fichier iCalendar (.ics) », puis **Importer** |
| Nouvel Outlook, Outlook sur le web | **Calendrier**, **Ajouter un calendrier**, **Charger à partir d'un fichier**, puis votre calendrier principal |

- **Importez dans votre calendrier principal.** Dans Outlook classique, un double-clic sur le fichier ou « Ouvrir en tant que nouveau » crée un calendrier séparé, sans effet sur votre disponibilité.
- **Le nouvel Outlook** n'accepte l'import d'un fichier que pour certains comptes, dont les comptes professionnels Microsoft 365 (voir l'[aide de Microsoft](https://support.microsoft.com/fr-fr/outlook/training/import-calendars-into-outlook)).
- **Essayez d'abord avec une seule période** si votre agenda est partagé.
- **Avant un second import**, supprimez les événements du premier : selon l'agenda, ils sont mis à jour ou ajoutés en double. Dans Outlook, affichez le calendrier en liste et triez par catégorie : « Jours fériés », « Ponts », « Vacances scolaires » et « Périodes personnalisées ».
- **Hors d'Outlook**, seuls « occupé » et « disponible » existent : les autres états apparaissent comme occupés.

## Vos réglages

Ils sont gardés dans votre navigateur, sur votre poste. Ils ne suivent pas la page si vous changez de navigateur ou de poste, ni si vous la déplacez d'un partage réseau vers votre disque. Dans ces cas, utilisez **Enregistrer dans un fichier**, puis **Ouvrir un fichier**.

**Tout effacer** les supprime du navigateur.

## Mises à jour

À l'ouverture, une fois par jour au plus, la page demande à GitHub le numéro de la dernière version. Si elle est plus récente, un bandeau l'annonce. Rien ne s'installe tout seul : téléchargez la nouvelle page et mettez-la à la place de l'ancienne, au même endroit, pour garder vos réglages.

Cette recherche se désactive dans la rubrique **Mises à jour** de la page. C'est son seul accès à Internet, et rien de vos réglages n'est transmis.

## Sécurité et confidentialité

- La page ne peut joindre qu'une seule adresse, celle de la dernière version de ce dépôt. Le navigateur bloque toutes les autres.
- Elle n'utilise aucun composant tiers, aucun cookie et aucune statistique.
- Ses protections sont testées à chaque envoi de code, avec des attaques essayées dans un vrai navigateur.

Le détail, les limites et la façon de vérifier votre téléchargement sont dans [SECURITY.md](SECURITY.md). Le suivi des recommandations de l'ANSSI est dans la [grille ANSSI](docs/GRILLE-ANSSI.md).

## Dates des vacances scolaires

Elles viennent du [calendrier officiel](https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire/) du ministère de l'Éducation nationale (Licence Ouverte 2.0), relevé le 23 décembre 2026, et sont intégrées à la page.

| Zone | Dates connues jusqu'au |
| --- | --- |
| A, B, C | 4 juillet 2028, début des vacances d'été |
| Corse | 10 mai 2027, fin du pont de l'Ascension |

Au-delà, la page affiche une alerte. Les années suivantes seront ajoutées dans une nouvelle version, après leur publication.

## Développement

Node.js 22 ou plus, sans aucune dépendance à installer. Le code est dans `src/` ; `Custom_i-Calendar.html` est produit par l'assemblage et ne se modifie pas à la main.

| Commande | Effet |
| --- | --- |
| `npm run build` | Assemble `src/` dans `Custom_i-Calendar.html` |
| `npm test` | Vérifie les calculs, le fichier `.ics` et la grille ANSSI |
| `npm run test:navigateur` | Ouvre la page dans Edge ou Chrome, sans fenêtre, et essaie de contourner ses protections |
| `npm run vacances` | Relève les dates officielles des vacances scolaires |

Sous Windows, `npm` ne fonctionne pas depuis un chemin réseau `\\serveur\…` : associez d'abord une lettre de lecteur au partage.

**Publier une version** : changez le numéro dans `package.json`, complétez [CHANGELOG.md](CHANGELOG.md), lancez `npm run build` et les tests, envoyez le tout sur `main`, puis envoyez une étiquette du même numéro (`v1.0.0` pour la version 1.0.0). GitHub relance les tests et publie la page avec son empreinte.

## Soutenir

Custom_i-Calendar est gratuit, développé à mes heures perdues. Un don est le bienvenu, jamais obligatoire : **[paypal.me/ThankYouCaVino](https://paypal.me/ThankYouCaVino)**. Merci !

## Licence

© 2026 abarthau. Logiciel libre sous licence [GNU GPL v3 ou ultérieure](LICENSE), sans garantie.
