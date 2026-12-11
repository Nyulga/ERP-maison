// Vérification de la session au plus près des données (guide d'authentification de
// Next.js, ADR 002) : lit le cookie, relit la session en base par le service `equipe`,
// redirige vers `/connexion` sinon. Toute page ou action qui lit une donnée d'entreprise
// appelle `exigerSession()` d'abord ; aucun `proxy.ts` ne la remplace.
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { ContexteSession, SessionOuverte } from "@/modules/equipe";
import { serviceEquipe } from "./equipe";

/** Nom du cookie qui porte le jeton de session (`HttpOnly`, `Secure`, `SameSite=Lax`). */
export const NOM_COOKIE_SESSION = "session";

/** Relit la session portée par un jeton ; `null` quand elle n'est pas valide. */
export type LireSession = (jeton: string) => Promise<ContexteSession | null>;

/**
 * Fabrique `exigerSession()` à partir de la lecture de session du service `equipe` :
 * elle renvoie le contexte de la session valide, ou redirige vers `/connexion`.
 */
export function creerExigerSession(
  lireSession: LireSession,
): () => Promise<ContexteSession> {
  return async () => {
    const jeton = (await cookies()).get(NOM_COOKIE_SESSION)?.value;
    const contexte = jeton ? await lireSession(jeton) : null;
    if (!contexte) redirect("/connexion");
    return contexte;
  };
}

/** La session de la requête en cours, relue une seule fois par rendu (`React.cache`). */
export const exigerSession = cache(
  creerExigerSession((jeton) => serviceEquipe.lireSession(jeton)),
);

/**
 * Pose le cookie de la session ouverte. Sans `Max-Age` : il vit le temps du navigateur,
 * et c'est l'expiration glissante de 8 h, relue en base à chaque requête, qui fait foi
 * (ADR 018) — un cookie de 8 h fixes couperait une session encore active.
 */
export async function poserCookieSession(session: SessionOuverte) {
  (await cookies()).set(NOM_COOKIE_SESSION, session.jeton, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
  });
}

/** Le jeton du cookie, ou une chaîne vide ; puis le cookie est effacé. */
export async function retirerCookieSession(): Promise<string> {
  const magasin = await cookies();
  const jeton = magasin.get(NOM_COOKIE_SESSION)?.value ?? "";
  magasin.delete(NOM_COOKIE_SESSION);
  return jeton;
}
