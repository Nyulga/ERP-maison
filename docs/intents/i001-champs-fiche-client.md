---
id: i001-champs-fiche-client
validated: yes
source: repo
author: PO
validated-by: PO
validated-at: 2026-12-12T15:36:37Z
---
# Intent — Une fiche client qui sait si c'est un particulier, une entreprise ou un organisme public

## Problem
La fiche client ne contient que nom, e-mail, téléphone et adresse. Les clients de l'entreprise
sont un mélange équilibré de particuliers, d'entreprises et d'organismes publics (mairies,
collèges…), mais rien ne permet de les distinguer. Conséquences :
- un devis adressé à une entreprise ou à un organisme public ne porte ni sa raison sociale, ni
  son SIRET, ni son numéro de TVA : il paraît peu sérieux et risque de ne pas être conforme ;
- ces informations devront être ressaisies dans l'outil de comptabilité ou de facturation
  choisi plus tard (aucun n'est décidé ; Pennylane est une piste) ;
- la facturation, et la facture électronique entre professionnels, les exigeront de toute façon.

La story s02 avait volontairement exclu la distinction particulier / professionnel (« le PRD ne
la demande pas »).

## Expected outcome
- **Fiche selon le type** : à la création, on choisit *particulier*, *entreprise* ou
  *organisme public* ; seuls les champs utiles à ce type sont demandés.
- **Remplissage automatique** : pour une entreprise ou un organisme public, taper le SIRET (ou
  le nom) va chercher raison sociale, adresse et forme juridique dans l'annuaire public des
  entreprises.
- **Données propres** : SIRET contrôlé, numéro de TVA au bon format, adresse de facturation
  distincte de l'adresse du chantier — prêtes à être reprises par un futur outil comptable,
  sans ressaisie.
- **Devis conforme** : le PDF du devis (s07) affiche, pour un pro ou un organisme public, sa
  raison sociale, son SIRET, son numéro de TVA et son adresse de facturation.
- **Recherche élargie** : on retrouve un client par son nom, sa raison sociale ou son SIRET.

**Signal de réussite** : un client pro créé en tapant son SIRET reçoit un devis qui porte son
identité légale complète, sans qu'aucune information n'ait été tapée deux fois.

## Affected users
- **Le secrétariat**, qui tient les fiches clients et leur suivi.
- **Le chef d'entreprise ou le chargé d'affaire**, qui crée souvent la fiche à la volée en
  préparant un devis, parfois avec le client au téléphone.
- **Les mêmes depuis un téléphone**, sur place : la saisie doit rester courte, d'où le
  remplissage automatique.
- **L'agent IA (MCP, s12)**, qui lira les clients : les nouveaux champs lui sont accessibles.
  Il ne crée ni ne modifie aucun client (exclusion du PRD maintenue).
- **Indirectement, le client final**, qui reçoit un devis à sa bonne identité légale.

## Constraints
- **Champs obligatoires (tranché par le PO)** : pour une entreprise ou un organisme public,
  SIRET et raison sociale ; TVA, forme juridique, contact (nom, fonction) et adresse de
  facturation restent facultatifs. Pour un particulier : les champs actuels.
- **Clients existants** : ils restent utilisables, marqués « type à préciser » ; l'ERP demande
  de compléter la fiche avant d'envoyer un devis à ce client.
- **Annuaire public des entreprises** (service externe) : il ne sert qu'à pré-remplir. En cas de
  panne ou d'entreprise introuvable, on remplit soi-même et l'ERP contrôle seulement la forme
  (SIRET, TVA) — la création d'un client n'est jamais bloquée.
- **Particuliers** : rien n'est cherché à l'extérieur pour eux.
- **Règles existantes conservées** : e-mail obligatoire et unique par entreprise (s02), client
  propre à l'entreprise de la session, aucune donnée client dans le journal.
- **Agent (MCP)** : l'agent lit les nouveaux champs ; il ne crée ni ne modifie aucun client
  (exclusion du PRD « Écriture par l'agent sur les clients » maintenue).
- **Dépendance** : l'affichage sur le devis s'applique au PDF du devis (s07), pas encore construit.
- **Exclusion** : aucun export ni aucune synchronisation vers un outil comptable (Pennylane ou
  autre) — intention séparée, une fois l'outil choisi.

## Open questions
Aucune bloquante. Reportées :
- **Quel annuaire** : API « Recherche d'entreprises » de l'État ou API Sirene de l'INSEE ;
  conditions (gratuité, clé, limites d'appels) ; cas des entreprises « non diffusibles » → à
  vérifier à la recherche de la story.
- **Mentions du client exigées sur un devis du bâtiment**, puis sur facture et facture
  électronique → à vérifier (comptable, sources officielles) avant s07.
- **Organismes publics** : besoins propres à leur facturation (Chorus Pro, numéro
  d'engagement) → reporté avec la facturation, hors périmètre.

## Scope decisions
- **Ajout** : la distinction particulier / entreprise / organisme public, écartée de s02 (« le
  PRD ne la demande pas »), entre dans le périmètre — décision du PO, 2026-12-12.
- **Maintien** : l'exclusion du PRD « Export comptable et pré-comptabilité » reste en vigueur ;
  cette intention ne prépare que les données — décision du PO, 2026-12-12.

## Origin
Demande du PO en session, le 2026-12-12, en relisant le CRUD clients passé dans le design
system (leçon DS-06) : « il va me manquer leur numéro de SIRET, raison sociale, tout ce qui
serait trait à générer un devis… même si on passe par Pennylane en API, il faudra ces
informations-là ».

## Stories
- s19-fiche-client-typee
- s20-annuaire-entreprises
- s21-devis-identite-legale
