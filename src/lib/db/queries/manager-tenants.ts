import "server-only";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "../client";
import { leases, properties, rentPayments, tenants, units } from "../schema";
import { leaseStatus, paymentStatus, todayInIndia } from "@/lib/status";
import { managerId } from "@/lib/validation/manager-properties";

export async function getManagerTenants() {
  const owner = await requireManager();
  return getDb().select({ id: tenants.id, name: tenants.name, email: tenants.email, phone: tenants.phone }).from(tenants)
    .where(and(eq(tenants.ownerId, owner.id), isNull(tenants.archivedAt))).orderBy(asc(tenants.name), asc(tenants.id));
}

export async function getManagerLeases() {
  const owner = await requireManager();
  const today = todayInIndia();
  const rows = await getDb().select({ id: leases.id, tenantId: leases.tenantId, tenant: tenants.name, property: properties.title,
    unit: units.label, startDate: leases.startDate, endDate: leases.endDate, monthlyRent: leases.monthlyRent, deposit: leases.deposit, status: leases.status })
    .from(leases).innerJoin(units, eq(units.id, leases.unitId)).innerJoin(properties, eq(properties.id, units.propertyId))
    .leftJoin(tenants, and(eq(tenants.id, leases.tenantId), eq(tenants.ownerId, owner.id)))
    .where(eq(properties.ownerId, owner.id)).orderBy(desc(leases.startDate), asc(leases.id));
  return rows.map((row) => ({ ...row, tenant: row.tenant ?? "Unassigned tenant", storedStatus: row.status, status: leaseStatus(row, today) }));
}

export async function getManagerLeasePayments(id: unknown) {
  const owner = await requireManager();
  const parsed = managerId.safeParse(id);
  if (!parsed.success) return [];
  const today = todayInIndia();
  const rows = await getDb().select({ id: rentPayments.id, dueDate: rentPayments.dueDate, amount: rentPayments.amount, status: rentPayments.status, paidAt: rentPayments.paidAt })
    .from(rentPayments).innerJoin(leases, eq(leases.id, rentPayments.leaseId)).innerJoin(units, eq(units.id, leases.unitId))
    .innerJoin(properties, eq(properties.id, units.propertyId)).where(and(eq(properties.ownerId, owner.id), eq(leases.id, parsed.data)))
    .orderBy(asc(rentPayments.dueDate), asc(rentPayments.id));
  return rows.map((row) => ({ ...row, status: paymentStatus(row, today) }));
}

export async function getVacantUnits() {
  const owner = await requireManager();
  return getDb().select({ id: units.id, label: units.label, rent: units.rent, propertyId: properties.id, property: properties.title })
    .from(units).innerJoin(properties, eq(properties.id, units.propertyId)).where(and(eq(properties.ownerId, owner.id), eq(units.status, "vacant")))
    .orderBy(asc(properties.title), asc(properties.id), asc(units.label));
}
