// Hachage des mots de passe en argon2id (ADR 006, règle `sessions-et-jetons`) : seule
// l'empreinte est stockée, et la vérification compare en temps constant (argon2).
import "server-only";
import { hash, verify } from "@node-rs/argon2";

/** Empreinte argon2id d'un mot de passe, seule valeur stockée en base. */
export async function hacherMotDePasse(motDePasse: string): Promise<string> {
  return hash(motDePasse);
}

/**
 * Vrai quand le mot de passe correspond à l'empreinte. Une empreinte illisible vaut un
 * refus : la connexion échoue avec le message ordinaire, jamais avec une exception.
 */
export async function verifierMotDePasse(
  empreinte: string,
  motDePasse: string,
): Promise<boolean> {
  try {
    return await verify(empreinte, motDePasse);
  } catch {
    return false;
  }
}
