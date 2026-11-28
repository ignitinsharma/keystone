import { defineConfig } from "drizzle-kit";
import { loadDbEnv } from "./scripts/db-env";
import { databaseUrl } from "./src/lib/db/connection";

loadDbEnv();

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  schemaFilter: ["public"],
  dbCredentials: { url: databaseUrl("DIRECT_URL") },
});
