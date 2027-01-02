// Toutes les règles métier et tous les accès à la base.
// Chaque fonction reçoit l'identifiant de la personne connectée et vérifie ses droits.
import { createHmac, randomInt } from "node:crypto";
import { and, desc, eq, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories, demandes, devis, evaluations, interventions, prestataireCategories,
  prestataires, services, utilisateurs,
} from "@/db/schema";

export class ErreurMetier extends Error {}
const refuser = (message: string): never => { throw new ErreurMetier(message); };

export const MAX_ESSAIS_CODE = 5;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const estUuid = (v: string) => UUID.test(v);
const exigerUuid = (v: string) => (estUuid(v) ? v : refuser("Élément introuvable."));

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

function hacherCode(interventionId: string, code: string) {
  const secret = process.env.CODE_SECRET;
  if (!secret) throw new Error("La variable CODE_SECRET est manquante.");
  return createHmac("sha256", secret).update(`${interventionId}:${code}`).digest("hex");
}

/** Verrouille la demande pendant la transaction (évite deux acceptations simultanées). */
async function verrouiller(tx: Tx, demandeId: string) {
  const [d] = await tx.select().from(demandes).where(eq(demandes.id, exigerUuid(demandeId))).for("update");
  return d ?? refuser("Demande introuvable.");
}
const majStatut = (tx: Tx, id: string, statut: typeof demandes.$inferSelect.statut, prestataireId?: string) =>
  tx.update(demandes).set({ statut, prestataireId, updatedAt: new Date() }).where(eq(demandes.id, id));

// ---------- Catalogue et profils ----------

export const listerServices = () =>
  db.select({ id: services.id, nom: services.nom, categorie: categories.nom })
    .from(services).innerJoin(categories, eq(services.categorieId, categories.id))
    .where(and(eq(services.actif, true), eq(categories.actif, true), eq(categories.ouvertAuLancement, true)))
    .orderBy(categories.nom, services.nom);

export const listerCategoriesOuvertes = () =>
  db.select().from(categories)
    .where(and(eq(categories.actif, true), eq(categories.ouvertAuLancement, true)))
    .orderBy(categories.nom);

export async function prestataireDe(utilisateurId: string) {
  const [p] = await db.select().from(prestataires).where(eq(prestataires.utilisateurId, utilisateurId));
  return p ?? null;
}

async function prestataireValide(utilisateurId: string) {
  const p = await prestataireDe(utilisateurId);
  return p?.statut === "valide" ? p : refuser("Votre compte prestataire n'est pas validé.");
}

async function enregistrerContact(tx: Tx, utilisateurId: string, telephone: string, commune: string) {
  const [autre] = await tx.select({ id: utilisateurs.id }).from(utilisateurs)
    .where(and(eq(utilisateurs.telephone, telephone), ne(utilisateurs.id, utilisateurId)));
  if (autre) refuser("Ce numéro de téléphone est déjà utilisé par un autre compte.");
  await tx.update(utilisateurs).set({ telephone, commune }).where(eq(utilisateurs.id, utilisateurId));
}

// ---------- Espace client ----------

export function creerDemande(clientId: string, s: {
  serviceId: string; telephone: string; commune: string; adresse: string;
  description: string; urgente: boolean; dateSouhaitee: Date | null;
}) {
  return db.transaction(async (tx) => {
    const [service] = await tx.select().from(services)
      .where(and(eq(services.id, exigerUuid(s.serviceId)), eq(services.actif, true)));
    if (!service) refuser("Ce service n'est pas disponible.");
    await enregistrerContact(tx, clientId, s.telephone, s.commune);
    const [d] = await tx.insert(demandes).values({
      clientId, serviceId: s.serviceId, commune: s.commune, adresse: s.adresse,
      description: s.description, urgente: s.urgente, dateSouhaitee: s.dateSouhaitee,
    }).returning({ id: demandes.id });
    return d.id;
  });
}

export const demandesDuClient = (clientId: string) =>
  db.select({ d: demandes, service: services.nom })
    .from(demandes).innerJoin(services, eq(demandes.serviceId, services.id))
    .where(eq(demandes.clientId, clientId)).orderBy(desc(demandes.createdAt));

