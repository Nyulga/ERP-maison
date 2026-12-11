// Fabrique de la connexion à PostgreSQL : un pool `pg` et le client Drizzle qui porte
// le schéma agrégé. Elle reçoit l'URL et ne lit jamais l'environnement ; l'instance
// unique de l'application est créée dans `src/assemblage/base.ts` (ADR 010).
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export function creerBase(url: string) {
  const pool = new Pool({ connectionString: url });
  return { db: drizzle(pool, { schema }), fermer: () => pool.end() };
}

export type Base = ReturnType<typeof creerBase>["db"];
