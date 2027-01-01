CREATE TABLE "voices" (
	"at" timestamp with time zone PRIMARY KEY NOT NULL,
	"n" integer NOT NULL,
	"slow" integer NOT NULL,
	"silent" integer NOT NULL,
	"broke" integer NOT NULL,
	"ms" integer NOT NULL,
	"open" integer NOT NULL,
	"held" integer,
	"most" integer
);
