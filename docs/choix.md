# Choix — ERP maison

## Architecture
Choix : monolithe modulaire léger — une application, une base, un déploiement.
        Six modules par domaine (équipe, clients-chantiers, catalogue-stock,
        ouvrages, devis, paiement) : chacun lit les autres, n'écrit que ses données,
        frontières vérifiées par un outil.
        Une couche commune : session, cloisonnement par entreprise, trace des actions.
        Trois portes minces (écrans, MCP, notification de paiement) qui appellent
        les mêmes fonctions métier.
        E-mail et paiement derrière une prise remplaçable, pour les tester sans vrai envoi.
        Stack non choisie : décidée à /ztp-architect.
Raison : une seule entreprise, 3 à 4 utilisateurs, une instance hébergée en France ;
         chaque story va de l'écran aux données ; une zone de travail nette
         pour chaque agent ; une règle métier écrite une seule fois.
Options écartées :
  - front + API séparés (deux déploiements, deux endroits à modifier par story,
    gain réservé à l'appli mobile, hors périmètre)
  - microservices (droits et cloisonnement à refaire partout, pour 4 utilisateurs)
  - hexagonal partout, file de tâches (surdimensionnés à cette taille)
  - service clé en main type Backend-as-a-Service (jetons non coupés tout de suite :
    contraire à s01 AC5, s12 AC9, s16 AC8)
Risques à cadrer : fuite entre entreprises, MCP qui recalcule un devis à sa façon,
                  module devis qui avale tout.

## Authentification
Choix : écrans — identifiant + mot de passe, puis une session gardée côté serveur,
        en base, supprimable à tout moment.
        MCP — jetons opaques (valeur au hasard), propres à un utilisateur, stockés
        hachés en base, montrés une seule fois, révocables.
        Un membre désactivé perd ses sessions et ses jetons dès sa requête suivante.
        Mot de passe initial fixé par le chef d'entreprise, communiqué hors de l'ERP.
Raison : la déconnexion, la révocation et la désactivation doivent couper l'accès
         tout de suite (s01 AC5, s12 AC3 et AC9, s16 AC8) : il faut un état
         côté serveur qu'on peut effacer.
Options écartées :
  - JWT sans état (impossible à couper avant expiration : contraire aux mêmes AC)
  - fournisseur externe — Google, Microsoft, Auth0 (service tiers en plus,
    hébergement en France à vérifier, coupure immédiate hors de notre main)
  - invitation par e-mail (écartée par s16 : livrée avant l'envoi de mails)
Justification complète : docs/decisions/001-authentification.md

## Autorisation
Choix : RBAC simple — les droits dépendent du rôle. Trois rôles : chef d'entreprise,
        chargé d'affaire, secrétaire.
        Une seule permission par rôle : l'administration (créer un membre, changer
        un rôle, désactiver, régler taux horaire et TVA) est réservée au chef
        d'entreprise. Tout le reste est ouvert aux trois rôles.
        Toujours vérifié côté serveur, dans la couche commune, jamais par l'écran seul.
        Cloisonnement par entreprise sur chaque lecture et chaque écriture, en plus du rôle.
        Un jeton MCP porte les droits de son utilisateur, sans aucun outil d'administration.
        Garde-fou : jamais zéro chef d'entreprise actif.
Raison : le découpage dit qu'aucune action de bureau n'est restreinte par rôle,
         sauf l'administration (s16) ; 3 rôles et une règle tiennent dans un RBAC.
Options écartées :
  - ACL, des droits posés sur chaque donnée (aucune story ne restreint une donnée
    précise : trop lourd)
  - ABAC, des règles qui combinent des attributs (surdimensionné pour une règle)
Risques à cadrer : une route oubliée sans vérification de rôle ou d'entreprise,
                  un rôle changé qui ne s'applique qu'à la prochaine connexion.
Justification complète : docs/decisions/002-autorisation.md

## Base de données
Choix : PostgreSQL, une base dédiée à l'instance de l'entreprise, hébergée en France,
        idéalement en service géré par l'hébergeur (sauvegardes comprises).
        Chaque table de données d'entreprise porte l'entreprise.
Raison : données très liées (devis → lignes → produits → stock) ; besoin de
         transactions « tout ou rien » (s13 AC6) ; sessions et jetons en base
         (ADR 001) ; tient l'horizon SaaS sans changer de base.
Options écartées :
  - SQLite (un seul fichier : suffisant pour 4 utilisateurs, mais moins adapté à
    l'horizon SaaS et sans sauvegarde gérée par l'hébergeur)
  - MySQL / MariaDB (fonctionnerait, aucun avantage pour ce projet)
  - MongoDB (données relationnelles : liens et transactions à refaire à la main)
Risques à cadrer : offre PostgreSQL gérée en France à vérifier au choix de l'hébergeur.
Justification complète : docs/decisions/003-base-de-donnees.md

## ORM
Choix : Drizzle (TypeScript) — l'outil qui fait parler le code à la base.
        Schéma écrit en TypeScript, requêtes proches du SQL.
        Le filtre par entreprise est posé une seule fois, dans la couche commune.
Raison : peu de « magie », un agent et un relecteur voient le SQL qui part ;
         les types vérifient les colonnes ; un seul langage avec le reste de l'app.
Options écartées :
  - Prisma (bonne alternative, plus lourd, son propre langage de schéma)
  - SQL écrit à la main (aucune vérification de type, plus d'erreurs possibles)
Prérequis : la stack choisie à /ztp-architect est en TypeScript.
Justification complète : docs/decisions/003-base-de-donnees.md

## Migrations
Choix : fichiers SQL générés par drizzle-kit (generate), versionnés dans Git,
        relus en revue, appliqués au déploiement (migrate).
        Jamais de synchronisation directe (push) sur la base de production.
        Une migration = un commit séparé dans la story (règle de la méthode).
Raison : chaque changement de structure est lisible, relu et appliqué une seule
         fois ; la même suite de migrations reconstruit une base de test vide.
Options écartées :
  - push direct du schéma (aucune trace, aucune relecture, risque de perte de données)
  - modifications à la main sur la base (impossible à rejouer ni à relire)
Risques à cadrer : une migration qui supprime une colonne ou des données ;
                  le retour arrière d'une migration au déploiement.
Justification complète : docs/decisions/003-base-de-donnees.md

## Service d'envoi d'e-mails
Besoin réel : de l'e-mail transactionnel (déclenché par une action dans l'appli),
              en petit volume (quelques dizaines par mois).
              Maintenant, dans le lot initial :
              - le lien de paiement au client (s14) — le besoin principal ;
              - le devis au client, PDF en pièce jointe (s07).
              Peut-être plus tard, hors du périmètre actuel :
              - la facture au client, PDF en pièce jointe ;
              - du marketing (raison du choix de Brevo, voir plus bas).
              Pas de mot de passe oublié : il est fixé par le chef d'entreprise (s16).
Choix : Brevo (ex-Sendinblue), via son API transactionnelle.
        Contenu des e-mails : dépend de la stack choisie à /ztp-architect —
        stack en React → React Email ; sinon → l'outil de gabarits d'e-mail
        équivalent de la stack retenue (ou un simple gabarit HTML).
        Derrière la prise remplaçable prévue en Architecture : les tests n'envoient
        aucun vrai e-mail, et changer de service ne touche qu'un seul endroit.
        Clé d'API dans l'environnement (.env.local), jamais dans un fichier suivi par Git.
Raison : entreprise française, données hébergées dans l'UE (France et Allemagne
         selon Brevo) ; offre gratuite (300 e-mails par jour) largement suffisante ;
         permet d'ajouter du marketing plus tard sans changer d'outil.
