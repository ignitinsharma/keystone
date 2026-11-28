import { relations } from "drizzle-orm";
import { inquiries, leases, maintenanceRequests, profiles, properties, propertyImages, rentPayments, tenants, units } from "./schema";

export const profileRelations = relations(profiles, ({ many }) => ({ properties: many(properties) }));
export const propertyRelations = relations(properties, ({ one, many }) => ({
  owner: one(profiles, { fields: [properties.ownerId], references: [profiles.id] }),
  images: many(propertyImages), units: many(units), inquiries: many(inquiries),
}));
export const imageRelations = relations(propertyImages, ({ one }) => ({
  property: one(properties, { fields: [propertyImages.propertyId], references: [properties.id] }),
}));
export const unitRelations = relations(units, ({ one, many }) => ({
  property: one(properties, { fields: [units.propertyId], references: [properties.id] }),
  leases: many(leases), maintenanceRequests: many(maintenanceRequests),
}));
export const tenantRelations = relations(tenants, ({ many }) => ({ leases: many(leases) }));
export const leaseRelations = relations(leases, ({ one, many }) => ({
  unit: one(units, { fields: [leases.unitId], references: [units.id] }),
  tenant: one(tenants, { fields: [leases.tenantId], references: [tenants.id] }),
  payments: many(rentPayments),
}));
export const paymentRelations = relations(rentPayments, ({ one }) => ({
  lease: one(leases, { fields: [rentPayments.leaseId], references: [leases.id] }),
}));
export const maintenanceRelations = relations(maintenanceRequests, ({ one }) => ({
  unit: one(units, { fields: [maintenanceRequests.unitId], references: [units.id] }),
}));
export const inquiryRelations = relations(inquiries, ({ one }) => ({
  property: one(properties, { fields: [inquiries.propertyId], references: [properties.id] }),
}));
