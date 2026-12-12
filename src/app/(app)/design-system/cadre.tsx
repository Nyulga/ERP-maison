// Cadres de la page jetable `/design-system` (leçon DS-03) : une section par composant ou
// bloc, et un cadre titré par état montré. À supprimer avec la page, après validation.
import type { ReactNode } from "react";
import { cn } from "@/lib/classes";

/** Pastille grise d'information (story, composant shadcn/ui de départ). */
export function Puce({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-surface-3 px-2.75 py-1 text-[13px] font-semibold text-texte-2">
      {children}
    </span>
  );
}

/** Une section de la page : titre, pastilles, phrase d'introduction, puis les états. */
export function Section({
  id,
  titre,
  puces,
  intro,
  children,
}: {
  id: string;
  titre: string;
  puces: string[];
  intro: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`titre-${id}`}
      className="flex scroll-mt-4 flex-col gap-4"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2
          id={`titre-${id}`}
          className="text-[22px] font-extrabold tracking-[-0.02em]"
        >
          {titre}
        </h2>
        {puces.map((puce) => (
          <Puce key={puce}>{puce}</Puce>
        ))}
      </div>
      <p className="-mt-1.5 max-w-[84ch] text-texte-2">{intro}</p>
      {children}
    </section>
  );
}

/** Grille d'états, sur `colonnes` colonnes (une seule sous 1100 px). */
export function Grille({
  colonnes,
  children,
}: {
  colonnes: 1 | 2 | 3;
  children: ReactNode;
}) {
  const classes = {
    1: "grid-cols-1",
    2: "min-[1100px]:grid-cols-2",
    3: "min-[1100px]:grid-cols-3",
  };
  return (
    <div className={cn("grid items-start gap-x-4 gap-y-5", classes[colonnes])}>
      {children}
    </div>
  );
}

/** Un état montré : son nom, une précision éventuelle, puis le bloc. */
export function Etat({
  titre,
  precision,
  children,
}: {
  titre: string;
  precision?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <h3 className="flex items-baseline gap-2 text-sm font-bold">
        {titre}
        {precision ? (
          <span className="text-[13px] font-medium text-texte-2">
            {precision}
          </span>
        ) : null}
      </h3>
      {children}
    </div>
  );
}