export async function detailClient(clientId: string, demandeId: string) {
  if (!estUuid(demandeId)) return null;
  const [ligne] = await db.select({ d: demandes, service: services.nom })
    .from(demandes).innerJoin(services, eq(demandes.serviceId, services.id))
    .where(and(eq(demandes.id, demandeId), eq(demandes.clientId, clientId)));
  if (!ligne) return null;
  const offres = await db.select({
    devis, prenom: utilisateurs.prenom, telephone: utilisateurs.telephone,
    note: prestataires.noteMoyenne, avis: prestataires.nombreEvaluations, niveau: prestataires.niveau,
  }).from(devis)
    .innerJoin(prestataires, eq(devis.prestataireId, prestataires.id))
    .innerJoin(utilisateurs, eq(prestataires.utilisateurId, utilisateurs.id))
    .where(eq(devis.demandeId, demandeId)).orderBy(devis.totalFcfa);
  const [intervention] = await db.select().from(interventions).where(eq(interventions.demandeId, demandeId));
  const [evaluation] = intervention
    ? await db.select().from(evaluations).where(eq(evaluations.interventionId, intervention.id))
    : [];
  return { ...ligne, offres, intervention, evaluation };
}

export function repondreDevis(clientId: string, devisId: string, accepter: boolean) {
  return db.transaction(async (tx) => {
    const [offre] = await tx.select().from(devis).where(eq(devis.id, exigerUuid(devisId)));
    if (!offre) refuser("Devis introuvable.");
    const d = await verrouiller(tx, offre.demandeId);
    if (d.clientId !== clientId) refuser("Devis introuvable.");
    if (d.statut !== "devis_envoye") refuser("Cette demande n'attend plus de réponse.");
    // Relecture après le verrou : le devis a pu changer entre-temps.
    const [actuel] = await tx.select().from(devis).where(eq(devis.id, devisId));
    if (actuel.statut !== "propose") refuser("Ce devis n'est plus disponible.");

    if (accepter) {
      await tx.update(devis).set({ statut: "refuse" })
        .where(and(eq(devis.demandeId, d.id), eq(devis.statut, "propose")));
      await tx.update(devis).set({ statut: "accepte" }).where(eq(devis.id, devisId));
      await tx.insert(interventions).values({ demandeId: d.id, devisId });
      await majStatut(tx, d.id, "acceptee", actuel.prestataireId);
    } else {
      await tx.update(devis).set({ statut: "refuse" }).where(eq(devis.id, devisId));
      const reste = await tx.select({ id: devis.id }).from(devis)
        .where(and(eq(devis.demandeId, d.id), eq(devis.statut, "propose")));
      if (!reste.length) await majStatut(tx, d.id, "nouvelle");
    }
  });
}

export function annulerDemande(clientId: string, demandeId: string) {
  return db.transaction(async (tx) => {
    const d = await verrouiller(tx, demandeId);
    if (d.clientId !== clientId) refuser("Demande introuvable.");
    if (!["nouvelle", "devis_envoye", "acceptee"].includes(d.statut)) refuser("Cette demande ne peut plus être annulée.");
    await tx.update(devis).set({ statut: "expire" })
      .where(and(eq(devis.demandeId, d.id), eq(devis.statut, "propose")));
    await majStatut(tx, d.id, "annulee");
  });
}

/** Crée un nouveau code. Il n'est renvoyé qu'ici : la base ne garde que son empreinte. */
export function genererCode(clientId: string, demandeId: string) {
  return db.transaction(async (tx) => {
    const d = await verrouiller(tx, demandeId);
    if (d.clientId !== clientId) refuser("Demande introuvable.");
    if (d.statut !== "acceptee" && d.statut !== "en_intervention") refuser("Aucun code à générer pour cette demande.");
    const [i] = await tx.select().from(interventions).where(eq(interventions.demandeId, d.id));
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await tx.update(interventions)
      .set({ codeValidationHash: hacherCode(i.id, code), codeEssais: 0 })
      .where(eq(interventions.id, i.id));
    return code;
  });
}

export function noter(clientId: string, demandeId: string, note: number, commentaire: string) {
  if (!Number.isInteger(note) || note < 1 || note > 5) refuser("La note doit être comprise entre 1 et 5.");
  return db.transaction(async (tx) => {
    const d = await verrouiller(tx, demandeId);
    if (d.clientId !== clientId) refuser("Demande introuvable.");
    if (d.statut !== "terminee" || !d.prestataireId) refuser("Vous pourrez noter une fois le travail terminé.");
    const prestataireId = d.prestataireId!;
    const [i] = await tx.select().from(interventions).where(eq(interventions.demandeId, d.id));
    const [deja] = await tx.select().from(evaluations).where(eq(evaluations.interventionId, i.id));
    if (deja) refuser("Vous avez déjà noté cette intervention.");
    // Verrou sur le prestataire : la moyenne reste juste si deux notes arrivent ensemble.
    await tx.select().from(prestataires).where(eq(prestataires.id, prestataireId)).for("update");
    await tx.insert(evaluations).values({ interventionId: i.id, clientId, prestataireId, note, commentaire });
    await tx.update(prestataires).set({
      noteMoyenne: sql`(select round(avg(note), 2) from evaluations where prestataire_id = ${prestataireId})`,
      nombreEvaluations: sql`(select count(*) from evaluations where prestataire_id = ${prestataireId})`,
    }).where(eq(prestataires.id, prestataireId));
  });
}

