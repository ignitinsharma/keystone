"use server";

import { and, eq, isNull } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { ManagerWriteError, type ManagerTx } from "@/lib/db/manager-write";
import { leases, tenants } from "@/lib/db/schema";
import { leaseStatus, todayInIndia } from "@/lib/status";
import { managerId } from "@/lib/validation/manager-properties";
import { tenantInput } from "@/lib/validation/workspace";
import { invalidFields, refreshWorkspace, writeManager, type ManagerResult } from "./manager-action";

export async function saveTenant(id: string | null, _state: ManagerResult, form: FormData) {
  const owner = await requireManager();
  if (id !== null && !managerId.safeParse(id).success) return { error: "Invalid tenant." };
  const parsed = tenantInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalidFields(parsed.error);
  return writeManager(async () => {
    const db = getDb();
    if (id) {
      const [row] = await db.update(tenants).set(parsed.data).where(and(eq(tenants.id, id), eq(tenants.ownerId, owner.id), isNull(tenants.archivedAt))).returning({ id: tenants.id });
      if (!row) throw new ManagerWriteError("Tenant not found in your workspace.");
    } else await db.insert(tenants).values({ ...parsed.data, ownerId: owner.id });
    refreshWorkspace();
  });
}

export async function deleteTenant(id: string) {
  const owner = await requireManager();
  if (!managerId.safeParse(id).success) return { error: "Invalid tenant." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      await lockTenant(tx, id, owner.id);
      const history = await tx.select({ status: leases.status, endDate: leases.endDate }).from(leases).where(eq(leases.tenantId, id));
      const today = todayInIndia();
      if (history.some((row) => leaseStatus(row, today) !== "ended")) throw new ManagerWriteError("End this tenant’s active lease before deleting the tenant.");
      if (history.length) await tx.update(tenants).set({ archivedAt: new Date() }).where(eq(tenants.id, id));
      else await tx.delete(tenants).where(eq(tenants.id, id));
    });
    refreshWorkspace();
  });
}

async function lockTenant(tx: ManagerTx, id: string, owner: string) {
  const [tenant] = await tx.select({ id: tenants.id }).from(tenants).where(and(eq(tenants.id, id), eq(tenants.ownerId, owner), isNull(tenants.archivedAt))).for("update");
  if (!tenant) throw new ManagerWriteError("Tenant not found in your workspace.");
}
