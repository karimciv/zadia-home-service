import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "@/db/schema";

// Accepte la base Neon en production et une base de test en mémoire.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export type NouvelUtilisateur = {
  clerkId: string;
  role: "client" | "prestataire" | "admin";
  prenom: string;
  nom: string;
  telephone?: string | null;
  email?: string | null;
  commune?: string | null;
};

/**
 * Crée (ou met à jour) la fiche de l'utilisateur dans la base, et sa fiche prestataire si besoin.
 * Peut être relancée sans risque : une même personne ne produit jamais de doublon.
 */
export async function enregistrerUtilisateur(db: Db, d: NouvelUtilisateur) {
  const valeurs = {
    clerkId: d.clerkId,
    role: d.role,
    prenom: d.prenom,
    nom: d.nom,
    telephone: d.telephone ?? null,
    email: d.email ?? null,
    commune: d.commune ?? null,
  };

  const [utilisateur] = await db
    .insert(schema.utilisateurs)
    .values(valeurs)
    .onConflictDoUpdate({
      target: schema.utilisateurs.clerkId,
      set: {
        role: valeurs.role,
        prenom: valeurs.prenom,
        nom: valeurs.nom,
        telephone: valeurs.telephone,
        email: valeurs.email,
        commune: valeurs.commune,
      },
    })
    .returning();

  if (d.role === "prestataire") {
    await db.insert(schema.prestataires).values({ utilisateurId: utilisateur.id }).onConflictDoNothing();
  }

  return utilisateur;
}

export async function trouverUtilisateur(db: Db, clerkId: string) {
  const [utilisateur] = await db
    .select()
    .from(schema.utilisateurs)
    .where(eq(schema.utilisateurs.clerkId, clerkId))
    .limit(1);
  return utilisateur ?? null;
}

export async function trouverPrestataire(db: Db, utilisateurId: string) {
  const [prestataire] = await db
    .select()
    .from(schema.prestataires)
    .where(eq(schema.prestataires.utilisateurId, utilisateurId))
    .limit(1);
  return prestataire ?? null;
}
