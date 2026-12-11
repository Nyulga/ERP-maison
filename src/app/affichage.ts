// Mise en forme des valeurs affichées par les écrans : libellés des rôles, montants en
// euros, taux en pourcentage. La conversion des centimes et des points de base se fait
// ici, à l'affichage seulement (règle `montants-et-dates`).
import type { Role } from "@/modules/equipe";

const LIBELLES_DES_ROLES: Record<Role, string> = {
  chef_entreprise: "Chef d'entreprise",
  charge_affaire: "Chargé d'affaires",
  secretaire: "Secrétaire",
};

const CENTIMES_PAR_EURO = 100;
const POINTS_DE_BASE_PAR_UNITE = 10_000;

const euros = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});
const pourcentage = new Intl.NumberFormat("fr-FR", {
  style: "percent",
  maximumFractionDigits: 2,
});

export const libelleDuRole = (role: Role) => LIBELLES_DES_ROLES[role];

export const formaterCentimes = (centimes: number) =>
  euros.format(centimes / CENTIMES_PAR_EURO);

export const formaterPointsDeBase = (points: number) =>
  pourcentage.format(points / POINTS_DE_BASE_PAR_UNITE);
