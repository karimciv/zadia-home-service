CREATE TYPE "public"."mode_paiement" AS ENUM('mobile_money', 'cash');--> statement-breakpoint
CREATE TYPE "public"."role_utilisateur" AS ENUM('client', 'prestataire', 'admin');--> statement-breakpoint
CREATE TYPE "public"."statut_abonnement" AS ENUM('actif', 'expire', 'annule');--> statement-breakpoint
CREATE TYPE "public"."statut_demande" AS ENUM('nouvelle', 'devis_envoye', 'acceptee', 'en_intervention', 'terminee', 'refusee', 'annulee');--> statement-breakpoint
CREATE TYPE "public"."statut_devis" AS ENUM('propose', 'accepte', 'refuse', 'expire');--> statement-breakpoint
CREATE TYPE "public"."statut_litige" AS ENUM('ouvert', 'en_cours', 'resolu');--> statement-breakpoint
CREATE TYPE "public"."statut_paiement" AS ENUM('en_attente', 'paye', 'echoue', 'rembourse');--> statement-breakpoint
CREATE TYPE "public"."statut_prestataire" AS ENUM('en_attente', 'valide', 'refuse', 'suspendu');--> statement-breakpoint
CREATE TABLE "abonnements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"formule" text NOT NULL,
	"montant_fcfa" integer NOT NULL,
	"reduction_pourcent" numeric(5, 2) NOT NULL,
	"statut" "statut_abonnement" DEFAULT 'actif' NOT NULL,
	"debut_at" timestamp with time zone NOT NULL,
	"fin_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nom" text NOT NULL,
	"slug" text NOT NULL,
	"commission_pourcent" numeric(5, 2) DEFAULT '15.00' NOT NULL,
	"ouvert_au_lancement" boolean DEFAULT false NOT NULL,
	"actif" boolean DEFAULT true NOT NULL,
	CONSTRAINT "categories_nom_unique" UNIQUE("nom"),
	CONSTRAINT "categories_slug_unique" UNIQUE("slug"),
	CONSTRAINT "categories_commission_check" CHECK ("categories"."commission_pourcent" between 0 and 100)
);
--> statement-breakpoint
CREATE TABLE "demandes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"prestataire_id" uuid,
	"adresse" text NOT NULL,
	"commune" text,
	"latitude" double precision,
	"longitude" double precision,
	"description" text,
	"urgente" boolean DEFAULT false NOT NULL,
	"date_souhaitee" timestamp with time zone,
	"statut" "statut_demande" DEFAULT 'nouvelle' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "devis" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"demande_id" uuid NOT NULL,
	"prestataire_id" uuid NOT NULL,
	"montant_main_oeuvre_fcfa" integer NOT NULL,
	"montant_pieces_fcfa" integer DEFAULT 0 NOT NULL,
	"total_fcfa" integer NOT NULL,
	"detail" text,
	"statut" "statut_devis" DEFAULT 'propose' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "devis_total_check" CHECK ("devis"."total_fcfa" = "devis"."montant_main_oeuvre_fcfa" + "devis"."montant_pieces_fcfa")
);
--> statement-breakpoint
CREATE TABLE "evaluations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"intervention_id" uuid NOT NULL,
	"client_id" uuid NOT NULL,
	"prestataire_id" uuid NOT NULL,
	"note" smallint NOT NULL,
	"commentaire" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "evaluations_interventionId_unique" UNIQUE("intervention_id"),
	CONSTRAINT "evaluations_note_check" CHECK ("evaluations"."note" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "interventions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"demande_id" uuid NOT NULL,
	"devis_id" uuid NOT NULL,
	"debut_at" timestamp with time zone,
	"terminee_at" timestamp with time zone,
	"code_validation_hash" text,
	"code_essais" smallint DEFAULT 0 NOT NULL,
	"code_valide_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "interventions_demandeId_unique" UNIQUE("demande_id")
);
--> statement-breakpoint
CREATE TABLE "litiges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"intervention_id" uuid NOT NULL,
	"ouvert_par_id" uuid NOT NULL,
	"motif" text NOT NULL,
	"statut" "statut_litige" DEFAULT 'ouvert' NOT NULL,
	"resolution" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolu_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "paiements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"intervention_id" uuid NOT NULL,
	"montant_fcfa" integer NOT NULL,
	"commission_pourcent" numeric(5, 2) NOT NULL,
	"commission_fcfa" integer NOT NULL,
	"part_prestataire_fcfa" integer NOT NULL,
	"mode" "mode_paiement" NOT NULL,
	"operateur" text,
	"statut" "statut_paiement" DEFAULT 'en_attente' NOT NULL,
	"reference_externe" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"paye_at" timestamp with time zone,
	CONSTRAINT "paiements_referenceExterne_unique" UNIQUE("reference_externe"),
	CONSTRAINT "paiements_repartition_check" CHECK ("paiements"."montant_fcfa" = "paiements"."commission_fcfa" + "paiements"."part_prestataire_fcfa")
);
--> statement-breakpoint
CREATE TABLE "photos_intervention" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"intervention_id" uuid NOT NULL,
	"cle_stockage" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prestataire_categories" (
	"prestataire_id" uuid NOT NULL,
	"categorie_id" uuid NOT NULL,
	CONSTRAINT "prestataire_categories_prestataire_id_categorie_id_pk" PRIMARY KEY("prestataire_id","categorie_id")
);
--> statement-breakpoint
CREATE TABLE "prestataires" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"utilisateur_id" uuid NOT NULL,
	"statut" "statut_prestataire" DEFAULT 'en_attente' NOT NULL,
	"niveau" smallint DEFAULT 1 NOT NULL,
	"experience_annees" smallint,
	"description" text,
	"cni_recto_cle" text,
	"cni_verso_cle" text,
	"photo_cle" text,
	"note_moyenne" numeric(3, 2),
	"nombre_evaluations" integer DEFAULT 0 NOT NULL,
	"valide_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "prestataires_utilisateurId_unique" UNIQUE("utilisateur_id"),
	CONSTRAINT "prestataires_niveau_check" CHECK ("prestataires"."niveau" between 1 and 6)
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"categorie_id" uuid NOT NULL,
	"nom" text NOT NULL,
	"description" text,
	"prix_reference_fcfa" integer,
	"actif" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "utilisateurs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_id" text NOT NULL,
	"role" "role_utilisateur" DEFAULT 'client' NOT NULL,
	"nom" text NOT NULL,
	"prenom" text NOT NULL,
	"telephone" text,
	"email" text,
	"commune" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "utilisateurs_clerkId_unique" UNIQUE("clerk_id"),
	CONSTRAINT "utilisateurs_telephone_unique" UNIQUE("telephone")
);
--> statement-breakpoint
ALTER TABLE "abonnements" ADD CONSTRAINT "abonnements_client_id_utilisateurs_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."utilisateurs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "demandes" ADD CONSTRAINT "demandes_client_id_utilisateurs_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."utilisateurs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "demandes" ADD CONSTRAINT "demandes_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "demandes" ADD CONSTRAINT "demandes_prestataire_id_prestataires_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."prestataires"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "devis" ADD CONSTRAINT "devis_demande_id_demandes_id_fk" FOREIGN KEY ("demande_id") REFERENCES "public"."demandes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "devis" ADD CONSTRAINT "devis_prestataire_id_prestataires_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."prestataires"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_intervention_id_interventions_id_fk" FOREIGN KEY ("intervention_id") REFERENCES "public"."interventions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_client_id_utilisateurs_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."utilisateurs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_prestataire_id_prestataires_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."prestataires"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interventions" ADD CONSTRAINT "interventions_demande_id_demandes_id_fk" FOREIGN KEY ("demande_id") REFERENCES "public"."demandes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interventions" ADD CONSTRAINT "interventions_devis_id_devis_id_fk" FOREIGN KEY ("devis_id") REFERENCES "public"."devis"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "litiges" ADD CONSTRAINT "litiges_intervention_id_interventions_id_fk" FOREIGN KEY ("intervention_id") REFERENCES "public"."interventions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "litiges" ADD CONSTRAINT "litiges_ouvert_par_id_utilisateurs_id_fk" FOREIGN KEY ("ouvert_par_id") REFERENCES "public"."utilisateurs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "paiements" ADD CONSTRAINT "paiements_intervention_id_interventions_id_fk" FOREIGN KEY ("intervention_id") REFERENCES "public"."interventions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos_intervention" ADD CONSTRAINT "photos_intervention_intervention_id_interventions_id_fk" FOREIGN KEY ("intervention_id") REFERENCES "public"."interventions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prestataire_categories" ADD CONSTRAINT "prestataire_categories_prestataire_id_prestataires_id_fk" FOREIGN KEY ("prestataire_id") REFERENCES "public"."prestataires"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prestataire_categories" ADD CONSTRAINT "prestataire_categories_categorie_id_categories_id_fk" FOREIGN KEY ("categorie_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prestataires" ADD CONSTRAINT "prestataires_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_categorie_id_categories_id_fk" FOREIGN KEY ("categorie_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "demandes_client_idx" ON "demandes" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "demandes_prestataire_idx" ON "demandes" USING btree ("prestataire_id");--> statement-breakpoint
CREATE INDEX "demandes_statut_idx" ON "demandes" USING btree ("statut");--> statement-breakpoint
CREATE INDEX "devis_demande_idx" ON "devis" USING btree ("demande_id");--> statement-breakpoint
CREATE INDEX "paiements_intervention_idx" ON "paiements" USING btree ("intervention_id");