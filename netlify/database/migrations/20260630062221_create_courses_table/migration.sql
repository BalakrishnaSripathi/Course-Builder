CREATE TABLE "courses" (
	"id" text PRIMARY KEY,
	"title" text NOT NULL,
	"topics" jsonb DEFAULT '[]' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
