// Section « Autres composants de base » de la page jetable `/design-system` (leçon DS-03) :
// champ, filtres en pastille, jauge, avatars, pagination, fil d'Ariane et squelettes, chacun
// habillé d'après docs/design/blocs.html et docs/design/app.html.
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Etat, Grille, Section } from "./cadre";

const AVATARS = [
  { couleur: "sarcelle", initiales: "CM" },
  { couleur: "violet", initiales: "AL" },
  { couleur: "rose", initiales: "CV" },
  { couleur: "bleu", initiales: "CJ" },
  { couleur: "orange", initiales: "HR" },
  { couleur: "ardoise", initiales: "MV" },
] as const;

const FILTRES = ["Tous", "Brouillons", "Envoyés", "Acceptés"];

/** Champs au repos, refusé et en lecture seule. */
function Champs() {
  return (
    <Card className="flex flex-col gap-3.5 p-5">
      <div>
        <Label htmlFor="demo-champ">Ville</Label>
        <Input id="demo-champ" placeholder="Lyon" />
      </div>
      <div>
        <Label htmlFor="demo-champ-refuse">E-mail</Label>
        <Input
          id="demo-champ-refuse"
          defaultValue="contact@morel"
          aria-invalid
        />
      </div>
      <div>
        <Label htmlFor="demo-champ-lecture">Code postal</Label>
        <Input id="demo-champ-lecture" defaultValue="69002" readOnly />
      </div>
    </Card>
  );
}

/** Filtres, jauge, avatars, pagination, fil d'Ariane et squelettes. */
function Divers() {
  return (
    <Card className="flex flex-col gap-5 p-5">
      <ToggleGroup
        type="single"
        defaultValue="Tous"
        aria-label="Filtrer les devis"
      >
        {FILTRES.map((filtre) => (
          <ToggleGroupItem key={filtre} value={filtre}>
            {filtre}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Progress value={62} aria-label="Exemple de jauge à 62 %" />
      <div className="flex gap-2.5">
        {AVATARS.map((avatar) => (
          <Avatar key={avatar.couleur} couleur={avatar.couleur}>
            <AvatarFallback>{avatar.initiales}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <Pagination aria-label="Exemple de pagination">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious inactif />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#base" isActive>
              1
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#base">2</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#base" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#base">Clients</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Cabinet Morel & Associés</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton />
        <Skeleton className="w-4/5" />
      </div>
    </Card>
  );
}

/** Les composants de base qui n'ont pas de section à eux. */
export function SectionBase() {
  return (
    <Section
      id="base"
      titre="Autres composants de base"
      puces={[
        "Input, Label, ToggleGroup, Progress, Avatar, Pagination, Breadcrumb, Skeleton",
      ]}
      intro="Le champ en pastille passe au rouge quand il est refusé et s'estompe en lecture seule. Les squelettes sont immobiles."
    >
      <Grille colonnes={2}>
        <Etat titre="Champs" precision="repos, refusé, lecture seule">
          <Champs />
        </Etat>
        <Etat titre="Filtres, jauge, avatars, navigation, squelettes">
          <Divers />
        </Etat>
      </Grille>
    </Section>
  );
}
