import type { MetadataRoute } from "next";
import { getPublicPropertySlugs } from "@/lib/db/queries/properties";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const properties = await getPublicPropertySlugs();
  return ["/", "/properties", ...properties.map(({ slug }) => `/properties/${encodeURIComponent(slug)}`)].map((path) => ({ url: new URL(path, base).href }));
}
