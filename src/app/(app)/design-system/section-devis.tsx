// Sections du devis de la page jetable `/design-system` (leçon DS-03) : les lignes (rempli
// avec une ligne sans prix et deux quantités modifiées, chargement, vide, erreur) puis les
// totaux et la marge (rempli, vide, chargement, marge négative). Montants déjà formatés.
import { Layers, Plus } from "lucide-react";
import { LignesDevis } from "@/components/blocs/lignes-devis";
import { TotauxEtMarge } from "@/components/blocs/totaux-et-marge";
import { Button } from "@/components/ui/button";
import { Etat, Grille, Section } from "./cadre";
import {
  LIGNES_FICTIVES,
  MARGE_A_PERTE,
  MARGE_FICTIVE,
  SOURCE_FICTIVE,
  TOTAUX_A_PERTE,
  TOTAUX_A_ZERO,
  TOTAUX_FICTIFS,
} from "./donnees-devis";

/** Bouton discret d'ajout, au pied des lignes et dans l'état vide. */
function BoutonAjout({ libelle }: { libelle: string }) {
  return (
    <Button type="button" variant="ghost">
      <Plus aria-hidden />
      {libelle}
    </Button>
  );
}

/** Les lignes du devis dans leurs quatre états. */
export function SectionLignesDevis() {
  return (
    <Section
      id="lignes-devis"
      titre="Lignes du devis"
      puces={["LignesDevis"]}
      intro="Le prix d'achat et la marge par ligne ne se voient qu'ici, jamais sur le PDF du client. Une ligne sans prix se montre en rouge ; une quantité changée à la main se marque en ambre."
    >
      <Grille colonnes={1}>
        <Etat
          titre="Rempli"
          precision="une ligne sans prix, deux quantités modifiées"
        >
          <LignesDevis
            etat="rempli"
            titre="Matériel"
            source={SOURCE_FICTIVE}
            resumeModifications="2 quantités modifiées à la main"
            lignes={LIGNES_FICTIVES}
            actions={
              <>
                <BoutonAjout libelle="Ajouter un produit du catalogue" />
                <BoutonAjout libelle="Ajouter une ligne libre" />
              </>
            }
          />
        </Etat>
        <Etat titre="Chargement">
          <LignesDevis etat="chargement" titre="Matériel" />
        </Etat>
      </Grille>
      <Grille colonnes={2}>
        <Etat titre="Vide" precision="devis neuf, aucune ligne">
          <LignesDevis
            etat="vide"
            titre="Matériel"
            actions={
              <>
                <Button type="button">
                  <Layers aria-hidden />
                  Choisir un ouvrage type
                </Button>
                <BoutonAjout libelle="Ajouter un produit du catalogue" />
              </>
            }
          />
        </Etat>
        <Etat titre="Erreur">
          <LignesDevis
            etat="erreur"
            titre="Matériel"
            source={SOURCE_FICTIVE}
            hrefReessayer="#lignes-devis"
          />
        </Etat>
      </Grille>
    </Section>
  );
}

/** Les totaux et la marge dans leurs quatre états. */
export function SectionTotaux() {
  return (
    <Section
      id="totaux"
      titre="Totaux et marge du devis"
      puces={["TotauxEtMarge"]}
      intro="La marge se voit toujours, en euros et en pourcentage du total HT. Une marge négative n'est pas lissée : elle passe au rouge et une alerte le dit."
    >
      <Grille colonnes={2}>
        <Etat titre="Rempli" precision="D-2026-0014">
          <TotauxEtMarge
            etat="rempli"
            totaux={TOTAUX_FICTIFS}
            marge={MARGE_FICTIVE}
          />
        </Etat>
        <Etat titre="Vide" precision="aucune ligne">
          <TotauxEtMarge etat="vide" totaux={TOTAUX_A_ZERO} />
        </Etat>
        <Etat titre="Chargement">
          <TotauxEtMarge etat="chargement" />
        </Etat>
        <Etat
          titre="Marge négative"
          precision="D-2026-0017, SCI Les Terrasses du Parc"
        >
          <TotauxEtMarge
            etat="rempli"
            totaux={TOTAUX_A_PERTE}
            marge={MARGE_A_PERTE}
          />
        </Etat>
      </Grille>
    </Section>
  );
}
