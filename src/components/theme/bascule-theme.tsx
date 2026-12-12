"use client";
// Bouton de bascule clair / sombre (design system, ADR 024). Son libellé dit ce qu'il va
// faire : « Mode sombre » en thème clair, « Mode clair » en thème sombre. Les deux libellés
// sont rendus et le CSS (`dark:`) montre le bon : le serveur ne connaît pas le thème, et un
// rendu qui en dépendrait différerait de celui du navigateur (erreur d'hydratation). Sur
// téléphone (sous 640 px), le bouton se réduit à son icône pour laisser la place au fil
// d'Ariane ; le libellé reste lu par les lecteurs d'écran (`sr-only`).
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

/** Bascule entre les deux thèmes ; le thème réel vient de next-themes (choix ou réglage système). */
export function BasculeTheme() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      type="button"
      variant="outline"
      className="max-sm:size-10 max-sm:px-0"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon aria-hidden className="dark:hidden" />
      <span className="max-sm:sr-only dark:hidden">Mode sombre</span>
      <Sun aria-hidden className="hidden dark:block" />
      <span className="hidden max-sm:sr-only dark:inline">Mode clair</span>
    </Button>
  );
}
