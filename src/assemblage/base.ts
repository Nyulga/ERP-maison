// Connexion unique de l'application à la base. C'est la seule instance unique admise
// par la règle `principes` : elle est créée ici, à l'assemblage, puis passée aux
// services par les portes (`src/app/`), jamais importée par un module (ADR 010).
import { creerBase } from "@/core/db/client";
import { lireEnvironnement } from "@/core/env";

export const { db: base, fermer: fermerBase } = creerBase(
  lireEnvironnement().DATABASE_URL,
);
