<p align="center"><img src="docs/icone.svg" alt="Logo de Custom_i-Calendar" width="128" height="128"></p>

<h1 align="center">Custom_i-Calendar</h1>

Prépare un fichier iCalendar (`.ics`) pour votre agenda professionnel : jours fériés, ponts, vacances scolaires et périodes personnelles, chacun avec son état (Absent du bureau, Occupé, Provisoire, Travaille ailleurs, Disponible).

L'application tient dans un seul fichier, `Custom_i-Calendar.html`, à ouvrir dans Microsoft Edge ou Google Chrome. Il n'y a ni installation, ni serveur, ni compte. **Rien n'est envoyé sur Internet : la page n'a pas le droit de s'y connecter.**

![L'année en un coup d'œil : jours fériés, ponts, vacances scolaires et périodes](docs/apercu.png)

## Utilisation

1. Ouvrez `Custom_i-Calendar.html`.
2. Choisissez l'année et la durée (1 à 3 ans), puis vos jours non travaillés.
3. Réglez les quatre rubriques ci-dessous. Le calendrier se met à jour à chaque changement.
4. Cliquez sur **Créer le fichier .ics**, puis importez-le dans votre agenda.

| Rubrique | Par défaut | Réglages |
| --- | --- | --- |
| Jours fériés | Absent du bureau | État, choix jour par jour, Alsace-Moselle |
| Ponts | Absent du bureau | État, titre, choix pont par pont |
| Vacances scolaires | Aucune zone | Zone A, B, C ou Corse, état (Disponible par défaut) |
| Mes périodes | Vide | Titre, dates, état propre à chaque période |

**Un pont** est un jour ouvré seul entre un jour férié et un autre jour non travaillé (week-end, autre jour férié ou jour choisi dans **Jours non travaillés**). Un jour férié décoché compte comme un jour travaillé et ne crée pas de pont.

## Importer dans Outlook

- **Outlook classique** : Fichier, Ouvrir et exporter, Importer/Exporter, « Importer un fichier iCalendar (.ics) », puis **Importer**. Un double-clic sur le fichier peut l'ouvrir comme un calendrier séparé, sans effet sur votre disponibilité.
- **Nouvel Outlook et Outlook sur le web** : Calendrier, Ajouter un calendrier, Charger à partir d'un fichier, puis votre calendrier principal.

Selon l'agenda, un second import met à jour les événements ou les ajoute en double. Chaque événement porte une catégorie (« Jours fériés », « Ponts », « Vacances scolaires », « Périodes personnalisées ») pour les retrouver et les supprimer ensemble.

« Absent du bureau », « Provisoire » et « Travaille ailleurs » sont des états propres à Outlook. Les autres agendas affichent « occupé » ou « disponible ».

## Vos données

Les réglages restent dans votre navigateur. **Enregistrer dans un fichier** permet de les sauvegarder ou de les reprendre sur un autre poste. Le détail des protections et de leurs limites est dans [SECURITY.md](SECURITY.md), et le suivi des recommandations de l'ANSSI dans la [grille ANSSI](docs/GRILLE-ANSSI.md).

## Vacances scolaires

Les dates viennent du [calendrier officiel](https://data.education.gouv.fr/explore/dataset/fr-en-calendrier-scolaire/) du ministère de l'Éducation nationale (Licence Ouverte 2.0) et sont intégrées à la page. Elles vont jusqu'au début de l'été 2028 pour les zones A, B et C, et jusqu'à l'Ascension 2027 pour la Corse. Au-delà, l'application affiche une alerte.

Pour ajouter les années suivantes, une fois publiées :

```
npm run vacances
npm run build
npm test
npm run test:navigateur
```

Le dernier test ouvre la page dans Edge ou Chrome, sans fenêtre, et demande Node.js 22 ou plus.

## Développement

Node.js 20 ou plus, sans aucune dépendance. Le code est dans `src/` ; `npm run build` l'assemble dans `Custom_i-Calendar.html`. Pour publier une version, changez son numéro dans `package.json`, reconstruisez, puis envoyez une étiquette (`v1.1.0` pour la version 1.1.0).

## Licence

[GNU GPL v3 ou ultérieure](LICENSE), © 2026 abarthau.
