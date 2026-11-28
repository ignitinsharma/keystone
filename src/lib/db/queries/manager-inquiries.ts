import "server-only";
import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { inboxFilters } from "@/lib/validation/manager-inquiries";
import { likeText } from "@/lib/validation/manager-properties";
import { getDb } from "../client";
import { inquiries, properties } from "../schema";

export async function getNewInquiryCount() {
  const owner = await requireManager();
  const [row] = await getDb().select({ total: count() }).from(inquiries).innerJoin(properties, eq(inquiries.propertyId, properties.id))
    .where(and(eq(properties.ownerId, owner.id), eq(inquiries.status, "new")));
  return row.total;
}

export async function getManagerInbox(input: unknown) {
  const owner = await requireManager();
  const filters = inboxFilters.parse(input);
  const db = getDb();
  const where = and(eq(properties.ownerId, owner.id), filters.q ? or(ilike(inquiries.name, likeText(filters.q)), ilike(inquiries.email, likeText(filters.q))) : undefined);
  const select = () => db.select({ id: inquiries.id, name: inquiries.name, preferredDate: inquiries.preferredDate,
    received: inquiries.createdAt, status: inquiries.status, property: properties.title })
    .from(inquiries).innerJoin(properties, eq(inquiries.propertyId, properties.id));
  const [items, groups, details] = await Promise.all([
    select().where(and(where, filters.status ? eq(inquiries.status, filters.status) : undefined)).orderBy(desc(inquiries.createdAt), desc(inquiries.id)).limit(100),
    db.select({ status: inquiries.status, total: count() }).from(inquiries).innerJoin(properties, eq(inquiries.propertyId, properties.id)).where(where).groupBy(inquiries.status),
    filters.inquiry ? db.select({ ...inquiryDetails }).from(inquiries).innerJoin(properties, eq(inquiries.propertyId, properties.id))
      .where(and(eq(properties.ownerId, owner.id), eq(inquiries.id, filters.inquiry))).limit(1) : [],
  ]);
  const counts = { new: 0, contacted: 0, closed: 0 };
  for (const row of groups) counts[row.status] = row.total;
  return { items, counts, filters, detail: details[0] ?? null };
}

const inquiryDetails = { id: inquiries.id, name: inquiries.name, email: inquiries.email, phone: inquiries.phone, message: inquiries.message,
  preferredDate: inquiries.preferredDate, received: inquiries.createdAt, status: inquiries.status, property: properties.title, slug: properties.slug, publication: properties.status };
