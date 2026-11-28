import "server-only";
import { and, asc, count, countDistinct, desc, eq, gte, ilike, lte, max, min, ne, or, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import type { PropertyFilters } from "@/lib/public-properties";
import { getDb } from "../client";
import { properties, propertyImages, units } from "../schema";

const lifetime = { stale: 300, revalidate: 300, expire: 3600 };
const visible = ne(properties.status, "draft");

export async function getPublicPropertySlugs() {
  "use cache";
  cacheLife("minutes");
  cacheTag("properties");
  return getDb().select({ slug: properties.slug }).from(properties).where(visible).orderBy(asc(properties.slug));
}

function listingSource() {
  const db = getDb();
  const metrics = db.select({ propertyId: units.propertyId, rent: min(units.rent).as("min_rent"),
    minBeds: min(units.bedrooms).as("min_beds"), maxBeds: max(units.bedrooms).as("max_beds") })
    .from(units).groupBy(units.propertyId).as("unit_metrics");
  const items = db.select({ slug: properties.slug, title: properties.title, city: properties.city,
    coverImage: properties.coverImage, type: properties.type, status: properties.status,
    rent: metrics.rent, minBeds: metrics.minBeds, maxBeds: metrics.maxBeds })
    .from(properties).leftJoin(metrics, eq(properties.id, metrics.propertyId));
  return { db, items, metrics };
}

export type Listing = Awaited<ReturnType<typeof getFeaturedProperties>>[number];

export async function getFeaturedProperties(limit: number) {
  "use cache";
  cacheLife(lifetime);
  cacheTag("properties");
  return listingSource().items.where(visible).orderBy(desc(properties.createdAt), asc(properties.slug)).limit(limit);
}

export async function getCityStats() {
  "use cache";
  cacheLife(lifetime);
  cacheTag("properties");
  return getDb().select({ city: properties.city, total: count(),
    coverImage: sql<string>`(array_agg(${properties.coverImage} ORDER BY ${properties.createdAt} DESC, ${properties.slug}))[1]` })
    .from(properties).where(visible).groupBy(properties.city).orderBy(asc(properties.city));
}

export async function getSiteStats() {
  "use cache";
  cacheLife(lifetime);
  cacheTag("properties");
  const [stats] = await getDb().select({ properties: countDistinct(properties.id), units: count(units.id), cities: countDistinct(properties.city) })
    .from(properties).leftJoin(units, eq(properties.id, units.propertyId)).where(visible);
  return stats;
}

export async function searchProperties(filters: PropertyFilters) {
  "use cache";
  cacheLife(lifetime);
  cacheTag("properties");
  const { db, items, metrics } = listingSource();
  const q = filters.q ? `%${filters.q.replace(/[\\%_]/g, "\\$&")}%` : undefined;
  const where = and(visible, filters.city ? eq(properties.city, filters.city) : undefined,
    filters.type ? eq(properties.type, filters.type) : undefined,
    filters.minPrice !== undefined ? gte(metrics.rent, filters.minPrice) : undefined,
    filters.maxPrice !== undefined ? lte(metrics.rent, filters.maxPrice) : undefined,
    filters.beds !== undefined ? sql`EXISTS (SELECT 1 FROM ${units} WHERE ${units.propertyId} = ${properties.id} AND ${units.bedrooms} = ${filters.beds})` : undefined,
    q ? or(ilike(properties.title, q), ilike(properties.city, q), ilike(properties.address, q)) : undefined);
  const pageSize = 9;
  const [{ total }] = await db.select({ total: count() }).from(properties).leftJoin(metrics, eq(properties.id, metrics.propertyId)).where(where);
  const page = Math.min(filters.page, Math.max(1, Math.ceil(total / pageSize)));
  const order = filters.sort === "newest" ? desc(properties.createdAt)
    : filters.sort === "price_asc" ? sql`${metrics.rent} ASC NULLS LAST` : sql`${metrics.rent} DESC NULLS LAST`;
  return { items: await items.where(where).orderBy(order, asc(properties.slug)).limit(pageSize).offset((page - 1) * pageSize), total, page, pageSize };
}

export async function getFilterOptions() {
  "use cache";
  cacheLife(lifetime);
  cacheTag("properties");
  const { db, metrics } = listingSource();
  const [options, [rent]] = await Promise.all([
    db.selectDistinct({ city: properties.city, type: properties.type }).from(properties).where(visible).orderBy(asc(properties.city), asc(properties.type)),
    db.select({ minPrice: min(metrics.rent), maxPrice: max(metrics.rent) }).from(properties).leftJoin(metrics, eq(properties.id, metrics.propertyId)).where(visible),
  ]);
  return { cities: [...new Set(options.map(({ city }) => city))], types: [...new Set(options.map(({ type }) => type))], ...rent };
}

export async function getPropertyBySlug(slug: string) {
  "use cache";
  cacheLife(lifetime);
  cacheTag("properties", `property:${slug.slice(0, 180)}`);
  const db = getDb();
  const [home] = await db.select({ id: properties.id, slug: properties.slug, title: properties.title, city: properties.city,
    state: properties.state, address: properties.address, lat: properties.lat, lng: properties.lng, coverImage: properties.coverImage,
    type: properties.type, status: properties.status, amenities: properties.amenities, description: properties.description })
    .from(properties).where(and(visible, eq(properties.slug, slug))).limit(1);
  if (!home) return null;
  const [images, rooms] = await Promise.all([
    db.select({ id: propertyImages.id, url: propertyImages.url }).from(propertyImages).where(eq(propertyImages.propertyId, home.id)).orderBy(asc(propertyImages.position), asc(propertyImages.id)),
    db.select({ id: units.id, label: units.label, bedrooms: units.bedrooms, bathrooms: units.bathrooms, sqft: units.sqft,
      rent: units.rent, status: units.status }).from(units).where(eq(units.propertyId, home.id)).orderBy(asc(units.label), asc(units.id)),
  ]);
  return { ...home, images, units: rooms, rent: rooms.length ? Math.min(...rooms.map(({ rent }) => rent)) : null };
}

export type PropertyDetail = NonNullable<Awaited<ReturnType<typeof getPropertyBySlug>>>;
