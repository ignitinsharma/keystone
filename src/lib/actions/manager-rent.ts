"use server";

import { and, eq, exists, ne } from "drizzle-orm";
import { z } from "zod";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { ManagerWriteError } from "@/lib/db/manager-write";
import { leases, properties, rentPayments, units } from "@/lib/db/schema";
import { managerId } from "@/lib/validation/manager-properties";
import { refreshWorkspace, writeManager } from "./manager-action";

const input = z.object({ id: managerId, paid: z.boolean() });

export async function setRentPaid(id: string, paid: boolean) {
  const owner = await requireManager();
  const parsed = input.safeParse({ id, paid });
  if (!parsed.success) return { error: "Invalid payment or status." };
  return writeManager(async () => {
    const db = getDb();
    const owned = exists(db.select({ id: leases.id }).from(leases).innerJoin(units, eq(units.id, leases.unitId))
      .innerJoin(properties, eq(properties.id, units.propertyId)).where(and(eq(leases.id, rentPayments.leaseId), eq(properties.ownerId, owner.id))));
    const condition = and(eq(rentPayments.id, parsed.data.id), owned);
    const [row] = await db.update(rentPayments).set({ status: paid ? "paid" : "pending", paidAt: paid ? new Date() : null })
      .where(and(condition, paid ? ne(rentPayments.status, "paid") : eq(rentPayments.status, "paid"))).returning({ id: rentPayments.id });
    if (!row && !(await db.select({ id: rentPayments.id }).from(rentPayments).where(condition).limit(1)).length) {
      throw new ManagerWriteError("Payment not found in your workspace.");
    }
    refreshWorkspace();
  });
}
