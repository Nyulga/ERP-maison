// Installation proprement dite, lancée par `scripts/installer.ts` sous la condition
// `react-server` : lit les variables `INSTALLATION_*`, appelle le service `installer`
// par l'assemblage, et journalise le résultat sans aucune donnée sensible (règle
// `journal`). Sort en code 1 sur un refus (déjà installée, saisie invalide).
import { fermerBase } from "@/assemblage/base";
import { serviceEquipe } from "@/assemblage/equipe";
import { lireEnvironnementInstallation } from "@/core/env";
import { creerJournal } from "@/core/journal";

const journal = creerJournal();

async function installer(): Promise<boolean> {
  const variables = lireEnvironnementInstallation();
  const resultat = await serviceEquipe.installer({
    nomEntreprise: variables.INSTALLATION_ENTREPRISE_NOM,
    nomChef: variables.INSTALLATION_CHEF_NOM,
    email: variables.INSTALLATION_CHEF_EMAIL,
    motDePasse: variables.INSTALLATION_CHEF_MOT_DE_PASSE,
  });
  if (!resultat.ok) {
    journal.erreur(resultat.erreur.message, {
      code: resultat.erreur.code,
      champs: Object.keys(resultat.erreur.champs ?? {}).join(","),
    });
    return false;
  }
  journal.info("Entreprise installée.", {
    entrepriseId: resultat.valeur.entrepriseId,
    membreId: resultat.valeur.membreId,
  });
  return true;
}

installer()
  .then((reussie) => {
    process.exitCode = reussie ? 0 : 1;
  })
  .catch((erreur: unknown) => {
    journal.erreur("L'installation a échoué.", {
      cause: erreur instanceof Error ? erreur.message : "inconnue",
    });
    process.exitCode = 1;
  })
  .finally(fermerBase);
