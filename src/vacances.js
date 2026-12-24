// © 2026 abarthau – licence GNU GPL v3 ou ultérieure, voir le fichier LICENSE (les dates restent sous Licence Ouverte 2.0). SPDX-License-Identifier: GPL-3.0-or-later
// Fichier produit par outils/vacances.js : ne pas modifier à la main.
// Source : ministère de l'Éducation nationale, « Calendrier scolaire », data.education.gouv.fr, Licence Ouverte 2.0.
// Chaque période : nom, premier jour, jour de reprise des élèves (non compris). « jusqua » : dernière date publiée pour la zone.
'use strict';
const VACANCES = { releve: '2026-12-23', zones: {
  A: { jusqua: '2028-07-04', periodes: [
    ["Vacances de la Toussaint","2025-10-18","2025-11-03"],
    ["Vacances de Noël","2025-12-20","2026-01-05"],
    ["Vacances d’Hiver","2026-02-07","2026-02-23"],
    ["Vacances de Printemps","2026-04-04","2026-04-20"],
    ["Pont de l’Ascension","2026-05-14","2026-05-18"],
    ["Vacances d’Été","2026-07-04","2026-09-01"],
    ["Vacances de la Toussaint","2026-10-17","2026-11-02"],
    ["Vacances de Noël","2026-12-19","2027-01-04"],
    ["Vacances d’Hiver","2027-02-13","2027-03-01"],
    ["Vacances de Printemps","2027-04-10","2027-04-26"],
    ["Pont de l’Ascension","2027-05-07","2027-05-08"],
    ["Vacances d’Été","2027-07-03","2027-09-02"],
    ["Vacances de la Toussaint","2027-10-23","2027-11-08"],
    ["Vacances de Noël","2027-12-18","2028-01-03"],
    ["Vacances d’Hiver","2028-02-19","2028-03-06"],
    ["Vacances de Printemps","2028-04-22","2028-05-09"],
    ["Pont de l’Ascension","2028-05-25","2028-05-29"]
  ] },
  B: { jusqua: '2028-07-04', periodes: [
    ["Vacances de la Toussaint","2025-10-18","2025-11-03"],
    ["Vacances de Noël","2025-12-20","2026-01-05"],
    ["Vacances d’Hiver","2026-02-14","2026-03-02"],
    ["Vacances de Printemps","2026-04-11","2026-04-27"],
    ["Pont de l’Ascension","2026-05-14","2026-05-18"],
    ["Vacances d’Été","2026-07-04","2026-09-01"],
    ["Vacances de la Toussaint","2026-10-17","2026-11-02"],
    ["Vacances de Noël","2026-12-19","2027-01-04"],
    ["Vacances d’Hiver","2027-02-20","2027-03-08"],
    ["Vacances de Printemps","2027-04-17","2027-05-03"],
    ["Pont de l’Ascension","2027-05-07","2027-05-08"],
    ["Vacances d’Été","2027-07-03","2027-09-02"],
    ["Vacances de la Toussaint","2027-10-23","2027-11-08"],
    ["Vacances de Noël","2027-12-18","2028-01-03"],
    ["Vacances d’Hiver","2028-02-05","2028-02-21"],
    ["Vacances de Printemps","2028-04-08","2028-04-24"],
    ["Pont de l’Ascension","2028-05-25","2028-05-29"]
  ] },
  C: { jusqua: '2028-07-04', periodes: [
    ["Vacances de la Toussaint","2025-10-18","2025-11-03"],
    ["Vacances de Noël","2025-12-20","2026-01-05"],
    ["Vacances d’Hiver","2026-02-21","2026-03-09"],
    ["Vacances de Printemps","2026-04-18","2026-05-04"],
    ["Pont de l’Ascension","2026-05-14","2026-05-18"],
    ["Vacances d’Été","2026-07-04","2026-09-01"],
    ["Vacances de la Toussaint","2026-10-17","2026-11-02"],
    ["Vacances de Noël","2026-12-19","2027-01-04"],
    ["Vacances d’Hiver","2027-02-06","2027-02-22"],
    ["Vacances de Printemps","2027-04-03","2027-04-19"],
    ["Pont de l’Ascension","2027-05-07","2027-05-08"],
    ["Vacances d’Été","2027-07-03","2027-09-02"],
    ["Vacances de la Toussaint","2027-10-23","2027-11-08"],
    ["Vacances de Noël","2027-12-18","2028-01-03"],
    ["Vacances d’Hiver","2028-02-12","2028-02-28"],
    ["Vacances de Printemps","2028-04-15","2028-05-02"],
    ["Pont de l’Ascension","2028-05-25","2028-05-29"]
  ] },
  Corse: { jusqua: '2027-05-10', periodes: [
    ["Vacances de la Toussaint","2025-10-18","2025-11-03"],
    ["Vacances de Noël","2025-12-20","2026-01-05"],
    ["Vacances d’Hiver","2026-02-14","2026-03-02"],
    ["Vacances de Printemps","2026-04-11","2026-04-27"],
    ["Pont de l’Ascension","2026-05-15","2026-05-16"],
    ["Vacances d’Été","2026-07-04","2026-09-03"],
    ["Vacances de la Toussaint","2026-10-17","2026-11-02"],
    ["Vacances de Noël","2026-12-19","2027-01-04"],
    ["Vacances d’Hiver","2027-02-13","2027-03-01"],
    ["Vacances de Printemps","2027-04-10","2027-04-26"],
    ["Pont de l’Ascension","2027-05-07","2027-05-10"]
  ] }
} };
if (typeof module !== 'undefined') module.exports = VACANCES;
