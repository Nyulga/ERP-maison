// Repository du module `equipe` : accès Drizzle aux entreprises, réglages, membres,
// sessions et tentatives de connexion. Aucune règle métier ici : il stocke et relit.
// Toute lecture de données d'entreprise est filtrée par l'entreprise reçue de la session ;
// seule la recherche du membre par e-mail, à la connexion, précède toute session.
import "server-only";
import { and, eq, isNull, lte, or, sql } from "drizzle-orm";
import type { Base, Transaction } from "@/core/db/client";
import { entreprises } from "@/core/db/entreprises.schema";
import {
  membres,
  reglages,
  sessions,
  tentativesConnexion,
} from "./equipe.schema";
import type {
  EntrepriseAvecReglages,
  EssaiReserve,
  Installation,
  MembreAuthentifiable,
  NouvelleInstallation,
  RepositoryEquipe,
  SessionEnregistree,
} from "./equipe.types";

/** La base de l'application, ou une transaction ouverte sur elle. */
export type ExecuteurEquipe = Base | Transaction;

async function trouverMembreParEmail(
  db: ExecuteurEquipe,
  email: string,
): Promise<MembreAuthentifiable | null> {
  const [membre] = await db
    .select({
      id: membres.id,
      entrepriseId: membres.entrepriseId,
      empreinteMotDePasse: membres.empreinteMotDePasse,
      actif: membres.actif,
    })
    .from(membres)
    .where(eq(membres.email, email));
  return membre ?? null;
}

/** Un essai de connexion à réserver, et la fenêtre fixée par le service (s18). */
type EssaiAReserver = { email: string; maintenant: Date; fenetreMs: number };

/**
 * Réserve le rang d'un essai en une seule instruction (revue F1) : l'insertion ou
 * l'incrément se fait sous le verrou de ligne de PostgreSQL, donc deux essais simultanés
 * ne lisent jamais le même compteur. Un verrou échu à `maintenant` remet le rang à 1 et
 * s'efface ; un verrou en cours est renvoyé tel quel, jamais prolongé. Sans verrou, un
 * dernier essai sorti de la fenêtre remet aussi le rang à 1 ; chaque essai écrit son
 * instant dans `dernier_essai` (s18, ADR 022). Les expressions du `SET` lisent toutes
 * l'ancienne ligne : l'ordre des colonnes n'y change rien.
 */
async function reserverEssai(
  db: ExecuteurEquipe,
  { email, maintenant, fenetreMs }: EssaiAReserver,
): Promise<EssaiReserve> {
  const verrou = tentativesConnexion.verrouilleJusqua;
  const seuil = new Date(maintenant.getTime() - fenetreMs).toISOString();
  const verrouEchu = sql`${verrou} <= ${maintenant.toISOString()}::timestamptz`;
  const essaiPerime = sql`(${verrou} IS NULL AND ${tentativesConnexion.dernierEssai} <= ${seuil}::timestamptz)`;
  const [essai] = await db
    .insert(tentativesConnexion)
    .values({
      email,
      echecs: 1,
      verrouilleJusqua: null,
      dernierEssai: maintenant,
    })
    .onConflictDoUpdate({
      target: tentativesConnexion.email,
      set: {
        echecs: sql`CASE WHEN ${verrouEchu} OR ${essaiPerime} THEN 1 ELSE ${tentativesConnexion.echecs} + 1 END`,
        verrouilleJusqua: sql`CASE WHEN ${verrouEchu} THEN NULL ELSE ${verrou} END`,
        dernierEssai: maintenant,
      },
    })
    .returning({ rang: tentativesConnexion.echecs, verrouilleJusqua: verrou });
  return essai;
}

/**
 * Pose le verrou d'un identifiant par une seule écriture conditionnelle (s17, ADR 021) :
 * seulement sur sa ligne, et seulement si elle n'a aucun verrou. Deux essais qui posent
 * le verrou en même temps n'en écrivent qu'un ; un verrou existant n'est jamais remplacé,
 * donc jamais prolongé. Sans ligne, rien n'est écrit.
 */
async function poserVerrouSiAbsent(
  db: ExecuteurEquipe,
  email: string,
  verrouilleJusqua: Date,
): Promise<void> {
  await db
    .update(tentativesConnexion)
    .set({ verrouilleJusqua })
    .where(
      and(
        eq(tentativesConnexion.email, email),
        isNull(tentativesConnexion.verrouilleJusqua),
      ),
    );
}

/** Ce que la purge d'après connexion reçoit du service (s18). */
type Purge = { entrepriseId: string; maintenant: Date; fenetreMs: number };

/**
 * Purge après une connexion réussie (s18, ADR 022), deux suppressions dans une seule
 * transaction : les sessions expirées de **l'entreprise du membre** seulement
 * (cloisonnement) ; les tentatives au verrou échu, ou sans verrou au dernier essai sorti de
 * la fenêtre — jamais une ligne sous un verrou en cours. `tentatives_connexion` n'a pas
 * d'entreprise, par construction : sa purge vaut pour toute l'instance.
 */
