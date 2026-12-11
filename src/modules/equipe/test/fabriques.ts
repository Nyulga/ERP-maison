// Fabriques des données de test du module `equipe` : chaque fabrique renvoie un objet
// valide et fictif, le test passe ce qui compte pour lui (règle `donnees-de-test`).
import type { Horloge } from "@/core/horloge";
import type { NouvelleInstallation, Reglages, Role } from "../equipe.types";

/** Instant de départ commun aux tests : aucun test ne lit l'heure réelle. */
export const DEBUT = new Date("2026-03-02T08:00:00.000Z");

export const MINUTE_MS = 60_000;
export const HEURE_MS = 60 * MINUTE_MS;

/** Horloge fixe que le test avance lui-même. */
export type HorlogeReglable = Horloge & {
  avancer(millisecondes: number): void;
};

export function uneHorlogeReglable(depart: Date = DEBUT): HorlogeReglable {
  let instant = depart.getTime();
  return {
    maintenant: () => new Date(instant),
    avancer: (millisecondes) => {
      instant += millisecondes;
    },
  };
}

export type EntrepriseDeTest = { id: string; nom: string; reglages: Reglages };

export function uneEntreprise(
  surcharges: Partial<EntrepriseDeTest> = {},
): EntrepriseDeTest {
  return {
    id: "entreprise-a",
    nom: "Studio Lumière Démo",
    reglages: { tauxHoraireCentimes: 6500, tauxTvaPointsBase: 2000 },
    ...surcharges,
  };
}

export type MembreDeTest = {
  id: string;
  entrepriseId: string;
  nom: string;
  email: string;
  role: Role;
  actif: boolean;
  empreinteMotDePasse: string;
};

export function unMembre(surcharges: Partial<MembreDeTest> = {}): MembreDeTest {
  return {
    id: "membre-a",
    entrepriseId: "entreprise-a",
    nom: "Camille Démo",
    email: "camille@example.com",
    role: "chef_entreprise",
    actif: true,
    empreinteMotDePasse: "",
    ...surcharges,
  };
}

/** Installation complète, telle que le repository la reçoit. */
export function uneInstallation(
  surcharges: Partial<NouvelleInstallation> = {},
): NouvelleInstallation {
  return {
    entreprise: { nom: "Studio Lumière Démo" },
    reglages: { tauxHoraireCentimes: 6500, tauxTvaPointsBase: 2000 },
    chef: {
      nom: "Camille Démo",
      email: "camille@example.com",
      role: "chef_entreprise",
      empreinteMotDePasse: "empreinte-fictive",
    },
    ...surcharges,
  };
}

/** Saisie de l'installation, telle que le script d'installation la passe au service. */
export function uneSaisieInstallation(
  surcharges: Record<string, string> = {},
): Record<string, string> {
  return {
    nomEntreprise: "Studio Lumière Démo",
    nomChef: "Camille Démo",
    email: "camille@example.com",
    motDePasse: "mot-de-passe-de-demo-1",
    ...surcharges,
  };
}
