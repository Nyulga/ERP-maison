// Tests de la lecture de l'environnement : une configuration complète est acceptée,
// une configuration incomplète est refusée avec un message en français.
import { describe, expect, it } from "vitest";
import { lireEnvironnement } from "./env";

describe("lireEnvironnement", () => {
  it("accepte une configuration complète", () => {
    const env = lireEnvironnement({
      DATABASE_URL: "postgres://erp:erp@localhost:5432/erp",
      NODE_ENV: "test",
    });
    expect(env.DATABASE_URL).toBe("postgres://erp:erp@localhost:5432/erp");
  });

  it("refuse une configuration sans DATABASE_URL, avec un message en français", () => {
    expect(() => lireEnvironnement({})).toThrow(/DATABASE_URL est obligatoire/);
  });
});
