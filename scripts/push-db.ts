import { spawnSync } from "node:child_process";
import postgres from "postgres";
import { databaseUrl } from "../src/lib/db/connection";
import { loadDbEnv } from "./db-env";
import { dbErrorHint } from "../src/lib/db/errors";

loadDbEnv();

async function main() {
  const mode = process.argv[2];
  if (mode === "--preview-coordinates" || mode === "--apply-coordinates") {
    const { pushOptionalCoordinates } = await import("./preview-coordinates");
    await pushOptionalCoordinates(mode === "--apply-coordinates");
    return;
  }
  const client = postgres(databaseUrl("DIRECT_URL"), { prepare: false, max: 1, connect_timeout: 10 });
  try {
    await client`select 1`;
  } finally {
    await client.end({ timeout: 1 });
  }
  console.log("DIRECT_URL connected. Running Drizzle Kit schema push…");

  // Keep Drizzle output private: its driver can include connection details in errors.
  const result = spawnSync("drizzle-kit", ["push"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 });
  if (result.error) throw result.error;
  const output = `${result.stdout}\n${result.stderr}`;
  if (result.status === 0 && /\b(?:Changes applied|No changes detected)\b/i.test(output)) {
    console.log(/No changes detected/i.test(output) ? "No changes detected." : "Changes applied.");
    return;
  }
  if (/data loss|destructive|truncate|abort/i.test(output)) {
    console.error("[DRIZZLE_CONFIRMATION] Drizzle did not apply changes; review the schema diff before approving destructive changes.");
  } else {
    const code = /\b(?:code:\s*['"]([\w]+)['"]|(CONNECT_TIMEOUT|ENOTFOUND|ECONNREFUSED|ETIMEDOUT)\b)/.exec(output);
    console.error("Drizzle Kit failed after the connection check: " + dbErrorHint({ code: code?.[1] ?? code?.[2], message: output }, "Drizzle Kit did not confirm the schema push."));
  }
  process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error("Schema push failed: " + dbErrorHint(error, "Check DIRECT_URL and make sure Drizzle Kit is installed."));
  process.exitCode = 1;
});
