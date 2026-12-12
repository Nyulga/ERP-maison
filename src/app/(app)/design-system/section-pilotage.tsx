// Sections du tableau de bord de la page jetable `/design-system` (leçon DS-03) : la carte
// d'indicateur (rempli, chargement, sans donnée) et la frise des chantiers (rempli, vide).
import { CircleCheck, Plus, Send } from "lucide-react";
import Link from "next/link";
import { CarteIndicateur } from "@/components/blocs/carte-indicateur";
import { FriseChantiers } from "@/components/blocs/frise-chantiers";
import { Button } from "@/components/ui/button";
import { Etat, Grille, Section } from "./cadre";
import {
  AUJOURDHUI_FICTIF,
  CHANTIERS_FICTIFS,
  MOIS_FICTIFS,
} from "./donnees-chantiers";

const TAUX = "Taux d'acceptation sur 90 jours";

/** La carte d'indicateur dans ses trois états. */
export function SectionIndicateurs() {
  return (
    <Section
      id="indicateurs"
      titre="Carte d'indicateur du tableau de bord"
      puces={["CarteIndicateur"]}
      intro="Un libellé, un grand chiffre, une ligne de contexte. Sans donnée, la carte le dit au lieu d'afficher un zéro trompeur. La variante vedette porte un liseré fixe, jamais animé."
    >
      <Grille colonnes={3}>
        <Etat titre="Rempli" precision="variante vedette">
          <CarteIndicateur
            etat="rempli"
            vedette
            libelle="Devis envoyés ce mois"
            icone={<Send />}
            valeur="11"
            tendance="+3"
            pied="contre 8 en novembre"
          />
        </Etat>
        <Etat titre="Chargement">
          <CarteIndicateur
            etat="chargement"
            libelle={TAUX}
            icone={<CircleCheck />}
          />
        </Etat>
        <Etat titre="Sans donnée">
          <CarteIndicateur
            etat="sansDonnee"
            libelle={TAUX}
            icone={<CircleCheck />}
            pied="Aucun devis accepté ni refusé sur les 90 derniers jours."
          />
        </Etat>
      </Grille>
    </Section>
  );
}

const PERIODE = "D'octobre 2026 à janvier 2027";

/** La frise des chantiers remplie, puis vide. */
export function SectionFrise() {
  return (
    <Section
      id="frise"
      titre="Frise des chantiers"
      puces={["FriseChantiers"]}
      intro="Une ligne par chantier sur quatre mois, la ligne « aujourd'hui » en bleu (ambre en sombre). Un chantier hors de la période le dit au lieu de disparaître. La liste lue par un lecteur d'écran double la frise."
    >
      <Grille colonnes={1}>
        <Etat titre="Rempli">
          <FriseChantiers
            etat="rempli"
            titre="Frise des périodes"
            periode={PERIODE}
            mois={MOIS_FICTIFS}
            chantiers={CHANTIERS_FICTIFS}
            aujourdhui={AUJOURDHUI_FICTIF}
          />
        </Etat>
        <Etat titre="Vide" precision="aucun chantier sur la période">
          <FriseChantiers
            etat="vide"
            titre="Frise des périodes"
            periode={PERIODE}
            texteVide="Aucun chantier entre octobre 2026 et janvier 2027."
            actions={
              <Button asChild>
                <Link href="#frise">
                  <Plus aria-hidden />
                  Nouveau chantier
                </Link>
              </Button>
            }
          />
        </Etat>
      </Grille>
    </Section>
  );
}
