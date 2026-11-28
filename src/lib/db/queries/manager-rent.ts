import "server-only";
import { and, asc, eq, gte, lte } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { monthBounds } from "@/lib/rent-month";
import { paymentStatus, todayInIndia } from "@/lib/status";
import { monthInput } from "@/lib/validation/workspace";
import { getDb } from "../client";
import { leases, properties, rentPayments, tenants, units } from "../schema";

export async function getManagerRent(month: string) {
  const owner = await requireManager();
  const [start, end] = monthBounds(monthInput.parse(month));
  const today = todayInIndia();
  const rows = await getDb().select({ id: rentPayments.id, tenant: tenants.name, property: properties.title, unit: units.label,
    dueDate: rentPayments.dueDate, amount: rentPayments.amount, status: rentPayments.status, paidAt: rentPayments.paidAt })
    .from(rentPayments).innerJoin(leases, eq(leases.id, rentPayments.leaseId)).innerJoin(units, eq(units.id, leases.unitId))
    .innerJoin(properties, eq(properties.id, units.propertyId)).leftJoin(tenants, and(eq(tenants.id, leases.tenantId), eq(tenants.ownerId, owner.id)))
    .where(and(eq(properties.ownerId, owner.id), gte(rentPayments.dueDate, start), lte(rentPayments.dueDate, end)))
    .orderBy(asc(rentPayments.dueDate), asc(tenants.name), asc(rentPayments.id));
  return rows.map((row) => ({ ...row, tenant: row.tenant ?? "Unassigned tenant", status: paymentStatus(row, today), paidAt: row.paidAt?.toISOString() ?? null }));
}
