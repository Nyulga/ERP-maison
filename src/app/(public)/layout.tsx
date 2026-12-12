// Layout des écrans publics (groupe de routes `(public)` : aucune URL ne change ; leçon DS-04,
// docs/design-system.md) : ni menu ni barre du haut, le fond de page et l'écran centré —
// aujourd'hui la connexion seule.
export default function LayoutPublic({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-screen place-items-center px-4 py-10 sm:px-6">
      {children}
    </div>
  );
}
