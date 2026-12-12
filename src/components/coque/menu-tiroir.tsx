"use client";
// Menu de l'application sur téléphone et petit écran (docs/design-system.md, « Layout ») :
// sous 1024 px de large, le menu fixe disparaît et un bouton « Menu », dans la barre du haut,
// l'ouvre en tiroir depuis la gauche. Le tiroir se ferme seul quand on change de page : il
// n'est ouvert que pour l'adresse où on l'a ouvert, sans effet à synchroniser.
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CLASSES_DU_MENU } from "./classes-du-menu";

/** Bouton « Menu » et tiroir qui porte le contenu du menu reçu. */
export function MenuTiroir({ children }: { children: ReactNode }) {
  const chemin = usePathname();
  const [ouvertSur, setOuvertSur] = useState<string | null>(null);
  return (
    <Sheet
      open={ouvertSur === chemin}
      onOpenChange={(ouvert) => setOuvertSur(ouvert ? chemin : null)}
    >
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          aria-label="Ouvrir le menu"
          data-testid="menu-ouvrir"
        >
          <Menu aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className={`w-72 overflow-y-auto border-sidebar-border ${CLASSES_DU_MENU}`}
      >
        <SheetTitle className="sr-only">Menu de l'application</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
}
