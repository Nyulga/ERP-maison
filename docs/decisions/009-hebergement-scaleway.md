# ADR 009 — Hébergement : Scaleway, région Paris ; production depuis `main`, préprod depuis `dev`

- Status: accepted
- Date: 2026-12-11
- Scope: framing

## Context

Le PRD exige une instance dédiée et des **données hébergées en France** ; l'ADR 003
souhaite un **PostgreSQL géré** avec sauvegardes. Le workflow git du projet : les stories
atterrissent sur `dev`, `main` ne s'atteint que par pull request.

## Decision

**Scaleway, région Paris (`fr-par`)** :
- l'application tourne dans **Serverless Containers**, à partir de l'image construite par
  le `Dockerfile` (sortie `standalone` de Next.js) ;
- la base est un **Managed Database for PostgreSQL**, avec ses sauvegardes ;
- deux environnements : **production** déployée depuis `main`, **préprod** déployée depuis
  `dev`, chacun avec sa propre base.

Le choix de l'hébergeur a été fait par le PO le 2026-12-11. Les tarifs n'ont **pas** été
vérifiés sur scaleway.com : les sources consultées se contredisaient (ordre de grandeur
annoncé : 11 €/mois minimum pour la base, plus le stockage et le conteneur).

## Considered options

- **Scaleway** — retenu par le PO : entreprise française, région Paris, PostgreSQL géré,
  conteneurs sans serveur à administrer.
- **Clever Cloud** — écarté par le PO. C'était la recommandation : une plateforme qui
  déploie à chaque envoi de code, plus simple à prendre en main pour un non-développeur,
  avec une sauvegarde quotidienne de la base gardée 7 jours. Ce que le projet perd :
  cette simplicité ; avec Scaleway, il faut écrire et maintenir l'enchaînement
  « construire l'image → la pousser → déployer ».
- **alwaysdata** — écarté : hébergement mutualisé, le moins cher, mais moins adapté à un
  déploiement automatique.
- **Vercel** — écarté : entreprise américaine, contraire à l'esprit de l'hébergement en
  France du PRD (même raisonnement que pour Mailjet et Resend dans l'ADR 004).

## Consequences

Plus simple :
- un conteneur est portable : changer d'hébergeur ne touche ni le code ni la base ;
- la préprod reçoit chaque story avant la production.

Plus difficile :
- deux bases et deux conteneurs à payer ;
- l'enchaînement de déploiement est à construire (voir les points ouverts de
  `docs/deployment.md`) ;
- un conteneur sans serveur peut s'endormir sans trafic : la première requête est plus
  lente, sauf à garder une instance allumée en permanence (coût).

À surveiller :
- tarifs, instance minimale et réglages de sauvegarde à vérifier sur scaleway.com avant la
  création des environnements.
