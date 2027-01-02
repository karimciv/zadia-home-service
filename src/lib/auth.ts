import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { utilisateurs } from "@/db/schema";

/** Renvoie la fiche de la personne connectée, et la crée à sa première visite. */
export async function utilisateurConnecte() {
  const { userId, redirectToSignIn } = await auth();
  if (!userId) return redirectToSignIn();

  const chercher = () => db.select().from(utilisateurs).where(eq(utilisateurs.clerkId, userId));
  const [existant] = await chercher();
  if (existant) return existant;

  const clerk = await currentUser();
  // Le téléphone est saisi dans les formulaires (colonne unique).
  await db.insert(utilisateurs).values({
    clerkId: userId,
    prenom: clerk?.firstName ?? "",
    nom: clerk?.lastName ?? "",
    email: clerk?.primaryEmailAddress?.emailAddress ?? null,
  }).onConflictDoNothing({ target: utilisateurs.clerkId });
  const [cree] = await chercher();
  return cree;
}