Options écartées :
  - Scaleway TEM (tout à Paris, facturé à l'envoi, mais transactionnel seulement :
    il faudrait un deuxième outil le jour où on fait du marketing)
  - Mailjet (données dans l'UE, mais maison mère américaine, Sinch)
  - Resend (très simple, mais sa doc indique que les données du compte restent
    aux États-Unis : contraire à la contrainte d'hébergement du PRD)
Risques à cadrer : authentifier le domaine d'envoi (SPF, DKIM : les réglages DNS qui
                  prouvent que l'e-mail vient bien de l'entreprise) pour ne pas finir
                  en spam ; le plafond de 300 par jour, à surveiller si le marketing
                  arrive ; tarifs et conditions à revérifier sur brevo.com avant
                  la mise en production.
Justification complète : docs/decisions/004-envoi-e-mails.md

## Principes de code
Choix : une règle commune à tout le code (`.claude/rules/00-general/principes.md`), adaptée de la
        « Règle 00 » du PO : SOLID, limites chiffrées, anti-patterns, sobriété, nommage,
        commentaires en français.
        Limites : 250 lignes par fichier, 60 par fonction, 3 paramètres, complexité
        cognitive ≤ 10, duplication ≤ 2 %, aucun import circulaire ; imbrication ≤ 3
        contrôlée en relecture.
        Une commande les vérifie : `pnpm verifier` (Biome, dependency-cruiser, jscpd,
        recherche des désactivations de règle et des noms fourre-tout).
        Les dépendances sont créées et assemblées à un seul endroit : `src/assemblage/`.
Raison : une limite que rien ne vérifie finit dépassée sans que personne le voie ;
         un service qui reçoit ses dépendances se teste sans base.
Options écartées :
  - complexité cyclomatique et profondeur d'imbrication mesurées par ESLint (un second
    linter à côté de Biome pour deux mesures)
  - hexagonal partout (déjà écarté plus haut : un objet de dépendances suffit)
Justification complète : docs/decisions/010-principes-communs.md

## Hooks git
Choix : Husky. Avant le commit : refus sur `main`, d'un `.env*` (sauf `.env.example`), de
        `package.json` sans `pnpm-lock.yaml` ; puis `pnpm verifier`, `pnpm typecheck` et
        gitleaks (obligatoire). Message : commitlint, types `feat`, `fix`, `test`, `chore`,
        `docs`, `refactor`. Avant le push : refus vers `main`, `pnpm build`, `pnpm test`.
Raison : un contrôle que personne ne lance ne protège rien.
Options écartées :
  - tests en pre-commit (bloquerait le commit des tests d'acceptation, rouges exprès)
  - ESLint pour les imports interdits aux écrans (dependency-cruiser le fait déjà)
Justification complète : docs/decisions/011-hooks-git-husky.md

## Garde-fous de l'agent
Choix : couche 1 durcie (ce qui est vérifié est ce qui est commité ou poussé ; un écran
        n'importe ni la connexion, ni `pg`, ni `drizzle-orm` ; un service n'importe aucune
        infrastructure ; tests sautés, désactivations à la racine et noms fourre-tout
        refusés) ; permissions de l'agent dans `.claude/settings.json` ; hooks Claude
        Code `.claude/hooks/proteger-fichiers.mjs` (fichiers protégés, secrets,
        commandes dangereuses) et `.claude/hooks/formater.mjs` (Biome après chaque écriture).
Raison : les hooks git ne voient que les commits ; un agent peut lire un secret ou
         modifier les fichiers qui portent les contrôles avant d'y arriver.
Options écartées :
  - permissions seules (une règle `deny` compare du texte)
  - hook seul (une règle `deny` passe avant le hook ; les deux se recouvrent)
Justification complète : docs/decisions/012-garde-fous-agent.md
