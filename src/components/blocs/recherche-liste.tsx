// Champ de recherche d'une liste (docs/design/blocs.html) : une pastille avec la loupe, qui
// envoie la recherche à l'adresse de la liste par un formulaire `GET` — touche Entrée, ou la
// loupe elle-même, bouton nommé « Rechercher » pour la souris et le doigt (sans elle, rien ne
// lançait la recherche hors du clavier). La recherche elle-même (sans casse ni accents) est
// faite par le serveur, jamais ici.
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type ProprietesRechercheListe = {
  /** Identifiant du champ, unique dans la page. */
  id: string;
  /** Adresse de la liste ; la recherche y part en paramètre `nom`. */
  action: string;
  /** Nom du paramètre envoyé (« q » pour la liste des clients, s02). */
  nom: string;
  /** Recherche en cours, remise dans le champ. */
  valeur?: string;
  /** Libellé lu par les lecteurs d'écran, et texte d'exemple du champ. */
  libelle: string;
};

/** Recherche par nom en tête d'une liste paginée. */
export function RechercheListe({
  id,
  action,
  nom,
  valeur,
  libelle,
}: ProprietesRechercheListe) {
  return (
    <search className="w-85 max-w-full">
      <form action={action} className="relative flex items-center">
        <label htmlFor={id} className="sr-only">
          {libelle}
        </label>
        <Input
          id={id}
          name={nom}
          type="search"
          defaultValue={valeur}
          placeholder={libelle}
          className="pl-10.5"
          data-testid="champ-recherche"
        />
        <Button
          type="submit"
          variant="link"
          size="icon-xs"
          aria-label="Rechercher"
          className="absolute left-2 text-texte-2 hover:text-marque-texte"
          data-testid="bouton-rechercher"
        >
          <Search aria-hidden className="size-4.5" />
        </Button>
      </form>
    </search>
  );
}
