// Journal de l'application (ADR 015, règle `journal`) : une ligne = un objet JSON sur la
// console, avec le niveau, un message en français et un contexte. Jamais d'e-mail, de mot
// de passe, de jeton ni d'empreinte : un identifiant technique suffit.
import "server-only";

type Niveau = "info" | "erreur";

/** Contexte d'une ligne : des identifiants techniques, jamais une donnée sensible. */
export type ContexteJournal = Record<string, string | number | boolean>;

export type Journal = {
  info(message: string, contexte?: ContexteJournal): void;
  erreur(message: string, contexte?: ContexteJournal): void;
};

function ecrire(niveau: Niveau, message: string, contexte: ContexteJournal) {
  const ligne = JSON.stringify({ niveau, message, contexte });
  if (niveau === "erreur") console.error(ligne);
  else console.info(ligne);
}

/** Journal sur la console ; l'instant est ajouté par l'hébergeur qui collecte la sortie. */
export function creerJournal(): Journal {
  return {
    info: (message, contexte = {}) => ecrire("info", message, contexte),
    erreur: (message, contexte = {}) => ecrire("erreur", message, contexte),
  };
}
