# ADR 026 — Landing : le produit d'abord, la landing au lancement

- Status: accepted
- Date: 2026-12-12
- Scope: framing

## Context
La leçon DS-07 a produit plusieurs pages d'accueil publiques (landings) pour présenter l'ERP ;
la proposition retenue est **Panorama-3D** (« Travéo · Du chantier au paiement » : une salle en
3D avec three.js et les captures des écrans). Elle est versionnée dans `landing/`, hors de
l'application (page statique, exclue du lint par `biome.json`, licence three.js dans
`landing/assets/three-LICENSE.txt`).

Restait à décider **quand** la mettre en ligne. La landing promet la boucle principale du
produit — chantier → devis → PDF → paiement — alors qu'à ce jour seuls la connexion et les
clients sont construits (s01, s02). Décision du PO, leçon DS-07, le 2026-12-12.

## Decision
**Le produit d'abord.** On construit la boucle principale (stories du devis, du PDF et du
paiement) avant de chercher des utilisateurs. La landing Panorama-3D est gardée telle quelle
dans `landing/`, sans être mise en ligne pour l'instant ; elle le sera au lancement,
quand ce qu'elle montre existera dans l'application.

## Considered options
- **Lancement rapide avec la communauté** (publier la landing maintenant pour recueillir des
  inscriptions et des retours) — rejeté : la boucle principale chantier → devis → PDF →
  paiement n'est pas construite ; la landing ne vendrait qu'une maquette, et les premiers
  retours porteraient sur des écrans qui n'existent pas.
- **Produit d'abord** — retenu.

## Consequences
- Aucune story ni aucun déploiement pour la landing tant que la boucle principale n'est pas
  livrée ; sa mise en ligne fera l'objet d'un chore ou d'une story à ce moment-là.
- `landing/` reste une page statique indépendante : elle n'importe rien de `src/`, ne passe pas
  par le build Next.js et s'ouvre directement dans un navigateur (`landing/index.html`).
- Au lancement, relire ses textes et ses captures contre l'application réelle : elle aura vieilli.
