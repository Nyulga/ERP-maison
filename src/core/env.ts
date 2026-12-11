// Lecture et validation de l'environnement (`.env.local`, variables du serveur). Seul
// point du code qui lit `process.env` : tout le reste reçoit ses valeurs d'ici.
import { z } from "zod";

type Source = Record<string, string | undefined>;

const schemaEnvironnement = z.object({
  DATABASE_URL: z
    .string({ error: "DATABASE_URL est obligatoire" })
    .startsWith("postgres", "DATABASE_URL doit être une URL PostgreSQL"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

/** Variable d'installation obligatoire ; son contenu est validé par le service. */
const variableInstallation = (nom: string) =>
  z.string({ error: `${nom} est obligatoire` });

/**
 * Variables lues par la seule installation (ADR 018), dans un schéma séparé : le serveur
 * démarre sans elles, et le mot de passe initial du chef n'est jamais lu ailleurs.
 */
const schemaInstallation = z.object({
  INSTALLATION_ENTREPRISE_NOM: variableInstallation(
    "INSTALLATION_ENTREPRISE_NOM",
  ),
  INSTALLATION_CHEF_NOM: variableInstallation("INSTALLATION_CHEF_NOM"),
  INSTALLATION_CHEF_EMAIL: variableInstallation("INSTALLATION_CHEF_EMAIL"),
  INSTALLATION_CHEF_MOT_DE_PASSE: variableInstallation(
    "INSTALLATION_CHEF_MOT_DE_PASSE",
  ),
});

export type Environnement = z.infer<typeof schemaEnvironnement>;
export type EnvironnementInstallation = z.infer<typeof schemaInstallation>;

function valider<T>(schema: z.ZodType<T>, source: Source): T {
  const resultat = schema.safeParse(source);
  if (!resultat.success) {
    const details = resultat.error.issues
      .map((probleme) => probleme.message)
      .join(" ; ");
    throw new Error(`Configuration invalide : ${details}`);
  }
  return resultat.data;
}

export function lireEnvironnement(source: Source = process.env): Environnement {
  return valider(schemaEnvironnement, source);
}

/** Variables de l'installation de l'entreprise, lues par `scripts/installer.ts`. */
export function lireEnvironnementInstallation(
  source: Source = process.env,
): EnvironnementInstallation {
  return valider(schemaInstallation, source);
}
