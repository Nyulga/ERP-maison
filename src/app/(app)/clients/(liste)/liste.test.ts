// Tests de la mise en forme de la liste des clients (s22, issue #13) : compteur, résumé du
// pied et numéros de page, calculés par la fonction pure `proprietesDeLaListe`, sans rendu
// (règle `tests/adapters`). Le rendu lui-même relève du contrôle visuel.
import { expect, it } from "vitest";
import type { ProprietesListeClients } from "@/components/blocs/liste-clients";
import type { Client, PageDeClients } from "@/modules/clients-chantiers";
import { proprietesDeLaListe } from "./liste";

const TAILLE_PAGE = 50;

/** Client fictif de rang `rang`, à l'identifiant de forme uuid. */
const unClientListe = (rang: number): Client => ({
  id: `00000000-0000-4000-8000-${String(rang).padStart(12, "0")}`,
  nom: `Client ${rang} Démo`,
  email: `client-${rang}@example.com`,
  telephone: null,
  rue: null,
  codePostal: null,
  ville: null,
});

/** La page `page` d'une liste de `total` clients, telle que le service la renvoie. */
function unePage(total: number, page: number): PageDeClients {
  const debut = (page - 1) * TAILLE_PAGE;
  const nombre = Math.max(0, Math.min(TAILLE_PAGE, total - debut));
  return {
    clients: Array.from({ length: nombre }, (_, i) =>
      unClientListe(debut + i + 1),
    ),
    page,
    suivante: total > debut + TAILLE_PAGE,
    total,
    taillePage: TAILLE_PAGE,
  };
}

/** Les propriétés de l'état « rempli », ou l'échec du test si la liste est dans un autre état. */
function rempli(proprietes: ProprietesListeClients) {
  if (proprietes.etat !== "rempli") {
    throw new Error(`état « rempli » attendu, reçu « ${proprietes.etat} »`);
  }
  return proprietes;
}

/** Les pages telles que la pagination les montre : un numéro, ou « … » pour une ellipse. */
const numeros = (proprietes: ReturnType<typeof rempli>) =>
  proprietes.pagination.pages.map((p) => ("ellipse" in p ? "…" : p.numero));

it("AC2 — page 2 sur 125 : compteur, « Clients 51 à 100 sur 125 », pages 1 2 3", () => {
  const liste = rempli(proprietesDeLaListe(unePage(125, 2), "", null));

  expect(liste.compte).toBe("125 clients");
  expect(liste.pagination.resume).toBe("Clients 51 à 100 sur 125");
  expect(liste.pagination.pages).toEqual([
    { numero: "1", href: "/clients?page=1", courante: false },
    { numero: "2", href: "/clients?page=2", courante: true },
    { numero: "3", href: "/clients?page=3", courante: false },
  ]);
});

it("AC3 — un seul résultat : « 1 client », « Clients 1 à 1 sur 1 »", () => {
  const liste = rempli(proprietesDeLaListe(unePage(1, 1), "dupon", null));

  expect(liste.compte).toBe("1 client");
  expect(liste.pagination.resume).toBe("Clients 1 à 1 sur 1");
});

it("AC4 — au-delà de 7 pages : première, dernière, courante et voisines, ellipses", () => {
  // [nombre de pages, page courante, pages montrées]
  const cas: [number, number, string[]][] = [
    [7, 4, ["1", "2", "3", "4", "5", "6", "7"]],
    [8, 1, ["1", "2", "…", "8"]],
    [20, 3, ["1", "2", "3", "4", "…", "20"]],
    [20, 10, ["1", "…", "9", "10", "11", "…", "20"]],
    [20, 20, ["1", "…", "19", "20"]],
  ];
  for (const [nombreDePages, page, attendues] of cas) {
    const total = nombreDePages * TAILLE_PAGE;
    const liste = rempli(proprietesDeLaListe(unePage(total, page), "", null));
    const courantes = liste.pagination.pages.filter(
      (p) => !("ellipse" in p) && p.courante,
    );

    expect(numeros(liste), `${nombreDePages} pages, page ${page}`).toEqual(
      attendues,
    );
    expect(courantes, `${nombreDePages} pages, page ${page}`).toEqual([
      expect.objectContaining({ numero: String(page) }),
    ]);
  }
});
