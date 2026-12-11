// Table `entreprises`, unité du cloisonnement : chaque table de données d'entreprise la
// référence par sa clé étrangère. Elle vit dans la couche commune et non dans un module
// (ADR 019), pour qu'aucun module ne dépende d'un autre domaine pour la référencer ; seul
// le module `equipe` l'écrit, à l'installation. Définition inchangée depuis s01. Lu aussi
// par `drizzle-kit`, hors de Next.js : pas de `server-only` ici.
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const entreprises = pgTable("entreprises", {
  id: uuid("id").primaryKey().defaultRandom(),
  nom: text("nom").notNull(),
  creeLe: timestamp("cree_le", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
});
