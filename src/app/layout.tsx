// Gabarit racine de tous les écrans : la page HTML en français, son titre, la police du
// design system et les styles globaux. Aucune donnée ni règle métier ici (règle de zone
// `ecrans`).
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { FournisseurTheme } from "@/components/theme/fournisseur-theme";
import "./jetons.css";
import "./globals.css";

/** Police du design system (docs/design-system.md), auto-hébergée par next/font :
 * le navigateur ne contacte jamais Google. Exposée en variable CSS, lue par `--police`. */
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "ERP Audiovisuel",
  description: "Gestion des chantiers, du stock et des devis",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning : next-themes pose la classe du thème sur <html> avant
    // l'hydratation ; React ne doit pas le signaler comme une différence.
    <html lang="fr" className={plusJakarta.variable} suppressHydrationWarning>
      <body>
        <FournisseurTheme>{children}</FournisseurTheme>
      </body>
    </html>
  );
}
