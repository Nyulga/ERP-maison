"use client";
// Fournisseur du thème clair / sombre de toute l'application (ADR 024) : next-themes pose la
// classe `dark` sur <html>, mémorise le choix et suit le réglage de l'ordinateur par défaut.
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

/** Enveloppe le contenu de la page : les composants lisent et changent le thème via `useTheme`. */
export function FournisseurTheme({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}
