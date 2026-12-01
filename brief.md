# Brief — ERP pour entreprise d'électricité / audiovisuel

> Document d'intention brut, dicté par le PO le 2026-12-01. Ce n'est **pas** un PRD :
> il sert de matière première à `/ztp-prd`. Rien ici n'est arbitré ni chiffré.

## 1. Intention

Construire un **ERP métier complet** pour une entreprise d'installation
électricité / audiovisuel : de la prise d'affaire au chantier livré et facturé,
avec un **agent IA branché en MCP** sur l'ensemble des données.

Le fil directeur : un chargé d'affaire décrit son chantier en langage naturel,
l'ERP en déduit le besoin matériel, le confronte au stock, et produit le devis.

## 2. Utilisateurs et rôles

Rôles cités (liste à confirmer et à compléter) :

| Rôle | Ce qu'il fait | Accès sensibles |
|---|---|---|
| Chef d'entreprise | tout voir, arbitrer, valider | compta, marges, RH |
| Secrétaire / administratif | devis, factures, compta, courrier | compta, clients |
| Chef de chantier | planning de son chantier, équipe, sorties de stock | pas la compta |
| Technicien | ses interventions, matériel, comptes rendus | — |
| Ouvrier | son planning, ses sorties de stock | — |
| Client (externe) | suivi de son chantier, ses devis / factures | ses données seules |

Exigences de fond :

- **Permissions côté serveur**, par rôle, jamais côté interface seule.
- Un ouvrier ne doit **pas** voir la compta ni les marges.
- Le client externe est l'utilisateur d'un **espace séparé**, pas un rôle interne.
- À cadrer : rôles cumulables ? permissions fines (par capacité) ou rôles figés ?
  périmètre par chantier (un chef de chantier voit-il les autres chantiers) ?

## 3. Domaines fonctionnels demandés

### 3.1 Projets / chantiers

- Un chantier = un client, une adresse, une période, une équipe affectée.
- Affectation d'**équipes** et de personnes au chantier.
- Besoin matériel saisi dans le chantier (ex. « 3 panneaux solaires,
  4 disjoncteurs, 1 passerelle ») — **relié au stock**, pas ressaisi.
- À cadrer : chantier / projet / affaire / intervention — un seul objet ou
  plusieurs niveaux ? phases et lots ? pointage des heures ?
  rentabilité par chantier ?

### 3.2 Planning

- Planning des chantiers **et** des personnes, considéré comme central.
- À cadrer : quelle vue (semaine, Gantt, calendrier), conflits d'affectation,
  congés et absences, planning consultable sur le terrain.

### 3.3 Stock

- Un **stock principal**, avec **scan de produits** (code-barres / QR).
- Sortie de matériel en quantité, tracée : qui, quand, pour quel chantier.
- **Réservation / affectation** du stock depuis le chantier.
- À cadrer : plusieurs dépôts ? stock camion par technicien ? inventaire ?
  numéros de série ? seuils de réapprovisionnement ? retours de chantier ?

### 3.4 Fournisseurs et achats

- Se brancher aux **catalogues et tarifs fournisseurs** du métier
  (type Rexel, Sonepar).
- À vérifier avant toute promesse : ces distributeurs n'exposent pas
  nécessairement une API publique ouverte. Les voies réelles sont souvent
  l'EDI, le punch-out (OCI / cXML) ou un export catalogue sous contrat.
  **Je ne sais pas** ce que chacun propose aujourd'hui — à confirmer auprès
  d'eux, et ça conditionne lourdement ce module.
- À cadrer : commandes fournisseur, accusés de réception, réception en stock,
  prix d'achat et remises négociées, mise à jour du catalogue.

### 3.5 Devis et factures

