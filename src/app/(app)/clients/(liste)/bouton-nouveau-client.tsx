// Bouton « Nouveau client » de la liste des clients : l'action principale de l'en-tête, et
// celle de la liste vide. Partagé par la page, son état de chargement et son état d'erreur,
// pour que l'en-tête ne bouge pas d'un état à l'autre.
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Lien vers la création d'un client ; `testId` seulement sur celui de l'en-tête (E2E s02). */
export function BoutonNouveauClient({ testId }: { testId?: string }) {
  return (
    <Button asChild>
      <Link href="/clients/nouveau" data-testid={testId}>
        <Plus aria-hidden />
        Nouveau client
      </Link>
    </Button>
  );
}
