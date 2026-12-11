// Tables du module `equipe` (s01) : les réglages de l'entreprise, ses membres, leurs
// sessions et les tentatives de connexion. La table `entreprises`, unité du cloisonnement,
// vit dans la couche commune (ADR 019) ; ce module la référence et seul l'installe. Lu
// aussi par `drizzle-kit`, hors de Next.js : pas de `server-only` ici (règle
// `secrets-et-donnees-sensibles`).
import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { entreprises } from "@/core/db/entreprises.schema";

/** Les trois rôles de bureau (ADR 002). */
export const roleMembre = pgEnum("role_membre", [
  "chef_entreprise",
  "charge_affaire",
  "secretaire",
]);

const instant = (nom: string) =>
  timestamp(nom, { withTimezone: true, mode: "date" });

/** Réglages de l'entreprise, un pour une : montants en centimes, TVA en points de base. */
export const reglages = pgTable("reglages", {
  entrepriseId: uuid("entreprise_id")
    .primaryKey()
    .references(() => entreprises.id, { onDelete: "cascade" }),
  tauxHoraireCentimes: integer("taux_horaire_centimes").notNull(),
  tauxTvaPointsBase: integer("taux_tva_points_base").notNull(),
});

/** Membre du bureau ; l'e-mail, en minuscules, est unique sur toute l'instance (ADR 018). */
export const membres = pgTable(
  "membres",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entrepriseId: uuid("entreprise_id")
      .notNull()
      .references(() => entreprises.id, { onDelete: "cascade" }),
    email: text("email").notNull().unique(),
    nom: text("nom").notNull(),
    role: roleMembre("role").notNull(),
    empreinteMotDePasse: text("empreinte_mot_de_passe").notNull(),
    actif: boolean("actif").notNull().default(true),
  },
  (table) => [index("membres_entreprise_idx").on(table.entrepriseId)],
);

/** Session ouverte : seule l'empreinte SHA-256 du jeton est stockée, et sert de clé. */
export const sessions = pgTable(
  "sessions",
  {
    empreinte: text("empreinte").primaryKey(),
    membreId: uuid("membre_id")
      .notNull()
      .references(() => membres.id, { onDelete: "cascade" }),
    entrepriseId: uuid("entreprise_id")
      .notNull()
      .references(() => entreprises.id, { onDelete: "cascade" }),
    expireLe: instant("expire_le").notNull(),
  },
  (table) => [
    index("sessions_membre_idx").on(table.membreId),
    index("sessions_entreprise_idx").on(table.entrepriseId),
  ],
);

/**
 * Échecs de connexion par e-mail normalisé, que le membre existe ou non (AC7) : aucune
 * clé étrangère, pour ne jamais révéler l'existence d'un identifiant. `dernier_essai` est
 * écrit à chaque essai : un dernier essai sorti de la fenêtre de 15 min ne compte plus, et
 * la ligne est purgée à la connexion suivante (s18, ADR 022).
 */
export const tentativesConnexion = pgTable("tentatives_connexion", {
  email: text("email").primaryKey(),
  echecs: integer("echecs").notNull(),
  verrouilleJusqua: instant("verrouille_jusqua"),
  dernierEssai: instant("dernier_essai").notNull().defaultNow(),
});
