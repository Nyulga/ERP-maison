// Dossiers qu'une suppression récursive peut viser (ADR 014) : ce qui se régénère
// (`node_modules`, `.next`, `coverage`, `test-results`, `playwright-report`), à toute
// profondeur, les preuves jetables `.ztp/evidence/<id>` et un worktree `.worktrees/<id>`.
// Tout le reste du dépôt ne se supprime pas en masse : `git rm -r` garde l'historique.
import { segmentsDe } from "./chemins.mjs";

const REGENERES = new Set([
  "node_modules",
  ".next",
  "coverage",
  "test-results",
  "playwright-report",
]);
// Un identifiant de worktree, jamais un motif (`.worktrees/*`) ni le dossier entier.
const IDENTIFIANT = /^[a-z0-9][a-z0-9-]*$/;

const dansUnWorktree = (segments, i) =>
  segments[i] === ".worktrees" && IDENTIFIANT.test(segments[i + 1] ?? "");

const dansLesPreuves = (segments, i) =>
  segments[i] === ".ztp" &&
  segments[i + 1] === "evidence" &&
  IDENTIFIANT.test(segments[i + 2] ?? "");

/** Vrai si la suppression récursive de ce chemin est admise. */
export function suppressionAdmise(cible) {
  const segments = segmentsDe(cible);
  if (segments.length === 0 || segments.includes("..")) return false;
  return segments.some(
    (segment, i) =>
      REGENERES.has(segment) ||
      dansUnWorktree(segments, i) ||
      dansLesPreuves(segments, i),
  );
}

/** Message de refus commun à toutes les voies de suppression récursive. */
export const refusDeSuppression = (cible) =>
  `suppression récursive de ${cible} interdite (admis : node_modules, .next, coverage, ` +
  "test-results, playwright-report, .ztp/evidence/<id>, .worktrees/<id> ; pour un " +
  "dossier suivi : git rm -r)";
