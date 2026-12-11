// Fabrique de la connexion à PostgreSQL : un pool `pg` et le client Drizzle. Elle reçoit
// l'URL et ne lit jamais l'environnement ; l'instance unique de l'application est créée
// dans `src/assemblage/base.ts` (ADR 010). Les repositories n'utilisent que le
// constructeur de requêtes : le client n'a pas besoin du schéma, qui est agrégé pour
// `drizzle-kit` dans `src/assemblage/schema.ts` (la couche commune n'importe aucun module).
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

export function creerBase(url: string) {
  const pool = new Pool({ connectionString: url });
  return { db: drizzle(pool), fermer: () => pool.end() };
}

export type Base = ReturnType<typeof creerBase>["db"];

/** Transaction Drizzle, reçue par les repositories au même titre que la base. */
export type Transaction = Parameters<Parameters<Base["transaction"]>[0]>[0];
