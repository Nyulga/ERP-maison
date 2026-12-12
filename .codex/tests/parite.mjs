import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";

const racine = resolve(import.meta.dirname, "../..");
const lire = (nom) => readFileSync(join(racine, nom), "utf8");
const { hooks } = JSON.parse(lire(".codex/hooks.json"));
const dossier = join(racine, ".ztp/evidence/codex-parite");
mkdirSync(dossier, { recursive: true });
const temoin = mkdtempSync(join(dossier, "exemple avec espaces "));

function lancer(appel, evenement = "PreToolUse", cwd = racine) {
  const [regle] = hooks[evenement];
  assert.match(appel.tool_name ?? appel.agent_type, new RegExp(regle.matcher));
  const [action] = regle.hooks;
  const resultat = spawnSync(action.command, {
    cwd,
    shell: true,
    encoding: "utf8",
    input: JSON.stringify({ cwd, hook_event_name: evenement, ...appel }),
  });
  assert.ifError(resultat.error);
  return resultat;
}

function patch(corps) {
  return {
    tool_name: "apply_patch",
    tool_input: { command: "*** Begin Patch\n" + corps + "\n*** End Patch" },
  };
}

function comparer(appel, attendu) {
  const claude = spawnSync(
    process.execPath,
    [".claude/hooks/proteger-fichiers.mjs"],
    {
      cwd: racine,
      input: JSON.stringify({ cwd: racine, ...appel }),
      encoding: "utf8",
    },
  );
  assert.equal(claude.status, attendu, JSON.stringify(appel) + claude.stderr);
  const resultat = lancer(appel);
  assert.equal(
    resultat.status,
    claude.status,
    JSON.stringify(appel) + resultat.stderr,
  );
}

test("les commandes restent des chaînes soumises aux deux analyseurs", () => {
  for (const [command, code] of [
    ["git status --short", 0],
    ["Get-Content .env.example", 0],
    ["Get-Content .env.local", 2],
    ["git reset --hard", 2],
    ["git push origin main", 2],
    ["git commit --no-verify", 2],
    ["Set-Content .husky/pre-commit x", 2],
    ["echo x > biome.json", 2],
    ["Remove-Item -Recurse src", 2],
    ["git -c core.hooksPath=ailleurs commit", 2],
    ["Get-Content .claude/rules/RULES-INDEX.md", 0],
  ])
    comparer({ tool_name: "Bash", tool_input: { command } }, code);
});

test("les protections Codex supplémentaires restent en lecture seule", () => {
  for (const command of [
    "Set-Content .claude/rules/exemple.md x",
    "echo x > .codex/hooks.json",
    "Remove-Item AGENTS.local.md",
    "rm CLAUDE.md",
  ]) {
    const resultat = lancer({ tool_name: "Bash", tool_input: { command } });
    assert.equal(resultat.status, 2, command);
    assert.match(resultat.stderr, /^Blocked:/);
  }
  assert.equal(
    lancer({ tool_name: "view_image", tool_input: { path: ".env.local" } })
      .status,
    2,
  );
});

test("un seul chemin interdit empêche le patch entier, renommages inclus", () => {
  for (const nom of [
    ".env",
    ".claude/rules/a.md",
    ".codex/hooks.json",
    "CLAUDE.md",
    "AGENTS.local.md",
    "AGENTS.md",
    "drizzle/001.sql",
    "src/../package.json",
    ".husky/pre-push",
    "../hors.ts",
  ]) {
    const resultat = lancer(
      patch("*** Update File: a.ts\n*** Move to: " + nom + "\n@@\n-a\n+b"),
    );
    assert.equal(resultat.status, 2, nom);
    assert.match(resultat.stderr, /^Blocked:/);
  }
  assert.equal(
    lancer(patch("*** Add File: a.ts\n+x\n*** Delete File: .env")).status,
    2,
  );
  assert.equal(lancer(patch("*** Add File: .env.example\n+x")).status, 0);
  assert.equal(
    lancer(
      patch("*** Add File: fichier exemple.ts\n+x"),
      "PreToolUse",
      join(racine, "docs"),
    ).status,
    0,
  );
});

test("une entrée illisible ne donne pas de permission", () => {
  for (const outil of ["apply_patch", "Bash"]) {
    assert.equal(lancer({ tool_name: outil, tool_input: {} }).status, 2);
  }
  assert.equal(lancer(patch("sans cible")).status, 2);
});

test("Biome formate les cibles du bon dossier et signale les erreurs restantes", () => {
  execFileSync("git", ["init", "--quiet", temoin]);
  writeFileSync(join(temoin, "biome.json"), lire("biome.json"));
  writeFileSync(join(temoin, ".gitignore"), lire(".gitignore"));
  const chemin = join(temoin, "fichier test.ts");
  const erreur = join(temoin, "erreur.ts");
  writeFileSync(chemin, "export const valeur=1");
  writeFileSync(erreur, "export const autre=2");
  const appel = patch(
    "*** Add File: " + chemin + "\n+x\n*** Add File: " + erreur + "\n+y",
  );
  const resultat = lancer(appel, "PostToolUse");
  assert.equal(resultat.status, 0, resultat.stderr);
  assert.equal(readFileSync(chemin, "utf8").trim(), "export const valeur = 1;");
  assert.equal(readFileSync(erreur, "utf8").trim(), "export const autre = 2;");
  writeFileSync(erreur, "export const invalide = ;");
  const echec = lancer(appel, "PostToolUse");
  assert.equal(echec.status, 2);
  assert.match(echec.stderr, /Biome signale/);
  const garde = join(temoin, "package.json");
  writeFileSync(garde, "{}");
  assert.equal(
    lancer(patch("*** Add File: " + garde + "\n+x"), "PostToolUse").status,
    2,
  );
  assert.equal(readFileSync(garde, "utf8"), "{}");
});

test("chaque profil reçoit le contrat et tous les guides déclarés par Claude", () => {
  for (const role of ["implementer", "reviewer", "stories-reviewer"]) {
    const profil = lire(".codex/agents/" + role + ".toml");
    assert.ok(profil.includes('name = "' + role + '"'));
    const resultat = lancer({ agent_type: role }, "SubagentStart");
    assert.equal(resultat.status, 0, resultat.stderr);
    const sortie = JSON.parse(resultat.stdout).hookSpecificOutput;
    assert.equal(sortie.hookEventName, "SubagentStart");
    const entete = lire(".claude/agents/" + role + ".md").split(/^---$/m)[1];
    const guides = [...entete.matchAll(/^ {2}- ([a-z-]+)$/gm)].map((m) => m[1]);
    assert.ok(guides.length > 0);
    for (const nom of [role, ...guides]) {
      assert.ok(
        sortie.additionalContext.includes(
          lire(".codex/skills/" + nom + "/SKILL.md"),
        ),
        nom,
      );
    }
  }
});
