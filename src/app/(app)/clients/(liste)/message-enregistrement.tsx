"use client";
// Message de réussite après « Enregistrer le client » (chore crud-corrections), en alerte
// `succes` sous l'en-tête de la liste (gabarit Liste, emplacement `alerte`). La page ne le
// pose que si le témoin d'enregistrement est présent ; une fois le message affiché, le
// navigateur efface le témoin : un rechargement ou un retour à la liste ne le remontre pas.
import { CircleCheck } from "lucide-react";
import { useEffect } from "react";
import { Alert } from "@/components/ui/alert";
import {
  CHEMIN_TEMOIN_ENREGISTREMENT,
  NOM_TEMOIN_ENREGISTREMENT,
} from "../temoin-enregistrement";

/** « Le client est enregistré. », montré une seule fois. */
export function MessageEnregistrement() {
  useEffect(() => {
    globalThis.cookieStore?.delete({
      name: NOM_TEMOIN_ENREGISTREMENT,
      path: CHEMIN_TEMOIN_ENREGISTREMENT,
    });
  }, []);

  return (
    <Alert variant="succes" taille="compacte" data-testid="message-enregistre">
      <CircleCheck aria-hidden />
      <p className="col-start-2">Le client est enregistré.</p>
    </Alert>
  );
}
