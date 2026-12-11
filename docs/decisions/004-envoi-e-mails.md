# ADR 004 — Envoi d'e-mails : Brevo, derrière une prise remplaçable

- Status: accepted
- Date: 2026-12-11
- Scope: framing

## Contexte

L'ERP doit envoyer des e-mails transactionnels, c'est-à-dire déclenchés par une action
dans l'appli, en petit volume (quelques dizaines par mois).

Ce que disent le PRD, le découpage et les décisions précédentes :

| Source | Ce que ça exige |
|---|---|
| s14 AC2 | le lien de paiement est envoyé au client par mail : **c'est le besoin principal** |
| s07 AC3 | le devis part à l'e-mail du client, **PDF en pièce jointe** |
| s07, notes | les tests n'envoient aucun vrai e-mail : l'envoi est une frontière à isoler |
| s16 | pas d'invitation ni de mot de passe oublié par mail : le mot de passe initial est fixé par le chef d'entreprise |
| PRD | données de clients hébergées en France, à traiter comme telles |
| `choix.md`, Architecture | l'e-mail passe par une prise remplaçable, pour tester sans vrai envoi |
| AGENTS.md | aucun secret dans un fichier versionné |

Plus tard, hors du périmètre actuel : la facture au client (PDF joint), et peut-être
des e-mails marketing.

La stack n'est pas encore choisie (`/ztp-architect`) : l'outil qui met en forme le
contenu des e-mails en dépend.

## Décision

**Service : Brevo (ex-Sendinblue), via son API transactionnelle.**

- L'envoi passe par la **prise remplaçable** prévue dans l'architecture : le code
  métier demande « envoie ce message », sans savoir qui l'envoie. Les tests branchent
  une fausse prise qui n'envoie rien ; changer de service ne touche qu'un seul endroit.
- La **clé d'API** vit dans l'environnement (`.env.local`), jamais dans un fichier
  suivi par Git.
- **Contenu des e-mails** : si la stack retenue est en React → React Email ; sinon
  l'outil de gabarits équivalent de la stack, ou un simple gabarit HTML.

## Options considérées

| Option | Données dans l'UE | Transactionnel | Marketing plus tard | Coût à ce volume | Verdict |
|---|---|---|---|---|---|
| **Brevo** | oui (France et Allemagne, selon Brevo) | oui | oui, même outil | gratuit (300 e-mails/jour) | **retenue** |
| Scaleway TEM | oui (Paris) | oui | non : deuxième outil | facturé à l'envoi, très faible | écartée |
| Mailjet | oui | oui | oui | gratuit à ce volume | écartée |
| Resend | non : données du compte aux États-Unis | oui | limité | gratuit à ce volume | écartée |

- **Scaleway TEM** — écarté de peu : tout est à Paris, mais il ne fait que du
  transactionnel ; le jour où on fait du marketing, il faudrait un second outil.
- **Mailjet** — écarté parce que, malgré des données dans l'UE, sa maison mère (Sinch)
  est américaine.
- **Resend** — écarté parce que sa documentation indique que les données du compte
  restent aux États-Unis : contraire à la contrainte d'hébergement du PRD.

Sources : sites des fournisseurs, tels que rapportés dans `docs/choix.md`. Tarifs et
conditions **non revérifiés** à la date de cet ADR.

## Conséquences

Plus simple :
- un seul outil couvre le transactionnel aujourd'hui et le marketing demain ;
- aucun coût d'envoi au volume actuel ;
- tests sans vrai envoi, grâce à la prise remplaçable ;
- changer de fournisseur ne touche qu'un seul fichier.

Plus difficile :
- il faut authentifier le domaine d'envoi (SPF, DKIM : les réglages DNS qui prouvent
  que l'e-mail vient bien de l'entreprise), sinon les e-mails finissent en spam ;
- un compte Brevo et une clé d'API à gérer par environnement.

À surveiller :
- le plafond de 300 e-mails par jour de l'offre gratuite, surtout si le marketing arrive ;
- tarifs, conditions et lieu d'hébergement à **revérifier sur brevo.com** avant la mise
  en production ;
- la taille des PDF joints (s07) face aux limites de pièces jointes de Brevo — non vérifiée ;
- la configuration DNS du domaine d'envoi, à décrire dans `docs/deployment.md`.
