// Pied d'une liste paginée (docs/design/blocs.html) : à gauche ce qui est montré
// (« Clients 1 à 20 sur 47 »), à droite les pages. Tout arrive prêt : le résumé, les
// numéros et leurs adresses ; le bloc ne calcule aucune page.
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export type PageDeListe = { numero: string; href: string; courante: boolean };

export type ProprietesPaginationListe = {
  /** Phrase de résumé, déjà écrite (« Clients 1 à 20 sur 47 »). */
  resume: string;
  /** Nom de la navigation pour les lecteurs d'écran (« Pagination des clients »). */
  libelle: string;
  pages: PageDeListe[];
  /** Adresse de la page précédente ; absente sur la première page. */
  hrefPrecedente?: string;
  /** Adresse de la page suivante ; absente sur la dernière page. */
  hrefSuivante?: string;
};

/** Résumé et pages d'une liste, sous son tableau. */
export function PaginationListe(proprietes: ProprietesPaginationListe) {
  const { resume, libelle, pages, hrefPrecedente, hrefSuivante } = proprietes;
  return (
    <div className="flex flex-col items-start gap-3 border-t px-4 py-3.5 text-detail text-texte-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <p>{resume}</p>
      <Pagination aria-label={libelle}>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href={hrefPrecedente}
              inactif={!hrefPrecedente}
              data-testid="page-precedente"
            />
          </PaginationItem>
          {pages.map((page) => (
            <PaginationItem key={page.numero}>
              <PaginationLink href={page.href} isActive={page.courante}>
                {page.numero}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              href={hrefSuivante}
              inactif={!hrefSuivante}
              data-testid="page-suivante"
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
