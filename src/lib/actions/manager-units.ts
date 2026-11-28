"use server";

import { and, eq } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { lockProperty, ManagerWriteError, removeUnits, syncOccupancy, type ManagerTx } from "@/lib/db/manager-write";
import { units } from "@/lib/db/schema";
import { managerId, unitInput } from "@/lib/validation/manager-properties";
import { invalidFields, refreshProperties, writeManager, type ManagerResult } from "./manager-action";

async function lockUnit(tx: ManagerTx, id: string, propertyId: string) {
  const [row] = await tx.select({ id: units.id }).from(units).where(and(eq(units.id, id), eq(units.propertyId, propertyId))).for("update");
  if (!row) throw new ManagerWriteError("Unit not found for this property.");
}

export async function saveUnit(propertyId: string, id: string | null, _state: ManagerResult, form: FormData): Promise<ManagerResult> {
  const owner = await requireManager();
  if (!managerId.safeParse(propertyId).success || (id !== null && !managerId.safeParse(id).success)) return { error: "Invalid property or unit." };
  const input = unitInput.safeParse(Object.fromEntries(form));
  if (!input.success) return invalidFields(input.error);
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      await lockProperty(tx, propertyId, owner.id);
      if (id) { await lockUnit(tx, id, propertyId); await tx.update(units).set(input.data).where(eq(units.id, id)); }
      else await tx.insert(units).values({ ...input.data, propertyId });
      await syncOccupancy(tx, propertyId);
    });
    refreshProperties();
  });
}

export async function deleteUnit(propertyId: string, id: string): Promise<ManagerResult> {
  const owner = await requireManager();
  if (![propertyId, id].every((value) => managerId.safeParse(value).success)) return { error: "Invalid property or unit." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      await lockProperty(tx, propertyId, owner.id);
      await lockUnit(tx, id, propertyId);
      await removeUnits(tx, [id]);
      await syncOccupancy(tx, propertyId);
    });
    refreshProperties();
  });
}
