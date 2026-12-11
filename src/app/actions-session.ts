"use server";
// Action serveur de la déconnexion : supprime la session en base (elle ne peut plus
// servir, AC5), efface le cookie et revient à l'écran de connexion.
import { redirect } from "next/navigation";
import { serviceEquipe } from "@/assemblage/equipe";
import { retirerCookieSession } from "@/assemblage/session";

export async function seDeconnecter(): Promise<void> {
  const jeton = await retirerCookieSession();
  if (jeton) await serviceEquipe.seDeconnecter(jeton);
  redirect("/connexion");
}
