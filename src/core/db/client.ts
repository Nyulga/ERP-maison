import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { lireEnvironnement } from "../env";
import * as schema from "./schema";

export function creerBase(url: string = lireEnvironnement().DATABASE_URL) {
  const pool = new Pool({ connectionString: url });
  return { db: drizzle(pool, { schema }), fermer: () => pool.end() };
}

export type Base = ReturnType<typeof creerBase>["db"];
