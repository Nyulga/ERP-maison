# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Les trois à quatre personnes de bureau d'une TPE du bâtiment (électricité, audiovisuel),
une dizaine de salariés au total. Utilisateur principal : celui qui produit les devis — chef
d'entreprise ou chargé d'affaire —, assis à un ordinateur de bureau, souvent avec le client
au téléphone ou un plan de chantier ouvert à côté. Le secrétariat tient les clients et le
suivi. Le terrain (chef de chantier, technicien, ouvrier) est hors de ce périmètre. Le
client de l'entreprise ne se connecte à rien : il reçoit le devis par mail, en PDF.

## Product Purpose

Réunir en un seul endroit ce qui est éclaté entre quatre ou cinq outils, et faire circuler
l'information du besoin chantier au devis, du devis au stock. La boucle : un chantier → son
besoin matériel via un ouvrage type → confronté au stock → un devis chiffré avec sa marge →
envoyé au client, puis encaissé par lien de paiement.

Succès : un devis de chantier courant produit en moins de 15 minutes, et au moins 8 devis
sur 10 envoyés depuis l'ERP sur un mois d'usage réel, sans ressaisie dans l'ancien logiciel.

## Positioning

La bibliothèque d'ouvrages types appartient à l'entreprise et rend chaque devis vérifiable et
reproductible ; chaque devis montre sa marge avant de partir. Instance dédiée hébergée en
France. Le domaine est aussi ouvert à l'agent du client par un serveur MCP.

## Operating Context

Navigateur d'ordinateur de bureau, toute la journée. Gestes du quotidien : chercher un
client, ouvrir un chantier, chiffrer un devis ligne à ligne en ajustant des quantités,
vérifier la marge, envoyer. Documents : devis PDF envoyé par mail, fichier CSV de tarifs
fournisseur.

## Capabilities and Constraints

- Interface, messages et documentation en français.
- Montants en euros : HT, TVA à taux unique, TTC ; marge en euros et en pourcentage du HT.
- Le prix d'achat et la marge ne sortent jamais vers le client (PDF, mail).
- États du devis : brouillon, envoyé, accepté, refusé, payé.
- Administration (membres, rôles, réglages) réservée au chef d'entreprise.
- L'en-tête des écrans affiche le nom de l'entreprise connectée, pas de nom de produit.
- Stack et composants : `docs/architecture.md` (Next.js, shadcn/ui retenu pour le design system).

## Brand Commitments

Aucune charte graphique, aucun logo. Pas de nom de produit affiché.

## Evidence on Hand

Aucun témoignage, client ni chiffre d'usage réel : rien de cela ne doit être inventé. Les
données de démonstration restent fictives.

## Product Principles

1. Le devis est le cœur : tout écran sert à le produire plus vite ou plus juste.
2. La marge se voit toujours, et un problème (produit sans prix de vente, marge négative) se
   montre au lieu d'être lissé.
3. Complet sur un périmètre restreint plutôt qu'étendu à moitié.
4. Ce que voit le client et ce que voit l'entreprise ne se confondent jamais.

## Accessibility & Inclusion

WCAG 2.1 AA : contrastes suffisants, navigation au clavier, étiquettes et erreurs reliées
aux champs.
