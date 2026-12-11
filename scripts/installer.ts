// Installation de l'entreprise (s01 AC6, ADR 018) : `pnpm exec tsx scripts/installer.ts`.
// Charge `.env.local`, qui n'écrase jamais une variable déjà posée dans l'environnement
// (l'e2e y pose `DATABASE_URL` et les variables `INSTALLATION_*`), puis relance
// l'installation avec la condition `react-server` : le code serveur commence par
// `import "server-only"`, qui ne se résout sans erreur que sous cette condition, comme
// dans le serveur Next.js.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const FICHIER_LOCAL = ".env.local";
const INSTALLATION = "scripts/installation/installer-entreprise.ts";

if (existsSync(FICHIER_LOCAL)) process.loadEnvFile(FICHIER_LOCAL);

const resultat = spawnSync(
  process.execPath,
  ["--conditions=react-server", "--import", "tsx", INSTALLATION],
  { stdio: "inherit", env: process.env },
);
process.exitCode = resultat.status ?? 1;
