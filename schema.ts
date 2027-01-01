// Reflet exact de la migration drizzle/0000 (tables déjà créées sur Neon).
import { sql } from "drizzle-orm";
import {
  boolean, check, doublePrecision, index, integer, numeric, pgEnum, pgTable,
  primaryKey, smallint, text, timestamp, uuid,
} from "drizzle-orm/pg-core";

export const modePaiement = pgEnum("mode_paiement", ["mobile_money", "cash"]);
export const roleUtilisateur = pgEnum("role_utilisateur", ["client", "prestataire", "admin"]);
export const statutAbonnement = pgEnum("statut_abonnement", ["actif", "expire", "annule"]);
export const statutDemande = pgEnum("statut_demande", ["nouvelle", "devis_envoye", "acceptee", "en_intervention", "terminee", "refusee", "annulee"]);
export const statutDevis = pgEnum("statut_devis", ["propose", "accepte", "refuse", "expire"]);
export const statutLitige = pgEnum("statut_litige", ["ouvert", "en_cours", "resolu"]);
export const statutPaiement = pgEnum("statut_paiement", ["en_attente", "paye", "echoue", "rembourse"]);
export const statutPrestataire = pgEnum("statut_prestataire", ["en_attente", "valide", "refuse", "suspendu"]);

const id = () => uuid("id").primaryKey().defaultRandom();
const date = (nom: string) => timestamp(nom, { withTimezone: true });
const creeLe = () => date("created_at").notNull().defaultNow();

export const utilisateurs = pgTable("utilisateurs", {
  id: id(),
  clerkId: text("clerk_id").notNull().unique("utilisateurs_clerkId_unique"),
  role: roleUtilisateur("role").notNull().default("client"),
  nom: text("nom").notNull(),
  prenom: text("prenom").notNull(),
  telephone: text("telephone").unique(),
  email: text("email"),
  commune: text("commune"),
  createdAt: creeLe(),
});

export const categories = pgTable("categories", {
  id: id(),
  nom: text("nom").notNull().unique(),
  slug: text("slug").notNull().unique(),
  commissionPourcent: numeric("commission_pourcent", { precision: 5, scale: 2 }).notNull().default("15.00"),
  ouvertAuLancement: boolean("ouvert_au_lancement").notNull().default(false),
  actif: boolean("actif").notNull().default(true),
}, (t) => [check("categories_commission_check", sql`${t.commissionPourcent} between 0 and 100`)]);

export const services = pgTable("services", {
  id: id(),
  categorieId: uuid("categorie_id").notNull().references(() => categories.id),
  nom: text("nom").notNull(),
  description: text("description"),
  prixReferenceFcfa: integer("prix_reference_fcfa"),
  actif: boolean("actif").notNull().default(true),
  createdAt: creeLe(),
});

export const prestataires = pgTable("prestataires", {
  id: id(),
  utilisateurId: uuid("utilisateur_id").notNull().unique("prestataires_utilisateurId_unique").references(() => utilisateurs.id, { onDelete: "cascade" }),
  statut: statutPrestataire("statut").notNull().default("en_attente"),
  niveau: smallint("niveau").notNull().default(1),
  experienceAnnees: smallint("experience_annees"),
  description: text("description"),
  cniRectoCle: text("cni_recto_cle"),
  cniVersoCle: text("cni_verso_cle"),
  photoCle: text("photo_cle"),
  noteMoyenne: numeric("note_moyenne", { precision: 3, scale: 2 }),
  nombreEvaluations: integer("nombre_evaluations").notNull().default(0),
  valideAt: date("valide_at"),
  createdAt: creeLe(),
}, (t) => [check("prestataires_niveau_check", sql`${t.niveau} between 1 and 6`)]);

