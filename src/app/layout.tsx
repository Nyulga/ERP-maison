// Gabarit racine de tous les écrans : la page HTML en français, son titre et les
// styles globaux. Aucune donnée ni règle métier ici (règle de zone `ecrans`).
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERP Audiovisuel",
  description: "Gestion des chantiers, du stock et des devis",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
