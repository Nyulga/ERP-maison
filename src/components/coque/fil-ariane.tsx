"use client";
// Fil d'Ariane de la barre du haut (docs/design-system.md, « Layout ») : un libellé français
// par segment de l'adresse, les niveaux parents en liens, la page courante en gras.
// Composant client : l'adresse se lit avec `usePathname`, un layout ne se réaffichant pas
// d'une page à l'autre (guide Next.js, `layout.md`). Sur une page introuvable, l'adresse ne
// dit pas que la fiche manque : la page le signale par `data-page-introuvable`
// (`src/app/(app)/not-found.tsx`), et le CSS (`:has`, sur le groupe `coque` de la coque)
// remplace les niveaux par « Page introuvable » — dès le rendu serveur, sans effet ni clignement.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

/** Segments au libellé fixe, où qu'ils apparaissent. */
const LIBELLES_FIXES = new Map([["clients", "Clients"]]);

/**
 * Sous une liste : la création (`nouveau`) et un élément (`[id]`, tout autre segment), nommé
 * comme l'écran qui s'y ouvre. Pour un client, c'est aujourd'hui la modification (s02) ; le
 * libellé deviendra « Fiche client » avec l'écran de détail.
 */
const LIBELLES_SOUS_UNE_LISTE = new Map([
  ["clients", { nouveau: "Nouveau client", element: "Modifier le client" }],
]);

/** Libellé d'un segment, lu d'après son parent quand il n'a pas de libellé fixe. */
function libelleDuSegment(segment: string, parent: string) {
  const fixe = LIBELLES_FIXES.get(segment);
  if (fixe) return fixe;
  const sousListe = LIBELLES_SOUS_UNE_LISTE.get(parent);
  if (!sousListe) return "Page";
  return segment === "nouveau" ? sousListe.nouveau : sousListe.element;
}

type Niveau = { libelle: string; href: string };

/** Les niveaux de l'adresse, du plus haut au plus bas ; l'accueil est le tableau de bord. */
function niveauxDe(chemin: string): Niveau[] {
  const segments = chemin.split("/").filter(Boolean);
  if (segments.length === 0) return [{ libelle: "Tableau de bord", href: "/" }];
  return segments.map((segment, rang) => ({
    libelle: libelleDuSegment(segment, segments[rang - 1] ?? ""),
    href: `/${segments.slice(0, rang + 1).join("/")}`,
  }));
}

/** Où l'on se trouve dans l'application, en haut de la zone principale. */
export function FilAriane() {
  const niveaux = niveauxDe(usePathname());
  const dernier = niveaux.length - 1;
  return (
    <Breadcrumb data-testid="fil-ariane">
      <BreadcrumbList className="hidden group-has-[[data-page-introuvable]]/coque:flex">
        <BreadcrumbItem>
          <BreadcrumbPage>Page introuvable</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
      <BreadcrumbList className="group-has-[[data-page-introuvable]]/coque:hidden">
        {niveaux.map((niveau, rang) => (
          <Fragment key={niveau.href}>
            {rang > 0 ? <BreadcrumbSeparator /> : null}
            <BreadcrumbItem>
              {rang === dernier ? (
                <BreadcrumbPage>{niveau.libelle}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link href={niveau.href}>{niveau.libelle}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
