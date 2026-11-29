import { sql } from "drizzle-orm";
import { date, foreignKey, index, integer, numeric, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const profileRole = pgEnum("profile_role", ["manager", "tenant"]);
export const propertyType = pgEnum("property_type", ["apartment", "villa", "studio", "house", "pg"]);
export const propertyStatus = pgEnum("property_status", ["available", "partially_occupied", "fully_occupied", "draft"]);
export const unitStatus = pgEnum("unit_status", ["vacant", "occupied", "maintenance"]);
export const leaseStatus = pgEnum("lease_status", ["active", "expiring", "ended"]);
export const rentStatus = pgEnum("rent_status", ["paid", "pending", "overdue"]);
export const maintenancePriority = pgEnum("maintenance_priority", ["low", "medium", "high", "urgent"]);
export const maintenanceStatus = pgEnum("maintenance_status", ["open", "in_progress", "done"]);
export const inquiryStatus = pgEnum("inquiry_status", ["new", "contacted", "closed"]);

const id = () => uuid("id").defaultRandom().primaryKey();
const createdAt = () => timestamp("created_at", { withTimezone: true }).defaultNow().notNull();

export const profiles = pgTable("profiles", {
  // Supabase Auth assigns this UUID; never generate a second identity here.
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  role: profileRole("role").notNull(),
  createdAt: createdAt(),
}).enableRLS();

export const properties = pgTable("properties", {
  id: id(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  type: propertyType("type").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  lat: numeric("lat", { precision: 9, scale: 6 }),
  lng: numeric("lng", { precision: 9, scale: 6 }),
  description: text("description").notNull(),
  amenities: text("amenities").array().default(sql`ARRAY[]::text[]`).notNull(),
  status: propertyStatus("status").default("draft").notNull(),
  coverImage: text("cover_image").notNull(),
  ownerId: uuid("owner_id").notNull().references(() => profiles.id),
  createdAt: createdAt(),
}, (t) => [index("properties_owner_idx").on(t.ownerId), index("properties_city_status_idx").on(t.city, t.status)]).enableRLS();

export const propertyImages = pgTable("property_images", {
  id: id(),
  propertyId: uuid("property_id").notNull().references(() => properties.id),
  url: text("url").notNull(),
  position: integer("position").notNull(),
  createdAt: createdAt(),
}, (t) => [index("property_images_property_idx").on(t.propertyId)]).enableRLS();

export const units = pgTable("units", {
  id: id(),
  propertyId: uuid("property_id").notNull().references(() => properties.id),
  label: text("label").notNull(),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  sqft: integer("sqft").notNull(),
  rent: integer("rent").notNull(),
  status: unitStatus("status").notNull(),
  createdAt: createdAt(),
}, (t) => [index("units_property_idx").on(t.propertyId)]).enableRLS();

export const tenants = pgTable("tenants", {
  id: id(),
  ownerId: uuid("owner_id"),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  avatarUrl: text("avatar_url"),
  createdAt: createdAt(),
}, (t) => [
  index("tenants_owner_idx").on(t.ownerId),
  foreignKey({ name: "tenants_owner_id_fkey", columns: [t.ownerId], foreignColumns: [profiles.id] }),
]).enableRLS();

export const leases = pgTable("leases", {
  id: id(),
  unitId: uuid("unit_id").notNull().references(() => units.id),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  monthlyRent: integer("monthly_rent").notNull(),
  deposit: integer("deposit").notNull(),
  status: leaseStatus("status").notNull(),
  createdAt: createdAt(),
}, (t) => [index("leases_unit_idx").on(t.unitId), index("leases_tenant_idx").on(t.tenantId)]).enableRLS();

export const rentPayments = pgTable("rent_payments", {
  id: id(),
  leaseId: uuid("lease_id").notNull().references(() => leases.id),
  dueDate: date("due_date").notNull(),
  amount: integer("amount").notNull(),
  status: rentStatus("status").notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [index("rent_payments_lease_idx").on(t.leaseId)]).enableRLS();

export const maintenanceRequests = pgTable("maintenance_requests", {
  id: id(),
  unitId: uuid("unit_id").notNull().references(() => units.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  priority: maintenancePriority("priority").notNull(),
  status: maintenanceStatus("status").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: createdAt(),
}, (t) => [index("maintenance_requests_unit_idx").on(t.unitId)]).enableRLS();

export const inquiries = pgTable("inquiries", {
  id: id(),
  propertyId: uuid("property_id").notNull().references(() => properties.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  message: text("message").notNull(),
  preferredDate: date("preferred_date"),
  status: inquiryStatus("status").default("new").notNull(),
  createdAt: createdAt(),
}, (t) => [index("inquiries_property_idx").on(t.propertyId)]).enableRLS();
