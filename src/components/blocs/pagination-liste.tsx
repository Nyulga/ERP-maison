// Pages d'une liste paginée (docs/design/blocs.html) : précédente, numéros, suivante. Le
// résumé (« Clients 1 à 20 sur 47 ») et la place du pied viennent de `CarteListe` (gabarit
// Liste) : ce bloc ne pose que la navigation. Tout arrive prêt : le résumé, les numéros et
// leurs adresses ; le bloc ne calcule aucune page.
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

/** Un numéro de page, ou une ellipse (« … ») entre deux numéros non consécutifs. */
export type PageDeListe =
  | { numero: string; href: string; courante: boolean }
  | { ellipse: true };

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

/** Clé d'une entrée : son numéro, ou pour une ellipse le numéro qui la précède. */
function cleDe(pages: PageDeListe[], index: number) {
  const page = pages[index];
  if (!("ellipse" in page)) return page.numero;
  const precedente = pages[index - 1];
  return `ellipse-${precedente && !("ellipse" in precedente) ? precedente.numero : "debut"}`;
}

/** Pages d'une liste, à droite du pied de sa carte ; le résumé se pose à gauche. */
export function PaginationListe(proprietes: ProprietesPaginationListe) {
  const { libelle, pages, hrefPrecedente, hrefSuivante } = proprietes;
  return (
    <Pagination aria-label={libelle}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={hrefPrecedente}
            inactif={!hrefPrecedente}
            data-testid="page-precedente"
          />
        </PaginationItem>
        {pages.map((page, index) => (
          <PaginationItem key={cleDe(pages, index)}>
            {"ellipse" in page ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink href={page.href} isActive={page.courante}>
                {page.numero}
              </PaginationLink>
            )}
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
  );
}
