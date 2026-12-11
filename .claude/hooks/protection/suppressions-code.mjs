// Suppressions récursives écrites en code (ADR 014) : `rmSync`/`rmdirSync`/`fs.rm` avec
// `recursive` (Node), `shutil.rmtree` (Python), `rimraf(…)`, `[IO.Directory]::Delete`
// (PowerShell). Le premier argument de l'appel doit être un dossier admis par
// `nettoyage.mjs` ; une expression (`path.join(…)`, une variable) est refusée.
import { refusDeSuppression, suppressionAdmise } from "./nettoyage.mjs";

const APPELS_RECURSIFS_SI_OPTION =
  /(?:rmsync|rmdirsync|\.rm|\.rmdir|\brm|\brmdir)\s*\(\s*([^,)]*)/g;
const APPELS_TOUJOURS_RECURSIFS =
  /(?:shutil\.rmtree|rimraf(?:sync|\.sync)?|\[(?:system\.)?io\.directory\]::delete)\s*\(\s*([^,)]*)/g;

const argument = (brut) => brut.replace(/["'\x60\s]/g, "");

/** Premiers arguments des appels de suppression récursive trouvés dans le code. */
function ciblesDuCode(code) {
  const texte = code.toLowerCase();
  const toujours = [...texte.matchAll(APPELS_TOUJOURS_RECURSIFS)];
  const siOption = /recursive/.test(texte)
    ? [...texte.matchAll(APPELS_RECURSIFS_SI_OPTION)]
    : [];
  return [...toujours, ...siOption].map(([, brut]) => argument(brut));
}

/** Raison du refus d'une suppression récursive écrite dans ce code, ou null. */
export function suppressionParLeCode(code) {
  const refusee = ciblesDuCode(code).find((cible) => !suppressionAdmise(cible));
  return refusee === undefined
    ? null
    : `appel de suppression récursive : ${refusDeSuppression(refusee || "?")}`;
}
