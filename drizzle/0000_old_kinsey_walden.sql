CREATE TYPE "public"."role_membre" AS ENUM('chef_entreprise', 'charge_affaire', 'secretaire');--> statement-breakpoint
CREATE TABLE "entreprises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nom" text NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membres" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid NOT NULL,
	"email" text NOT NULL,
	"nom" text NOT NULL,
	"role" "role_membre" NOT NULL,
	"empreinte_mot_de_passe" text NOT NULL,
	"actif" boolean DEFAULT true NOT NULL,
	CONSTRAINT "membres_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "reglages" (
	"entreprise_id" uuid PRIMARY KEY NOT NULL,
	"taux_horaire_centimes" integer NOT NULL,
	"taux_tva_points_base" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"empreinte" text PRIMARY KEY NOT NULL,
	"membre_id" uuid NOT NULL,
	"entreprise_id" uuid NOT NULL,
	"expire_le" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tentatives_connexion" (
	"email" text PRIMARY KEY NOT NULL,
	"echecs" integer NOT NULL,
	"verrouille_jusqua" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "membres" ADD CONSTRAINT "membres_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reglages" ADD CONSTRAINT "reglages_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_membre_id_membres_id_fk" FOREIGN KEY ("membre_id") REFERENCES "public"."membres"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "membres_entreprise_idx" ON "membres" USING btree ("entreprise_id");--> statement-breakpoint
CREATE INDEX "sessions_membre_idx" ON "sessions" USING btree ("membre_id");--> statement-breakpoint
CREATE INDEX "sessions_entreprise_idx" ON "sessions" USING btree ("entreprise_id");