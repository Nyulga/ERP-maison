import { sql } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { creerBase } from "./client";

describe("connexion à PostgreSQL (intégration)", () => {
  const { db, fermer } = creerBase();
  afterAll(fermer);

  it("exécute une requête sur la vraie base", async () => {
    const resultat = await db.execute(sql`select 1 as un`);
    expect(resultat.rows[0]).toEqual({ un: 1 });
  });
});