- Devis à partir du besoin chantier : matériel + main d'œuvre.
- Facturation, acomptes, situations de travaux (courant dans le bâtiment).
- **Facturation électronique obligatoire en France.**
  Attention : le calendrier de la réforme a été reporté plusieurs fois et mes
  informations s'arrêtent à mi-2026. Ce que je crois savoir, **à revérifier sur
  impots.gouv.fr avant tout choix technique** : réception obligatoire pour
  toutes les entreprises à partir de septembre 2026, émission par paliers
  (grandes entreprises et ETI d'abord, PME et TPE un an plus tard), passage
  obligatoire par une **Plateforme de Dématérialisation Partenaire (PDP)**
  agréée, formats Factur-X / UBL / CII.
  Conséquence de cadrage : on ne code pas une PDP, **on s'y raccorde**.
- À cadrer : TVA (taux multiples, autoliquidation), mentions légales BTP,
  retenue de garantie, relances impayés.

### 3.6 Comptabilité

- Accès réservé : chef d'entreprise, secrétaire.
- À cadrer **impérativement** : ERP comptable complet (plan comptable, grand
  livre, bilan) ou **pré-compta + export vers l'expert-comptable** ?
  C'est le périmètre le plus risqué du projet. Recommandation : export
  (FEC ou format du cabinet), pas de comptabilité générale maison.

### 3.7 Gestion des mails

- Intégrer le courrier électronique dans l'ERP.
- À cadrer : quoi exactement — rattacher les mails reçus à un chantier ou à un
  client ? envoyer devis et factures depuis l'ERP ? une vraie boîte mail
  intégrée ? Les trois n'ont pas le même coût, du simple au très lourd.

### 3.8 Agent IA (MCP)

- Un **serveur MCP** exposant les domaines de l'ERP (stock, chantiers,
  catalogue, devis) à un agent.
- Deux usages cités :
  1. **Chatbot contextuel** — petite fenêtre de chat : « regarde si j'ai tout
     ça en stock ».
  2. **Dictée de chantier** — dans la fenêtre projet, décrire le chantier et
     laisser l'agent établir le besoin matériel puis le devis.
- Non négociable à cadrer : l'agent **propose**, un humain **valide**. Un devis
  client ou une sortie de stock ne part pas sur une décision d'IA non relue.
- À cadrer : quel modèle, quel coût par devis, quelles permissions pour l'agent
  (hérite-t-il du rôle de l'utilisateur ?), traçabilité de ses actions.

### 3.9 Authentification

- Authentification interne (les salariés) et **authentification client**
  (espace externe), séparées.
- « Authentification parole » entendu à la dictée — à confirmer : s'agit-il
  d'une saisie **vocale** (dicter au lieu de taper) ou d'une authentification
  par **empreinte vocale** ? Les deux sont très différentes, et la seconde est
  à déconseiller comme facteur d'authentification.

## 4. Contraintes connues

- Le PO n'est pas développeur : tout passe par l'IA, donc le code doit rester
  lisible, modulaire et testé — un ERP illisible devient vite immaintenable.
- Langue de l'interface et de la documentation : français.
- Hébergement, multi-société, nombre d'utilisateurs : **non décidés**.
- Mobile (ouvrier sur chantier, scan de stock) : besoin évident, support non
  décidé — web responsive ou application dédiée ?

## 5. Le vrai sujet : c'est trop gros pour un seul périmètre

Ce qui est décrit ci-dessus, ce sont **neuf modules d'ERP**, dont deux
(comptabilité, facturation électronique) sont des métiers réglementés à part
entière. Livré d'un bloc, ça ne sort jamais.

Découpage proposé, à arbitrer au PRD :

- **V1 — le cœur qui rapporte** : utilisateurs et rôles, clients, chantiers,
  stock avec scan et sorties, besoin matériel du chantier, devis.
  C'est déjà un produit utilisable tous les jours.
- **V2** : planning, factures et raccordement PDP, espace client.
- **V3** : agent MCP et chatbot — il a besoin que les données V1/V2 existent
  pour être utile ; le brancher trop tôt, c'est le brancher sur du vide.
- **V4** : catalogues fournisseurs, achats, mails, export compta.

Recommandation : **commencer par la V1**, et faire valider ce découpage avant
d'écrire le PRD.

## 6. Hors périmètre présumé (à confirmer)

- Paie et RH, hors pointage des heures.
- Comptabilité générale complète — voir 3.6.
- Devenir sa propre PDP agréée.

## 7. Questions bloquantes pour le PRD

1. Compta : ERP comptable ou export vers l'expert-comptable ?
2. Gestion des mails : rattachement, envoi, ou boîte intégrée ?
3. Combien d'utilisateurs, une seule société ou plusieurs ?
4. Mobile : le web responsive suffit-il, ou faut-il une application dédiée ?
5. Le découpage V1 → V4 de la section 5 est-il accepté ?
6. « Authentification parole » : saisie vocale ou empreinte vocale ?
