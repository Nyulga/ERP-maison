// Jetons de session (ADR 006, ADR 018) : une valeur tirée au hasard, qui ne vit que dans
// le cookie, et son empreinte SHA-256, seule valeur stockée en base. `node:crypto`
// remplace `@oslojs/crypto`, qui n'est plus maintenu (ADR 018).
import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** 32 octets aléatoires : impossible à deviner, même par essais répétés. */
const OCTETS_DU_JETON = 32;

/** Nouveau jeton aléatoire, encodé pour un cookie (base64url). */
export function genererJeton(): string {
  return randomBytes(OCTETS_DU_JETON).toString("base64url");
}

/**
 * Empreinte SHA-256 d'un jeton, en hexadécimal. Elle sert de clé à la session en base :
 * la session se retrouve par une égalité sur l'empreinte, sans comparaison de secret dans
 * notre code, et une fuite de la base ne donne aucun jeton utilisable.
 */
export function empreinteDuJeton(jeton: string): string {
  return createHash("sha256").update(jeton).digest("hex");
}
