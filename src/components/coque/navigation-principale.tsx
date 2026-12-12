"use client";
// Liens du menu latéral (docs/design-system.md, « Layout ») : les écrans de l'application,
// la page courante en pastille ambre. Composant client parce que la page courante se lit
// avec `usePathname` : un layout ne se réaffiche pas quand on change de page (guide
// Next.js, `layout.md`). Les écrans pas encore construits restent visibles mais ne sont pas
// des liens : aucun lien mort.
import {
  BookOpen,
  FileText,
  HardHat,
  Layers,
  LayoutGrid,
  type LucideIcon,
  Package,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/classes";

type Ecran = {
  libelle: string;
  icone: LucideIcon;
  /** Adresse de l'écran ; absente tant que l'écran n'existe pas (entrée inactive). */
  href?: string;
  testId?: string;
};

/** Premier groupe : le travail de tous les jours (vitrine `docs/design/app.html`). */
const ECRANS_DU_QUOTIDIEN: Ecran[] = [
  {
    libelle: "Tableau de bord",
    icone: LayoutGrid,
    href: "/",
    testId: "menu-lien-tableau-de-bord",
  },
  {
    libelle: "Clients",
    icone: Users,
    href: "/clients",
    testId: "menu-lien-clients",
  },
  { libelle: "Chantiers", icone: HardHat },
  { libelle: "Devis", icone: FileText },
];

/** Second groupe, après le séparateur : les référentiels et l'administration. */
const ECRANS_DE_REFERENCE: Ecran[] = [
  { libelle: "Ouvrages types", icone: Layers },
  { libelle: "Catalogue", icone: BookOpen },
  { libelle: "Stock", icone: Package },
  { libelle: "Équipe et réglages", icone: SlidersHorizontal },
];

const CLASSES_ENTREE =
  "flex items-center gap-3 rounded-full px-3.5 py-2.5 font-semibold text-sur-sombre-2 no-underline transition-colors duration-200 ease-sortie motion-reduce:transition-none [&>svg]:size-4.5 [&>svg]:shrink-0";

/** Vrai quand l'adresse affichée appartient à l'écran (`/clients/nouveau` → Clients). */
function estCourant(href: string, chemin: string) {
  if (href === "/") return chemin === "/";
  return chemin === href || chemin.startsWith(`${href}/`);
}

/** Une entrée du menu : lien actif, lien de la page courante, ou entrée inactive. */
function EntreeDuMenu({ ecran, chemin }: { ecran: Ecran; chemin: string }) {
  const Icone = ecran.icone;
  if (!ecran.href) {
    return (
      <span
        aria-disabled="true"
        title="Écran à venir"
        className={cn(CLASSES_ENTREE, "cursor-not-allowed opacity-62")}
      >
        <Icone aria-hidden />
        {ecran.libelle}
      </span>
    );
  }
  const courant = estCourant(ecran.href, chemin);
  return (
    <Link
      href={ecran.href}
      aria-current={courant ? "page" : undefined}
      data-testid={ecran.testId}
      className={cn(
        CLASSES_ENTREE,
        "outline-sidebar-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        courant
          ? "bg-sidebar-primary text-sidebar-primary-foreground"
          : "hover:bg-sidebar-accent hover:text-sidebar-foreground",
      )}
    >
      <Icone aria-hidden />
      {ecran.libelle}
    </Link>
  );
}

/** Un groupe d'entrées ; `separe` le précède d'un trait fin. */
function GroupeDuMenu({
  ecrans,
  chemin,
  separe = false,
}: {
  ecrans: Ecran[];
  chemin: string;
  separe?: boolean;
}) {
  return (
    <ul
      className={cn(
        "flex flex-col gap-0.75",
        separe && "mt-3.5 border-t border-sidebar-border pt-3.5",
      )}
    >
      {ecrans.map((ecran) => (
        <li key={ecran.libelle}>
          <EntreeDuMenu ecran={ecran} chemin={chemin} />
        </li>
      ))}
    </ul>
  );
}

/** Navigation entre les écrans de l'application, dans le menu latéral. */
export function NavigationPrincipale() {
  const chemin = usePathname();
  return (
    <nav aria-label="Écrans">
      <GroupeDuMenu ecrans={ECRANS_DU_QUOTIDIEN} chemin={chemin} />
      <GroupeDuMenu ecrans={ECRANS_DE_REFERENCE} chemin={chemin} separe />
    </nav>
  );
}