// ---------- Espace prestataire ----------

export function postuler(utilisateurId: string, s: {
  telephone: string; commune: string; experience: number; description: string; categorieIds: string[];
}) {
  return db.transaction(async (tx) => {
    const ids = s.categorieIds.map(exigerUuid);
    if (!ids.length) refuser("Choisissez au moins un métier.");
    const ouvertes = await tx.select({ id: categories.id }).from(categories)
      .where(and(inArray(categories.id, ids), eq(categories.ouvertAuLancement, true), eq(categories.actif, true)));
    if (ouvertes.length !== ids.length) refuser("Métier non disponible.");
    await enregistrerContact(tx, utilisateurId, s.telephone, s.commune);
    const [p] = await tx.insert(prestataires)
      .values({ utilisateurId, experienceAnnees: s.experience, description: s.description })
      .onConflictDoNothing().returning({ id: prestataires.id });
    if (!p) refuser("Vous avez déjà envoyé une candidature.");
    await tx.insert(prestataireCategories).values(ids.map((categorieId) => ({ prestataireId: p.id, categorieId })));
  });
}

/** Demandes ouvertes dans les métiers du prestataire. Ni adresse exacte ni téléphone à ce stade. */
export async function demandesOuvertes(utilisateurId: string) {
  const p = await prestataireValide(utilisateurId);
  return db.select({
    id: demandes.id, service: services.nom, commune: demandes.commune, description: demandes.description,
    urgente: demandes.urgente, dateSouhaitee: demandes.dateSouhaitee,
    monDevis: sql<number | null>`(select total_fcfa from devis where devis.demande_id = ${demandes.id} and devis.prestataire_id = ${p.id} and devis.statut = 'propose' limit 1)`,
  }).from(demandes)
    .innerJoin(services, eq(demandes.serviceId, services.id))
    .innerJoin(prestataireCategories, and(
      eq(prestataireCategories.categorieId, services.categorieId),
      eq(prestataireCategories.prestataireId, p.id)))
    .where(and(
      inArray(demandes.statut, ["nouvelle", "devis_envoye"]),
      ne(demandes.clientId, utilisateurId),
      or(isNull(demandes.prestataireId), eq(demandes.prestataireId, p.id))))
    .orderBy(desc(demandes.urgente), desc(demandes.createdAt));
}

export async function envoyerDevis(utilisateurId: string, demandeId: string, mainOeuvre: number, pieces: number, detail: string) {
  const p = await prestataireValide(utilisateurId);
  const valide = (n: number) => Number.isInteger(n) && n >= 0 && n <= 100_000_000;
  if (!valide(mainOeuvre) || !valide(pieces) || mainOeuvre + pieces === 0) refuser("Montant invalide.");
  await db.transaction(async (tx) => {
    const d = await verrouiller(tx, demandeId);
    if (d.clientId === utilisateurId) refuser("Vous ne pouvez pas répondre à votre propre demande.");
    if (d.statut !== "nouvelle" && d.statut !== "devis_envoye") refuser("Cette demande n'est plus ouverte.");
    if (d.prestataireId && d.prestataireId !== p.id) refuser("Cette demande est réservée à un autre prestataire.");
    const [metier] = await tx.select().from(services)
      .innerJoin(prestataireCategories, eq(prestataireCategories.categorieId, services.categorieId))
      .where(and(eq(services.id, d.serviceId), eq(prestataireCategories.prestataireId, p.id)));
    if (!metier) refuser("Cette demande ne correspond pas à vos métiers.");
    const [deja] = await tx.select().from(devis).where(and(
      eq(devis.demandeId, d.id), eq(devis.prestataireId, p.id), eq(devis.statut, "propose")));
    if (deja) refuser("Vous avez déjà envoyé un devis pour cette demande.");
    await tx.insert(devis).values({
      demandeId: d.id, prestataireId: p.id, montantMainOeuvreFcfa: mainOeuvre,
      montantPiecesFcfa: pieces, totalFcfa: mainOeuvre + pieces, detail,
    });
    await majStatut(tx, d.id, "devis_envoye");
  });
}

