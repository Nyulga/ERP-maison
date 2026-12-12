// Garde-fou de la remise à zéro de la base e2e (ADR 018) : une remise à zéro efface tout,
// elle ne vise donc que la base `erp_e2e` d'un serveur local. Sans connexion : la garde
// elle-même, et la forme d'URL qu'elle admet, vivent dans `scripts/base-locale.ts`.
import { lireUrlBaseLocale } from "../base-locale";

export const BASE_E2E = "erp_e2e";

/** L'URL de la base e2e ; lève avant toute connexion si elle désigne autre chose. */
export function lireUrlBaseE2e(brute: string): URL {
  return lireUrlBaseLocale(brute, BASE_E2E);
}
