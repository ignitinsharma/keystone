import "server-only";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { getDb } from "./client";
import { leases, maintenanceRequests, properties, rentPayments, units } from "./schema";
import { leaseStatus, todayInIndia } from "@/lib/status";

export type ManagerTx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];
export class ManagerWriteError extends Error {}

export async function lockProperty(tx: ManagerTx, id: string, owner: string) {
  const [property] = await tx.select().from(properties).where(and(eq(properties.id, id), eq(properties.ownerId, owner))).for("update").limit(1);
  if (!property) throw new ManagerWriteError("Property not found in your workspace.");
  return property;
}

export async function lockOwnedUnit(tx: ManagerTx, id: string, owner: string) {
  const [scope] = await tx.select({ propertyId: units.propertyId }).from(units)
    .innerJoin(properties, eq(properties.id, units.propertyId)).where(and(eq(units.id, id), eq(properties.ownerId, owner)));
  if (!scope) throw new ManagerWriteError("Unit not found in your workspace.");
  await lockProperty(tx, scope.propertyId, owner);
  const [unit] = await tx.select().from(units).where(and(eq(units.id, id), eq(units.propertyId, scope.propertyId))).for("update");
  if (!unit) throw new ManagerWriteError("Unit not found in your workspace.");
  return unit;
}

export async function removeUnits(tx: ManagerTx, ids: string[]) {
  if (!ids.length) return;
  // The caller locks the units, preventing concurrent FK inserts while deletion is checked.
  const linked = await tx.select({ id: leases.id, status: leases.status, endDate: leases.endDate }).from(leases).where(inArray(leases.unitId, ids)).for("update");
  const today = todayInIndia();
  if (linked.some((lease) => leaseStatus(lease, today) !== "ended")) throw new ManagerWriteError("End all active or expiring leases before deleting this item.");
  if (linked.length) {
    await tx.delete(rentPayments).where(inArray(rentPayments.leaseId, linked.map(({ id }) => id)));
    await tx.delete(leases).where(inArray(leases.id, linked.map(({ id }) => id)));
  }
  await tx.delete(maintenanceRequests).where(inArray(maintenanceRequests.unitId, ids));
  await tx.delete(units).where(inArray(units.id, ids));
}

export async function syncOccupancy(tx: ManagerTx, id: string) {
  const [record] = await tx.select({ total: sql<number>`count(*)::int`, occupied: sql<number>`count(*) FILTER (WHERE ${units.status} = 'occupied')::int` }).from(units).where(eq(units.propertyId, id));
  const status = !record.occupied ? "available" : record.occupied === record.total ? "fully_occupied" : "partially_occupied";
  await tx.update(properties).set({ status }).where(and(eq(properties.id, id), ne(properties.status, "draft")));
}