const colonnesMission = {
  id: demandes.id, statut: demandes.statut, service: services.nom, commune: demandes.commune,
  adresse: demandes.adresse, description: demandes.description, dateSouhaitee: demandes.dateSouhaitee,
  client: utilisateurs.prenom, telephone: utilisateurs.telephone,
  total: devis.totalFcfa, commissionPourcent: categories.commissionPourcent,
};
const requeteMissions = () => db.select(colonnesMission).from(demandes)
  .innerJoin(services, eq(demandes.serviceId, services.id))
  .innerJoin(categories, eq(services.categorieId, categories.id))
  .innerJoin(utilisateurs, eq(demandes.clientId, utilisateurs.id))
  .innerJoin(interventions, eq(interventions.demandeId, demandes.id))
  .innerJoin(devis, eq(interventions.devisId, devis.id));

export async function mesMissions(utilisateurId: string) {
  const p = await prestataireValide(utilisateurId);
  return requeteMissions()
    .where(and(eq(demandes.prestataireId, p.id), ne(demandes.statut, "annulee")))
    .orderBy(desc(demandes.createdAt));
}

export async function detailMission(utilisateurId: string, demandeId: string) {
  const p = await prestataireValide(utilisateurId);
  if (!estUuid(demandeId)) return null;
  const [m] = await requeteMissions().where(and(
    eq(demandes.id, demandeId), eq(demandes.prestataireId, p.id), ne(demandes.statut, "annulee")));
  return m ?? null;
}

export async function demarrer(utilisateurId: string, demandeId: string) {
  const p = await prestataireValide(utilisateurId);
  await db.transaction(async (tx) => {
    const d = await verrouiller(tx, demandeId);
    if (d.prestataireId !== p.id) refuser("Mission introuvable.");
    if (d.statut !== "acceptee") refuser("Cette mission ne peut pas être démarrée.");
    await tx.update(interventions).set({ debutAt: new Date() }).where(eq(interventions.demandeId, d.id));
    await majStatut(tx, d.id, "en_intervention");
  });
}

/** Termine la mission avec le code donné par le client. Les essais ratés sont comptés. */
export async function validerCode(utilisateurId: string, demandeId: string, code: string) {
  const p = await prestataireValide(utilisateurId);
  // L'erreur est renvoyée (et non levée) dans la transaction pour que le compteur soit enregistré.
  const erreur = await db.transaction(async (tx) => {
    const d = await verrouiller(tx, demandeId);
    if (d.prestataireId !== p.id) return "Mission introuvable.";
    if (d.statut !== "en_intervention") return "La mission doit d'abord être démarrée.";
    const [i] = await tx.select().from(interventions).where(eq(interventions.demandeId, d.id));
    if (!i.codeValidationHash) return "Le client n'a pas encore généré son code.";
    if (i.codeEssais >= MAX_ESSAIS_CODE) return "Trop d'essais. Demandez au client de générer un nouveau code.";
    if (hacherCode(i.id, code) !== i.codeValidationHash) {
      await tx.update(interventions).set({ codeEssais: i.codeEssais + 1 }).where(eq(interventions.id, i.id));
      return "Code incorrect.";
    }
    const maintenant = new Date();
    await tx.update(interventions)
      .set({ codeValideAt: maintenant, termineeAt: maintenant }).where(eq(interventions.id, i.id));
    await majStatut(tx, d.id, "terminee");
    return null;
  });
  if (erreur) refuser(erreur);
}

// ---------- Administration ----------

export const candidatures = () =>
  db.select({
    id: prestataires.id, statut: prestataires.statut, prenom: utilisateurs.prenom, nom: utilisateurs.nom,
    telephone: utilisateurs.telephone, commune: utilisateurs.commune,
    experience: prestataires.experienceAnnees, description: prestataires.description,
    metiers: sql<string>`(select string_agg(c.nom, ', ') from prestataire_categories pc join categories c on c.id = pc.categorie_id where pc.prestataire_id = ${prestataires.id})`,
  }).from(prestataires)
    .innerJoin(utilisateurs, eq(prestataires.utilisateurId, utilisateurs.id))
    .orderBy(prestataires.statut, desc(prestataires.createdAt));

export async function deciderCandidature(adminId: string, prestataireId: string, statut: "valide" | "refuse" | "suspendu") {
  const [admin] = await db.select().from(utilisateurs)
    .where(and(eq(utilisateurs.id, adminId), eq(utilisateurs.role, "admin")));
  if (!admin) refuser("Accès réservé à l'administrateur.");
  await db.update(prestataires)
    .set({ statut, valideAt: statut === "valide" ? new Date() : null })
    .where(eq(prestataires.id, exigerUuid(prestataireId)));
}
