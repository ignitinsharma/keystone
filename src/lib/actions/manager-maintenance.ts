"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { lockOwnedUnit, ManagerWriteError, type ManagerTx } from "@/lib/db/manager-write";
import { maintenanceRequests, properties, units } from "@/lib/db/schema";
import { maintenanceStatuses, type MaintenanceStatus } from "@/lib/status";
import { managerId } from "@/lib/validation/manager-properties";
import { newRequestInput, updateRequestInput } from "@/lib/validation/workspace";
import { invalidFields, refreshWorkspace, writeManager, type ManagerResult } from "./manager-action";

async function lockRequest(tx: ManagerTx, id: string, owner: string) {
  const [scope] = await tx.select({ unitId: maintenanceRequests.unitId }).from(maintenanceRequests)
    .innerJoin(units, eq(units.id, maintenanceRequests.unitId)).innerJoin(properties, eq(properties.id, units.propertyId))
    .where(and(eq(maintenanceRequests.id, id), eq(properties.ownerId, owner)));
  if (!scope) throw new ManagerWriteError("Request not found in your workspace.");
  const unit = await lockOwnedUnit(tx, scope.unitId, owner);
  const [row] = await tx.select().from(maintenanceRequests).where(and(eq(maintenanceRequests.id, id), eq(maintenanceRequests.unitId, unit.id))).for("update");
  if (!row) throw new ManagerWriteError("Request not found in your workspace.");
  return row;
}

function completion(row: typeof maintenanceRequests.$inferSelect, status: MaintenanceStatus) {
  return status !== "done" ? null : row.status === "done" ? row.completedAt : new Date();
}

export async function createRequest(_state: ManagerResult, form: FormData) {
  const owner = await requireManager();
  const parsed = newRequestInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalidFields(parsed.error);
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const { propertyId, ...request } = parsed.data;
      const unit = await lockOwnedUnit(tx, request.unitId, owner.id);
      if (unit.propertyId !== propertyId) throw new ManagerWriteError("Choose a unit belonging to the selected property.");
      await tx.insert(maintenanceRequests).values({ ...request, status: "open" });
    });
    refreshWorkspace();
  });
}

export async function updateRequest(id: string, _state: ManagerResult, form: FormData) {
  const owner = await requireManager();
  if (!managerId.safeParse(id).success) return { error: "Invalid request." };
  const parsed = updateRequestInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalidFields(parsed.error);
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const row = await lockRequest(tx, id, owner.id);
      await tx.update(maintenanceRequests).set({ ...parsed.data, completedAt: completion(row, parsed.data.status) }).where(eq(maintenanceRequests.id, row.id));
    });
    refreshWorkspace();
  });
}

export async function moveRequest(id: string, status: MaintenanceStatus) {
  const owner = await requireManager();
  if (!z.object({ id: managerId, status: z.enum(maintenanceStatuses) }).safeParse({ id, status }).success) return { error: "Invalid request or status." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const row = await lockRequest(tx, id, owner.id);
      await tx.update(maintenanceRequests).set({ status, completedAt: completion(row, status) }).where(eq(maintenanceRequests.id, row.id));
    });
    refreshWorkspace();
  });
}

export async function deleteRequest(id: string) {
  const owner = await requireManager();
  if (!managerId.safeParse(id).success) return { error: "Invalid request." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const row = await lockRequest(tx, id, owner.id);
      await tx.delete(maintenanceRequests).where(eq(maintenanceRequests.id, row.id));
    });
    refreshWorkspace();
  });
}
