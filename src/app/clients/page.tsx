// Liste des clients (s02 AC1, AC4) : réservée à une session valide, relue en base à chaque
// requête ; recherche par nom (`?q=`, sans casse ni accents) et pages de 50 (`?page=`).
// Seuls les clients de l'entreprise de la session y figurent. Sans style jusqu'au design
// system (ADR 017).
import Form from "next/form";
import Link from "next/link";
import { serviceClients } from "@/assemblage/clients-chantiers";
import { exigerSession } from "@/assemblage/session";
import type { Client, PageDeClients } from "@/modules/clients-chantiers";

/** Lien vers une autre page de la même recherche. */
function lienDePage(q: string, page: number) {
  const parametres = new URLSearchParams({ page: String(page) });
  if (q) parametres.set("q", q);
  return `/clients?${parametres}`;
}

function LigneClient({ client }: { client: Client }) {
  return (
    <tr data-testid="ligne-client">
      <td data-testid="client-nom">{client.nom}</td>
      <td data-testid="client-email">{client.email}</td>
      <td data-testid="client-telephone">{client.telephone}</td>
      <td data-testid="client-ville">{client.ville}</td>
      <td>
        <Link
          href={`/clients/${client.id}`}
          aria-label={`Modifier ${client.nom}`}
          data-testid="lien-modifier"
        >
          Modifier
        </Link>
      </td>
    </tr>
  );
}

function TableauClients({ liste }: { liste: PageDeClients }) {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Nom</th>
          <th scope="col">E-mail</th>
          <th scope="col">Téléphone</th>
          <th scope="col">Ville</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        {liste.clients.map((client) => (
          <LigneClient key={client.id} client={client} />
        ))}
      </tbody>
    </table>
  );
}

function Pagination({ q, liste }: { q: string; liste: PageDeClients }) {
  if (liste.page === 1 && !liste.suivante) return null;
  return (
    <nav aria-label="Pages de la liste">
      {liste.page > 1 && (
        <Link
          href={lienDePage(q, liste.page - 1)}
          data-testid="page-precedente"
        >
          Page précédente
        </Link>
      )}{" "}
      <span>Page {liste.page}</span>{" "}
      {liste.suivante && (
        <Link href={lienDePage(q, liste.page + 1)} data-testid="page-suivante">
          Page suivante
        </Link>
      )}
    </nav>
  );
}

export default async function Clients({ searchParams }: PageProps<"/clients">) {
  const contexte = await exigerSession();
  const { q, page } = await searchParams;
  const liste = await serviceClients.listerClients(contexte, { q, page });
  const recherche = typeof q === "string" ? q.trim() : "";
  const vide = recherche
    ? `Aucun client ne correspond à « ${recherche} ».`
    : "Aucun client pour l'instant.";

  return (
    <main>
      <p>
        <Link href="/">Retour à l'accueil</Link>
      </p>
      <h1>Clients</h1>
      <p>
        <Link href="/clients/nouveau" data-testid="lien-nouveau-client">
          Nouveau client
        </Link>
      </p>
      <Form action="/clients" role="search">
        <label htmlFor="q">Rechercher par nom</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={recherche}
          data-testid="champ-recherche"
        />
        <button type="submit" data-testid="bouton-rechercher">
          Rechercher
        </button>
      </Form>
      {liste.clients.length > 0 ? (
        <TableauClients liste={liste} />
      ) : (
        <p data-testid="liste-vide">{vide}</p>
      )}
      <Pagination q={recherche} liste={liste} />
    </main>
  );
}
