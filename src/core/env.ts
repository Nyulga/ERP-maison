// Lecture et validation de l'environnement (`.env.local`, variables du serveur). Seul
// point du code qui lit `process.env` : tout le reste reçoit ses valeurs d'ici.
import { z } from "zod";

const schemaEnvironnement = z.object({
  DATABASE_URL: z
    .string({ error: "DATABASE_URL est obligatoire" })
    .startsWith("postgres", "DATABASE_URL doit être une URL PostgreSQL"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type Environnement = z.infer<typeof schemaEnvironnement>;

export function lireEnvironnement(
  source: Record<string, string | undefined> = process.env,
): Environnement {
  const resultat = schemaEnvironnement.safeParse(source);
  if (!resultat.success) {
    const details = resultat.error.issues
      .map((probleme) => probleme.message)
      .join(" ; ");
    throw new Error(`Configuration invalide : ${details}`);
  }
  return resultat.data;
}
