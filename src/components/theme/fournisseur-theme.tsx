"use client";
// Fournisseur du thème clair / sombre de toute l'application (ADR 024) : next-themes pose la
// classe `dark` sur <html>, mémorise le choix et suit le réglage de l'ordinateur par défaut.
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

/**
 * Type du script anti-flash de next-themes : exécutable dans le HTML rendu par le serveur, simple
 * bloc de données quand c'est le navigateur qui crée l'élément. Une page introuvable (404) est
 * rendue par le navigateur sans hydratation (Next.js, `__next_error__`) : React y signalait le
 * `<script>` exécutable qu'il créait (« Encountered a script tag… »), qui n'y aurait servi à
 * rien — le script du serveur a déjà posé le thème. `suppressHydrationWarning`, posé par
 * next-themes sur ce script, couvre l'écart d'attribut entre les deux rendus.
 */
const TYPE_DU_SCRIPT =
  typeof window === "undefined" ? "text/javascript" : "application/json";

/** Enveloppe le contenu de la page : les composants lisent et changent le thème via `useTheme`. */
export function FournisseurTheme({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      scriptProps={{ type: TYPE_DU_SCRIPT }}
    >
      {children}
    </ThemeProvider>
  );
}
