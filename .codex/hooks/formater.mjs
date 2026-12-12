import { execFileSync, spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import { dirname, join } from "node:path";

function verifier(fichier) {
  const racine = execFileSync("git", ["rev-parse", "--show-toplevel"], {
    cwd: dirname(fichier),
    encoding: "utf8",
  }).trim();
  const biome = join(
    import.meta.dirname,
    "../../node_modules/@biomejs/biome/bin/biome",
  );
  const resultat = spawnSync(
    process.execPath,
    [
      biome,
      "check",
      "--write",
      "--no-errors-on-unmatched",
      "--files-ignore-unknown=true",
      "--colors=off",
      fichier,
    ],
    { cwd: racine, encoding: "utf8" },
  );
  if (resultat.status === 0) return "";
  return [
    fichier,
    resultat.error?.message,
    resultat.stdout,
    resultat.stderr,
  ].join("\n");
}

export function formater(fichiers) {
  const erreurs = [];
  for (const fichier of fichiers) {
    if (!statSync(fichier, { throwIfNoEntry: false })?.isFile()) continue;
    const rapport = verifier(fichier);
    if (rapport) erreurs.push(rapport);
  }
  if (erreurs.length) {
    throw new Error(
      "Biome signale une erreur à corriger.\n" +
        erreurs.join("\n").slice(0, 4000),
    );
  }
}
