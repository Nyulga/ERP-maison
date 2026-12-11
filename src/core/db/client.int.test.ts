// Test d'intégration de la fabrique de connexion : une vraie requête sur le
// PostgreSQL local (`DATABASE_URL_TEST`, `docker compose up -d`).
import { sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { lireEnvironnement } from "../env";
import { creerBase } from "./client";

describe("connexion à PostgreSQL (intégration)", () => {
  const { db, fermer } = creerBase(lireEnvironnement().DATABASE_URL);
  afterAll(fermer);

  it("exécute une requête sur la vraie base", async () => {
    const resultat = await db.execute(sql`select 1 as un`);
    expect(resultat.rows[0]).toEqual({ un: 1 });
  });
});
