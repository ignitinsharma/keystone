export class DatabaseConfigError extends Error {
  readonly code = "DB_CONFIG";
}

export function databaseUrl(name: "DATABASE_URL" | "DIRECT_URL", value = process.env[name]) {
  if (!value?.trim()) throw new DatabaseConfigError(`${name} is required in .env.`);
  let url: URL;
  try {
    url = new URL(value);
    if (!/^(postgres|postgresql):$/.test(url.protocol) || !url.hostname) throw new Error();
  } catch {
    throw new DatabaseConfigError(`${name} must be a valid Postgres URI. Percent-encode reserved characters in the password.`);
  }
  let password: string;
  try {
    password = decodeURIComponent(url.password);
  } catch {
    throw new DatabaseConfigError(`${name} has invalid percent encoding in its password.`);
  }
  if (!password || /^(?:\[|<)?your[-_ ](?:database[-_ ])?password(?:\]|>)?$/i.test(password)) {
    throw new DatabaseConfigError(`${name} has an empty password or password placeholder. Replace it with the percent-encoded database password.`);
  }
  if (/\.pooler\.supabase\.com$|^db\.[a-z0-9]+\.supabase\.co$/.test(url.hostname) && !url.searchParams.has("sslmode") && !url.searchParams.has("ssl")) {
    url.searchParams.set("sslmode", "require");
  }
  return url.toString();
}
