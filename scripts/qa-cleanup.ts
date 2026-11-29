import { qaCleanup } from "./qa-database";
import { dbErrorHint } from "../src/lib/db/errors";

qaCleanup(process.argv[2] ?? "QA ").catch((error: unknown) => {
  console.error(dbErrorHint(error, "Cleanup failed. The transaction was rolled back."));
  process.exitCode = 1;
});
