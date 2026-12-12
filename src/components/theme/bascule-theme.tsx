"use client";
// Bouton de bascule clair / sombre (design system, ADR 024). Son libellé dit ce qu'il va
// faire : « Mode sombre » en thème clair, « Mode clair » en thème sombre.
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

/** Bascule entre les deux thèmes ; le thème réel vient de next-themes (choix ou réglage système). */
export function BasculeTheme() {
  const { resolvedTheme, setTheme } = useTheme();
  const sombre = resolvedTheme === "dark";
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => setTheme(sombre ? "light" : "dark")}
    >
      {sombre ? <Sun aria-hidden /> : <Moon aria-hidden />}
      <span suppressHydrationWarning>
        {sombre ? "Mode clair" : "Mode sombre"}
      </span>
    </Button>
  );
}
