"use server";

import { and, eq, gt, ne } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { lockOwnedUnit, ManagerWriteError, syncOccupancy, type ManagerTx } from "@/lib/db/manager-write";
import { leases, properties, rentPayments, tenants, units } from "@/lib/db/schema";
import { rentDates } from "@/lib/lease-schedule";
import { leaseStatus, todayInIndia } from "@/lib/status";
import { managerId } from "@/lib/validation/manager-properties";
import { dateInput, leaseInput } from "@/lib/validation/workspace";
import { invalidFields, refreshProperties, refreshWorkspace, writeManager, type ManagerResult } from "./manager-action";

async function insertPayments(tx: ManagerTx, lease: typeof leases.$inferSelect, after?: string) {
  const dates = rentDates(lease.startDate, lease.endDate, after);
  if (!dates.length) return;
  const existing = after ? new Set((await tx.select({ date: rentPayments.dueDate }).from(rentPayments).where(eq(rentPayments.leaseId, lease.id))).map(({ date }) => date)) : new Set<string>();
  const rows = dates.filter((date) => !existing.has(date)).map((dueDate) => ({ leaseId: lease.id, dueDate, amount: lease.monthlyRent, status: "pending" as const }));
  for (let i = 0; i < rows.length; i += 500) await tx.insert(rentPayments).values(rows.slice(i, i + 500));
}

async function lockLease(tx: ManagerTx, id: string, owner: string) {
  const [scope] = await tx.select({ unitId: leases.unitId }).from(leases).innerJoin(units, eq(units.id, leases.unitId))
    .innerJoin(properties, eq(properties.id, units.propertyId)).where(and(eq(leases.id, id), eq(properties.ownerId, owner)));
  if (!scope) throw new ManagerWriteError("Lease not found in your workspace.");
  const unit = await lockOwnedUnit(tx, scope.unitId, owner);
  const [lease] = await tx.select().from(leases).where(and(eq(leases.id, id), eq(leases.unitId, unit.id))).for("update");
  if (!lease) throw new ManagerWriteError("Lease not found in your workspace.");
  return { lease, unit };
}

export async function createLease(_state: ManagerResult, form: FormData) {
  const owner = await requireManager();
  const parsed = leaseInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalidFields(parsed.error);
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const unit = await lockOwnedUnit(tx, parsed.data.unitId, owner.id);
      if (unit.status !== "vacant") throw new ManagerWriteError("Choose a vacant unit.");
      const [tenant] = await tx.select().from(tenants).where(and(eq(tenants.id, parsed.data.tenantId), eq(tenants.ownerId, owner.id))).for("update");
      if (!tenant || tenant.archivedAt) throw new ManagerWriteError("Tenant not found in your workspace.");
      const today = todayInIndia();
      const linked = await tx.select({ status: leases.status, endDate: leases.endDate }).from(leases).where(eq(leases.unitId, unit.id));
      if (linked.some((row) => leaseStatus(row, today) !== "ended")) throw new ManagerWriteError("This unit already has a current lease.");
      const [lease] = await tx.insert(leases).values({ ...parsed.data, status: "active" }).returning();
      await tx.update(units).set({ status: "occupied" }).where(eq(units.id, unit.id));
      await insertPayments(tx, lease);
      await syncOccupancy(tx, unit.propertyId);
    });
    refreshProperties();
  });
}

export async function renewLease(id: string, _state: ManagerResult, form: FormData) {
  const owner = await requireManager();
  if (!managerId.safeParse(id).success) return { error: "Invalid lease." };
  const date = dateInput.safeParse(form.get("endDate"));
  if (!date.success) return { error: "Check the highlighted fields.", fields: { endDate: date.error.issues[0].message } };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const { lease } = await lockLease(tx, id, owner.id);
      if (leaseStatus(lease, todayInIndia()) === "ended") throw new ManagerWriteError("Only a current lease can be renewed.");
      if (date.data <= lease.endDate) throw new ManagerWriteError("The new end date must be after the current end date.");
      await tx.update(leases).set({ endDate: date.data, status: "active" }).where(eq(leases.id, id));
      await insertPayments(tx, { ...lease, endDate: date.data }, lease.endDate);
    });
    refreshWorkspace();
  });
}

export async function endLease(id: string) {
  const owner = await requireManager();
  if (!managerId.safeParse(id).success) return { error: "Invalid lease." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const { lease, unit } = await lockLease(tx, id, owner.id);
      if (lease.status === "ended") throw new ManagerWriteError("This lease has already ended.");
      const today = todayInIndia();
      await tx.update(leases).set({ status: "ended" }).where(eq(leases.id, id));
      await tx.delete(rentPayments).where(and(eq(rentPayments.leaseId, id), ne(rentPayments.status, "paid"), gt(rentPayments.dueDate, today)));
      const remaining = await tx.select({ status: leases.status, endDate: leases.endDate }).from(leases).where(and(eq(leases.unitId, unit.id), ne(leases.id, id)));
      if (!remaining.some((row) => leaseStatus(row, today) !== "ended")) {
        await tx.update(units).set({ status: "vacant" }).where(eq(units.id, unit.id));
        await syncOccupancy(tx, unit.propertyId);
      }
    });
    refreshProperties();
  });
}
