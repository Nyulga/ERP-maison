// Garde-fou de la remise à zéro de la base e2e (ADR 018) : une remise à zéro efface tout,
// elle ne vise donc que la base `erp_e2e` d'un serveur local. Fonction pure, sans connexion.
//
// `pg` lit l'URL avec `pg-connection-string`, pas avec `URL` : un paramètre de requête
// (`?host=`, `?port=`…) l'emporte sur l'hôte écrit dans l'URL, et le schéma `socket:` prend
// le chemin pour hôte. La garde n'admet donc qu'une forme : `postgres://` ou
// `postgresql://`, hôte local, chemin `/erp_e2e`, sans paramètre de requête ni fragment,
// sans espace ni `%` (que `pg-connection-string` réencode avant de relire l'URL).

export const BASE_E2E = "erp_e2e";

const PROTOCOLES_POSTGRES = new Set(["postgres:", "postgresql:"]);
const HOTES_LOCAUX = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Vrai seulement pour une URL que `pg` comprendra comme `erp_e2e` sur ce poste. */
function designeLaBaseE2eLocale(brute: string): boolean {
  if (/[\s%]/.test(brute) || !URL.canParse(brute)) return false;
  const url = new URL(brute);
  return (
    PROTOCOLES_POSTGRES.has(url.protocol) &&
    HOTES_LOCAUX.has(url.hostname) &&
    url.pathname === `/${BASE_E2E}` &&
    url.search === "" &&
    url.hash === ""
  );
}

/** L'URL de la base e2e ; lève avant toute connexion si elle désigne autre chose. */
export function lireUrlBaseE2e(brute: string): URL {
  if (!designeLaBaseE2eLocale(brute)) {
    throw new Error(
      `Refus : seule la base locale ${BASE_E2E} se remet à zéro par ce script (URL sans paramètre de requête).`,
    );
  }
  return new URL(brute);
}