export const prestataireCategories = pgTable("prestataire_categories", {
  prestataireId: uuid("prestataire_id").notNull().references(() => prestataires.id, { onDelete: "cascade" }),
  categorieId: uuid("categorie_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.prestataireId, t.categorieId] })]);

export const demandes = pgTable("demandes", {
  id: id(),
  clientId: uuid("client_id").notNull().references(() => utilisateurs.id),
  serviceId: uuid("service_id").notNull().references(() => services.id),
  prestataireId: uuid("prestataire_id").references(() => prestataires.id, { onDelete: "set null" }),
  adresse: text("adresse").notNull(),
  commune: text("commune"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  description: text("description"),
  urgente: boolean("urgente").notNull().default(false),
  dateSouhaitee: date("date_souhaitee"),
  statut: statutDemande("statut").notNull().default("nouvelle"),
  createdAt: creeLe(),
  updatedAt: date("updated_at").notNull().defaultNow(),
}, (t) => [
  index("demandes_client_idx").on(t.clientId),
  index("demandes_prestataire_idx").on(t.prestataireId),
  index("demandes_statut_idx").on(t.statut),
]);

export const devis = pgTable("devis", {
  id: id(),
  demandeId: uuid("demande_id").notNull().references(() => demandes.id, { onDelete: "cascade" }),
  prestataireId: uuid("prestataire_id").notNull().references(() => prestataires.id),
  montantMainOeuvreFcfa: integer("montant_main_oeuvre_fcfa").notNull(),
  montantPiecesFcfa: integer("montant_pieces_fcfa").notNull().default(0),
  totalFcfa: integer("total_fcfa").notNull(),
  detail: text("detail"),
  statut: statutDevis("statut").notNull().default("propose"),
  createdAt: creeLe(),
}, (t) => [
  check("devis_total_check", sql`${t.totalFcfa} = ${t.montantMainOeuvreFcfa} + ${t.montantPiecesFcfa}`),
  index("devis_demande_idx").on(t.demandeId),
]);

export const interventions = pgTable("interventions", {
  id: id(),
  demandeId: uuid("demande_id").notNull().unique("interventions_demandeId_unique").references(() => demandes.id),
  devisId: uuid("devis_id").notNull().references(() => devis.id),
  debutAt: date("debut_at"),
  termineeAt: date("terminee_at"),
  codeValidationHash: text("code_validation_hash"),
  codeEssais: smallint("code_essais").notNull().default(0),
  codeValideAt: date("code_valide_at"),
  createdAt: creeLe(),
});

export const photosIntervention = pgTable("photos_intervention", {
  id: id(),
  interventionId: uuid("intervention_id").notNull().references(() => interventions.id, { onDelete: "cascade" }),
  cleStockage: text("cle_stockage").notNull(),
  createdAt: creeLe(),
});

export const paiements = pgTable("paiements", {
  id: id(),
  interventionId: uuid("intervention_id").notNull().references(() => interventions.id),
  montantFcfa: integer("montant_fcfa").notNull(),
  commissionPourcent: numeric("commission_pourcent", { precision: 5, scale: 2 }).notNull(),
  commissionFcfa: integer("commission_fcfa").notNull(),
  partPrestataireFcfa: integer("part_prestataire_fcfa").notNull(),
  mode: modePaiement("mode").notNull(),
  operateur: text("operateur"),
  statut: statutPaiement("statut").notNull().default("en_attente"),
  referenceExterne: text("reference_externe").unique("paiements_referenceExterne_unique"),
  createdAt: creeLe(),
  payeAt: date("paye_at"),
}, (t) => [
  check("paiements_repartition_check", sql`${t.montantFcfa} = ${t.commissionFcfa} + ${t.partPrestataireFcfa}`),
  index("paiements_intervention_idx").on(t.interventionId),
]);

export const evaluations = pgTable("evaluations", {
  id: id(),
  interventionId: uuid("intervention_id").notNull().unique("evaluations_interventionId_unique").references(() => interventions.id),
  clientId: uuid("client_id").notNull().references(() => utilisateurs.id),
  prestataireId: uuid("prestataire_id").notNull().references(() => prestataires.id),
  note: smallint("note").notNull(),
  commentaire: text("commentaire"),
  createdAt: creeLe(),
}, (t) => [check("evaluations_note_check", sql`${t.note} between 1 and 5`)]);

export const abonnements = pgTable("abonnements", {
  id: id(),
  clientId: uuid("client_id").notNull().references(() => utilisateurs.id),
  formule: text("formule").notNull(),
  montantFcfa: integer("montant_fcfa").notNull(),
  reductionPourcent: numeric("reduction_pourcent", { precision: 5, scale: 2 }).notNull(),
  statut: statutAbonnement("statut").notNull().default("actif"),
  debutAt: date("debut_at").notNull(),
  finAt: date("fin_at").notNull(),
  createdAt: creeLe(),
});

export const litiges = pgTable("litiges", {
  id: id(),
  interventionId: uuid("intervention_id").notNull().references(() => interventions.id),
  ouvertParId: uuid("ouvert_par_id").notNull().references(() => utilisateurs.id),
  motif: text("motif").notNull(),
  statut: statutLitige("statut").notNull().default("ouvert"),
  resolution: text("resolution"),
  createdAt: creeLe(),
  resoluAt: date("resolu_at"),
});