async function purgerApresConnexion(
  db: ExecuteurEquipe,
  { entrepriseId, maintenant, fenetreMs }: Purge,
): Promise<void> {
  const verrou = tentativesConnexion.verrouilleJusqua;
  const seuil = new Date(maintenant.getTime() - fenetreMs);
  await db.transaction(async (tx) => {
    await tx
      .delete(sessions)
      .where(
        and(
          eq(sessions.entrepriseId, entrepriseId),
          lte(sessions.expireLe, maintenant),
        ),
      );
    await tx
      .delete(tentativesConnexion)
      .where(
        or(
          lte(verrou, maintenant),
          and(isNull(verrou), lte(tentativesConnexion.dernierEssai, seuil)),
        ),
      );
  });
}

/**
 * La session et son membre, joints sur la même entreprise : une session ne porte jamais
 * le membre d'une autre entreprise (AC4).
 */
async function lireSession(
  db: ExecuteurEquipe,
  empreinte: string,
): Promise<SessionEnregistree | null> {
  const [session] = await db
    .select({
      membreId: sessions.membreId,
      entrepriseId: sessions.entrepriseId,
      nom: membres.nom,
      role: membres.role,
      actif: membres.actif,
      expireLe: sessions.expireLe,
    })
    .from(sessions)
    .innerJoin(
      membres,
      and(
        eq(membres.id, sessions.membreId),
        eq(membres.entrepriseId, sessions.entrepriseId),
      ),
    )
    .where(eq(sessions.empreinte, empreinte));
  return session ?? null;
}

async function lireEntreprise(
  db: ExecuteurEquipe,
  entrepriseId: string,
): Promise<EntrepriseAvecReglages | null> {
  const [entreprise] = await db
    .select({
      nom: entreprises.nom,
      tauxHoraireCentimes: reglages.tauxHoraireCentimes,
      tauxTvaPointsBase: reglages.tauxTvaPointsBase,
    })
    .from(entreprises)
    .innerJoin(reglages, eq(reglages.entrepriseId, entreprises.id))
    .where(eq(entreprises.id, entrepriseId));
  if (!entreprise) return null;
  const { nom, ...reglagesLus } = entreprise;
  return { nom, reglages: reglagesLus };
}

async function existeUneEntreprise(db: ExecuteurEquipe): Promise<boolean> {
  const [entreprise] = await db
    .select({ id: entreprises.id })
    .from(entreprises)
    .limit(1);
  return entreprise !== undefined;
}

/** L'entreprise, ses réglages et son chef, en une transaction : rien de partiel. */
async function installer(
  db: ExecuteurEquipe,
  installation: NouvelleInstallation,
): Promise<Installation> {
  return db.transaction(async (tx) => {
    const [entreprise] = await tx
      .insert(entreprises)
      .values(installation.entreprise)
      .returning({ id: entreprises.id });
    await tx
      .insert(reglages)
      .values({ entrepriseId: entreprise.id, ...installation.reglages });
    const [chef] = await tx
      .insert(membres)
      .values({ entrepriseId: entreprise.id, ...installation.chef })
      .returning({ id: membres.id });
    return { entrepriseId: entreprise.id, membreId: chef.id };
  });
}

export function creerRepositoryEquipe(db: ExecuteurEquipe): RepositoryEquipe {
  return {
    trouverMembreParEmail: (email) => trouverMembreParEmail(db, email),
    poserVerrouSiAbsent: (email, verrouilleJusqua) =>
      poserVerrouSiAbsent(db, email, verrouilleJusqua),
    reserverEssai: (email, maintenant, fenetreMs) =>
      reserverEssai(db, { email, maintenant, fenetreMs }),
    purgerApresConnexion: (entrepriseId, maintenant, fenetreMs) =>
      purgerApresConnexion(db, { entrepriseId, maintenant, fenetreMs }),
    effacerTentatives: async (email) => {
      await db
        .delete(tentativesConnexion)
        .where(eq(tentativesConnexion.email, email));
    },
    creerSession: async (session) => {
      await db.insert(sessions).values(session);
    },
    lireSession: (empreinte) => lireSession(db, empreinte),
    prolongerSession: async (empreinte, expireLe) => {
      await db
        .update(sessions)
        .set({ expireLe })
        .where(eq(sessions.empreinte, empreinte));
    },
    supprimerSession: async (empreinte) => {
      await db.delete(sessions).where(eq(sessions.empreinte, empreinte));
    },
    lireEntreprise: (entrepriseId) => lireEntreprise(db, entrepriseId),
    existeUneEntreprise: () => existeUneEntreprise(db),
    installer: (installation) => installer(db, installation),
  };
}
