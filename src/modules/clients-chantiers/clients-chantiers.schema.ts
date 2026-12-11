// Tables du module `clients-chantiers` (s02) : les clients de l'entreprise. Les chantiers
// viendront avec s03. Lu aussi par `drizzle-kit`, hors de Next.js : pas de `server-only`
// ici (règle `secrets-et-donnees-sensibles`).
import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { entreprises } from "@/core/db/entreprises.schema";

/**
 * Fiche client : nom et e-mail obligatoires, téléphone et adresse facultatifs. L'e-mail,
 * en minuscules, est unique dans l'entreprise (décision du PO, s02). `nom_recherche` est
 * le nom en minuscules et sans accents, écrit par le seul repository (ADR 020).
 */
export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    entrepriseId: uuid("entreprise_id")
      .notNull()
      .references(() => entreprises.id, { onDelete: "cascade" }),
    nom: text("nom").notNull(),
    nomRecherche: text("nom_recherche").notNull(),
    email: text("email").notNull(),
    telephone: text("telephone"),
    rue: text("rue"),
    codePostal: text("code_postal"),
    ville: text("ville"),
    creeLe: timestamp("cree_le", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("clients_entreprise_idx").on(table.entrepriseId),
    uniqueIndex("clients_entreprise_email_idx").on(
      table.entrepriseId,
      table.email,
    ),
    index("clients_entreprise_nom_recherche_idx").on(
      table.entrepriseId,
      table.nomRecherche,
    ),
  ],
);
