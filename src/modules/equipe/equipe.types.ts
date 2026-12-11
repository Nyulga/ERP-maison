// Types du module `equipe` : membres, sessions, réglages de l'entreprise, et le contrat
// du repository dont le service a besoin (inversion des dépendances, règle `principes`).
import type { Horloge } from "@/core/horloge";

/** Les trois rôles de bureau (ADR 002). */
export type Role = "chef_entreprise" | "charge_affaire" | "secretaire";

/** Réglages de l'entreprise : taux horaire en centimes HT, TVA en points de base. */
export type Reglages = {
  tauxHoraireCentimes: number;
  tauxTvaPointsBase: number;
};

/** Ce que la session donne à toute lecture métier : qui, de quelle entreprise, quel rôle. */
export type ContexteSession = {
  membreId: string;
  entrepriseId: string;
  nom: string;
  role: Role;
};

/** Ce que l'accueil affiche (AC1, AC6). */
export type Accueil = {
  membre: { nom: string; role: Role };
  entreprise: { nom: string };
  reglages: Reglages;
};

/** Session ouverte par une connexion réussie : le jeton ne vit que dans le cookie. */
export type SessionOuverte = { jeton: string; expireLe: Date };

/** Identifiants créés par l'installation. */
export type Installation = { entrepriseId: string; membreId: string };

/** Membre retrouvé par son e-mail à la connexion, avec l'empreinte de son mot de passe. */
export type MembreAuthentifiable = {
  id: string;
  entrepriseId: string;
  empreinteMotDePasse: string;
  actif: boolean;
};

/**
 * Compteur d'échecs de connexion d'un identifiant, existant ou non (AC7), et l'instant de
 * son dernier essai : un dernier essai sorti de la fenêtre ne compte plus (s18).
 */
export type TentativesConnexion = {
  email: string;
  echecs: number;
  verrouilleJusqua: Date | null;
  dernierEssai: Date;
};

/** Rang d'un essai de connexion réservé, et le verrou en cours s'il y en a un (AC7, F1). */
export type EssaiReserve = { rang: number; verrouilleJusqua: Date | null };

/** Session à enregistrer : seule l'empreinte SHA-256 du jeton est stockée. */
export type NouvelleSession = {
  empreinte: string;
  membreId: string;
  entrepriseId: string;
  expireLe: Date;
};

/** Session relue en base, avec le membre qui la porte. */
export type SessionEnregistree = {
  membreId: string;
  entrepriseId: string;
  nom: string;
  role: Role;
  actif: boolean;
  expireLe: Date;
};

/** Ce que l'installation écrit, en une seule transaction. */
export type NouvelleInstallation = {
  entreprise: { nom: string };
  reglages: Reglages;
  chef: { nom: string; email: string; role: Role; empreinteMotDePasse: string };
};

/** Entreprise de la session et ses réglages. */
export type EntrepriseAvecReglages = { nom: string; reglages: Reglages };

/** Accès aux données dont le service `equipe` a besoin. */
export interface RepositoryEquipe {
  trouverMembreParEmail(email: string): Promise<MembreAuthentifiable | null>;
  /**
   * Pose le verrou de cet identifiant jusqu'à `verrouilleJusqua`, **seulement s'il n'en a
   * aucun** : un verrou existant n'est jamais remplacé, donc jamais prolongé (s17).
   * Sans ligne de tentatives, rien n'est écrit. La durée reste au service.
   */
  poserVerrouSiAbsent(email: string, verrouilleJusqua: Date): Promise<void>;
  /**
   * Réserve, en une seule opération atomique, le rang de cet essai de connexion **avant**
   * toute vérification du mot de passe (revue F1) : des essais simultanés reçoivent chacun
   * un rang distinct, jamais le même. Un verrou échu à `maintenant` ne compte plus : le rang
   * repart à 1, sans verrou. Un verrou en cours est renvoyé tel quel, jamais prolongé. Le
   * seuil et la durée du verrou restent au service.
   *
   * Fenêtre (s18, obligatoire) : sans verrou, un dernier essai antérieur ou égal à
   * `maintenant − fenetreMs` ne compte plus, le rang repart à 1 ; jamais sous un verrou en
   * cours. Chaque essai écrit son instant. La durée de la fenêtre reste au service.
   */
  reserverEssai(
    email: string,
    maintenant: Date,
    fenetreMs: number,
  ): Promise<EssaiReserve>;
  /**
   * Purge après une connexion réussie (s18) : les sessions de **cette entreprise** expirées
   * à `maintenant`, jamais celles d'une autre ; les tentatives dont le verrou est échu, ou
   * sans verrou dont le dernier essai est antérieur ou égal à `maintenant − fenetreMs`.
   * Jamais une tentative sous un verrou en cours. La durée de la fenêtre reste au service.
   */
  purgerApresConnexion(
    entrepriseId: string,
    maintenant: Date,
    fenetreMs: number,
  ): Promise<void>;
  effacerTentatives(email: string): Promise<void>;
  creerSession(session: NouvelleSession): Promise<void>;
  lireSession(empreinte: string): Promise<SessionEnregistree | null>;
  prolongerSession(empreinte: string, expireLe: Date): Promise<void>;
  supprimerSession(empreinte: string): Promise<void>;
  lireEntreprise(entrepriseId: string): Promise<EntrepriseAvecReglages | null>;
  existeUneEntreprise(): Promise<boolean>;
  installer(installation: NouvelleInstallation): Promise<Installation>;
}

/** Dépendances du service, injectées par l'assemblage ou par un test. */
export type DependancesEquipe = {
  repository: RepositoryEquipe;
  horloge: Horloge;
};
