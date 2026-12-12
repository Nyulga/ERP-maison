// Section « Liste paginée avec recherche » de la page jetable `/design-system` (leçon
// DS-03) : la liste des clients (s02) remplie, en chargement, vide, sans résultat et en
// erreur, avec les clients fictifs de docs/design/blocs.html.
import { Plus } from "lucide-react";
import Link from "next/link";
import { ListeClients } from "@/components/blocs/liste-clients";
import { Button } from "@/components/ui/button";
import { Etat, Grille, Section } from "./cadre";
import { CLIENTS_FICTIFS, PAGINATION_FICTIVE } from "./donnees-clients";

const ADRESSE = "/design-system";

/** La liste des clients dans ses cinq états. */
export function SectionListes() {
  return (
    <Section
      id="liste-clients"
      titre="Liste paginée avec recherche"
      puces={["s02", "ListeClients"]}
      intro="La recherche porte sur le nom, sans casse ni accents (côté serveur). Vingt clients par page."
    >
      <Grille colonnes={1}>
        <Etat titre="Rempli" precision="extrait de la page 1">
          <ListeClients
            etat="rempli"
            prefixe="lc-rempli"
            actionRecherche={ADRESSE}
            clients={CLIENTS_FICTIFS}
            compte="47 clients"
            pagination={PAGINATION_FICTIVE}
          />
        </Etat>
        <Etat
          titre="Chargement"
          precision="les colonnes restent, les lignes sont esquissées"
        >
          <ListeClients
            etat="chargement"
            prefixe="lc-chargement"
            actionRecherche={ADRESSE}
          />
        </Etat>
      </Grille>
      <Grille colonnes={3}>
        <Etat titre="Aucun client encore">
          <ListeClients
            etat="vide"
            actionRecherche={ADRESSE}
            actions={
              <Button asChild>
                <Link href="#formulaire-client">
                  <Plus aria-hidden />
                  Nouveau client
                </Link>
              </Button>
            }
          />
        </Etat>
        <Etat titre="Recherche sans résultat">
          <ListeClients
            etat="sansResultat"
            prefixe="lc-sans-resultat"
            actionRecherche={ADRESSE}
            recherche="morrel"
            hrefEffacer="#liste-clients"
          />
        </Etat>
        <Etat titre="Erreur">
          <ListeClients
            etat="erreur"
            prefixe="lc-erreur"
            actionRecherche={ADRESSE}
            hrefReessayer="#liste-clients"
          />
        </Etat>
      </Grille>
    </Section>
  );
}
