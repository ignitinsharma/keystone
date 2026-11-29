import "server-only";
import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { managerFilters, managerId } from "@/lib/validation/manager-properties";
import { searchColumns } from "@/lib/search";
import { getDb } from "../client";
import { properties, propertyImages, units } from "../schema";

export async function getManagerProperties(params: unknown) {
  const { id } = await requireManager();
  const filters = managerFilters.parse(params);
  const db = getDb();
  const where = and(eq(properties.ownerId, id), filters.status ? eq(properties.status, filters.status) : undefined,
    searchColumns(filters.q, properties.title, properties.city, properties.state, properties.address));
  const [{ total }] = await db.select({ total: count() }).from(properties).where(where);
  const pages = Math.max(1, Math.ceil(total / 10));
  const page = Math.min(filters.page, pages);
  const items = await db.select({ id: properties.id, cover: properties.coverImage, title: properties.title, city: properties.city, type: properties.type, slug: properties.slug, status: properties.status,
    units: count(units.id), occupied: sql<number>`count(${units.id}) FILTER (WHERE ${units.status} = 'occupied')`.mapWith(Number) })
    .from(properties).leftJoin(units, eq(units.propertyId, properties.id)).where(where).groupBy(properties.id)
    .orderBy(desc(properties.createdAt), asc(properties.id)).limit(10).offset((page - 1) * 10);
  return { items, filters, page, pages };
}

export async function getManagerProperty(propertyId: unknown) {
  const { id } = await requireManager();
  const parsed = managerId.safeParse(propertyId);
  if (!parsed.success) return null;
  const db = getDb();
  const [property] = await db.select().from(properties).where(and(eq(properties.ownerId, id), eq(properties.id, parsed.data))).limit(1);
  if (!property) return null;
  const [images, rooms] = await Promise.all([
    db.select({ id: propertyImages.id, url: propertyImages.url }).from(propertyImages).where(eq(propertyImages.propertyId, property.id)).orderBy(asc(propertyImages.position), asc(propertyImages.id)),
    db.select().from(units).where(eq(units.propertyId, property.id)).orderBy(asc(units.label), asc(units.id)),
  ]);
  return { property, images, rooms };
}
