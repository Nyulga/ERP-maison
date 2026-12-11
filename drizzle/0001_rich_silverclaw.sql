CREATE TABLE "clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid NOT NULL,
	"nom" text NOT NULL,
	"nom_recherche" text NOT NULL,
	"email" text NOT NULL,
	"telephone" text,
	"rue" text,
	"code_postal" text,
	"ville" text,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clients" ADD CONSTRAINT "clients_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "clients_entreprise_idx" ON "clients" USING btree ("entreprise_id");--> statement-breakpoint
CREATE UNIQUE INDEX "clients_entreprise_email_idx" ON "clients" USING btree ("entreprise_id","email");--> statement-breakpoint
CREATE INDEX "clients_entreprise_nom_recherche_idx" ON "clients" USING btree ("entreprise_id","nom_recherche");