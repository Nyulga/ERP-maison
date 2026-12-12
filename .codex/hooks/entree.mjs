import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { formater } from "./formater.mjs";
import { controler, fichiersDuPatch } from "./proteger.mjs";

const guides = new Map([
  ["implementer", ["testing-doctrine", "story-sandbox"]],
  ["reviewer", ["review-antihallu", "testing-doctrine", "story-sandbox"]],
  ["stories-reviewer", ["stories-review"]],
]);

function contexte(role) {
  const liste = guides.get(role);
  if (!liste) throw new Error("profil ZTP inconnu");
  return [role, ...liste]
    .map((nom) =>
      readFileSync(
        join(import.meta.dirname, "../skills", nom, "SKILL.md"),
        "utf8",
      ),
    )
    .join("\n\n");
}

function traiter(appel) {
  const evenement = appel.hook_event_name;
  if (evenement === "SubagentStart") {
    return {
      hookSpecificOutput: {
        hookEventName: evenement,
        additionalContext: contexte(appel.agent_type),
      },
    };
  }
  const racine = resolve(import.meta.dirname, "../..");
  if (evenement === "PreToolUse") {
    controler(appel, racine);
    return;
  }
  if (evenement !== "PostToolUse" || appel.tool_name !== "apply_patch") {
    throw new Error("événement inattendu");
  }
  const fichiers = fichiersDuPatch(appel, racine);
  formater(fichiers);
}

try {
  const sortie = traiter(JSON.parse(readFileSync(0, "utf8")));
  if (sortie) process.stdout.write(JSON.stringify(sortie));
} catch (erreur) {
  // Code 2 : refus avant l'outil, retour à corriger après l'outil.
  process.stderr.write("Blocked: " + erreur.message + "\n");
  process.exitCode = 2;
}
