import { DatabaseConfigError } from "../src/lib/db/connection";

const hints: Record<string, string> = {
  "28P01": "Password authentication failed. Check the database password and its URL encoding.",
  "28000": "Database authentication failed. Check the pooler username and project ref.",
  "3D000": "Database does not exist. Check the database name in the URI.",
  "42P01": "A required table is missing. Run pnpm db:push first.",
  "42501": "Insufficient database permissions. Check the connection role.",
  ENOTFOUND: "Database host could not be resolved. Copy the host from Supabase Connect.",
  EAI_AGAIN: "Database DNS lookup failed temporarily.",
  ECONNREFUSED: "Connection refused. Check the hostname, port, and whether the project is active.",
  CONNECT_TIMEOUT: "Connection timed out. Check network access to the pooler and project status.",
  ETIMEDOUT: "Network request timed out.",
  ECONNRESET: "The server closed the connection unexpectedly.",
  ENETUNREACH: "Network unreachable. Use the session pooler if direct IPv6 is unavailable.",
  SELF_SIGNED_CERT_IN_CHAIN: "TLS certificate verification failed. Check the local trust store.",
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: "TLS certificate verification failed. Check the local trust store.",
  ERR_TLS_CERT_ALTNAME_INVALID: "TLS hostname verification failed. Check the Supabase host.",
  "401": "Unauthorized. Check that the server-side secret key belongs to this Supabase project.",
  "403": "Forbidden. Check the service role key and its permissions.",
  bad_jwt: "Supabase rejected the credential. Check the project secret key.",
  weak_password: "Supabase rejected the demo password. Choose a stronger one.",
  email_address_invalid: "Supabase rejected the demo email address.",
  over_request_rate_limit: "Supabase rate-limited the request. Wait and retry.",
};

// Only fixed summaries escape this boundary; driver messages may embed URLs or SQL parameters.
export function dbErrorHint(error: unknown, fallback: string): string {
  let current = error;
  for (let depth = 0; depth < 5; depth++) {
    if (current instanceof DatabaseConfigError) return `[${current.code}] ${current.message}`;
    if (typeof current !== "object" || current === null) break;
    const e = current as { code?: unknown; status?: unknown; statusCode?: unknown; message?: unknown; cause?: unknown };
    const message = typeof e.message === "string" ? e.message : "";
    if (/tenant or user not found/i.test(message)) return "[POOLER_TENANT] Pooler tenant or user not found. Check the pooler host and project ref in the username.";
    if (/ssl required|ssl is required|ssl off|no encryption/i.test(message)) return "[SSL_REQUIRED] The database requires TLS. Use sslmode=require.";
    if (/circuit breaker/i.test(message)) return "[POOLER_AUTH_LIMIT] The pooler temporarily blocked authentication after repeated failures. Wait before retrying.";
    for (const code of [e.code, e.status, e.statusCode]) {
      if ((typeof code === "string" || typeof code === "number") && Object.hasOwn(hints, code)) return `[${code}] ${hints[code]}`;
    }
    current = e.cause;
  }
  return `[UNKNOWN] ${fallback}`;
}
