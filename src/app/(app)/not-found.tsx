// Page introuvable des écrans connectés (chore crud-corrections) : une fiche absente ou d'une
// autre entreprise (`notFound()` d'une page) et toute adresse inconnue (`[...introuvable]`)
// s'affichent ici, dans la coque et le thème, en français, avec un lien de retour. L'en-tête
// du gabarit Liste porte le titre ; l'état vide prend la place du contenu, dans la carte
// (docs/design-system.md, « UI patterns »). L'attribut `data-page-introuvable` dit au fil
// d'Ariane de la coque d'afficher « Page introuvable » (`fil-ariane.tsx`).
import { SearchX } from "lucide-react";
import Link from "next/link";
import { EtatVide } from "@/components/blocs/etats-de-bloc";
import { GabaritListe } from "@/components/gabarits/gabarit-liste";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function PageIntrouvable() {
  return (
    <div data-page-introuvable>
      <GabaritListe
        titre="Page introuvable"
        carte={
          <Card className="pt-4">
            <EtatVide
              icone={<SearchX />}
              titre="Cette page n'existe pas."
              texte="L'adresse est peut-être mal écrite, ou la fiche a été supprimée."
              actions={
                <Button asChild>
                  <Link href="/">Retour au tableau de bord</Link>
                </Button>
              }
              testId="page-introuvable"
            />
          </Card>
        }
      />
    </div>
  );
}
