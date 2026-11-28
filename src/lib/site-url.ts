export function siteUrl() {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
    if (url.protocol === "https:" || url.protocol === "http:") return new URL(url.origin);
  } catch { /* Local development can run without a configured origin. */ }
  return new URL("http://localhost:3000");
}
