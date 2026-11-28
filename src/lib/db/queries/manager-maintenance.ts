import "server-only";
import { and, asc, count, desc, eq, ne } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "../client";
import { maintenanceRequests, properties, units } from "../schema";

export async function getManagerMaintenance() {
  const owner = await requireManager();
  return getDb().select({ id: maintenanceRequests.id, title: maintenanceRequests.title, description: maintenanceRequests.description,
    priority: maintenanceRequests.priority, status: maintenanceRequests.status, createdAt: maintenanceRequests.createdAt,
    completedAt: maintenanceRequests.completedAt, property: properties.title, unit: units.label })
    .from(maintenanceRequests).innerJoin(units, eq(maintenanceRequests.unitId, units.id)).innerJoin(properties, eq(units.propertyId, properties.id))
    .where(eq(properties.ownerId, owner.id)).orderBy(desc(maintenanceRequests.createdAt), asc(maintenanceRequests.id));
}

export async function getMaintenanceUnits() {
  const owner = await requireManager();
  return getDb().select({ id: units.id, unit: units.label, propertyId: properties.id, property: properties.title })
    .from(units).innerJoin(properties, eq(units.propertyId, properties.id)).where(eq(properties.ownerId, owner.id))
    .orderBy(asc(properties.title), asc(properties.id), asc(units.label));
}

export async function getOpenMaintenanceCount() {
  const owner = await requireManager();
  const [row] = await getDb().select({ total: count() }).from(maintenanceRequests)
    .innerJoin(units, eq(maintenanceRequests.unitId, units.id)).innerJoin(properties, eq(units.propertyId, properties.id))
    .where(and(eq(properties.ownerId, owner.id), ne(maintenanceRequests.status, "done")));
  return row.total;
}
