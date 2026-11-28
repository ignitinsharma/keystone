"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { ManagerWriteError } from "@/lib/db/manager-write";
import { leases, properties, rentPayments, units } from "@/lib/db/schema";
import { leaseStatus, todayInIndia } from "@/lib/status";
import { managerId } from "@/lib/validation/manager-properties";
import { refreshWorkspace, writeManager } from "./manager-action";

const input = z.object({ id: managerId, paid: z.boolean() });

export async function setRentPaid(id: string, paid: boolean) {
  const owner = await requireManager();
  const parsed = input.safeParse({ id, paid });
  if (!parsed.success) return { error: "Invalid payment or status." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      // End lease also locks the lease before changing payments.
      const [lease] = await tx.select({ id: leases.id, endDate: leases.endDate, status: leases.status }).from(rentPayments)
        .innerJoin(leases, eq(leases.id, rentPayments.leaseId)).innerJoin(units, eq(units.id, leases.unitId))
        .innerJoin(properties, eq(properties.id, units.propertyId))
        .where(and(eq(rentPayments.id, parsed.data.id), eq(properties.ownerId, owner.id))).for("update", { of: leases });
      if (!lease) throw new ManagerWriteError("Payment not found in your workspace.");
      const condition = and(eq(rentPayments.id, parsed.data.id), eq(rentPayments.leaseId, lease.id));
      const [row] = await tx.select({ status: rentPayments.status, dueDate: rentPayments.dueDate }).from(rentPayments).where(condition);
      if (!row) throw new ManagerWriteError("Payment not found in your workspace.");
      if (parsed.data.paid === (row.status === "paid")) return;
      const today = todayInIndia();
      if (!parsed.data.paid && row.dueDate > today && leaseStatus(lease, today) === "ended") {
        throw new ManagerWriteError("Future payments on an ended lease can’t be marked unpaid.");
      }
      await tx.update(rentPayments).set({ status: parsed.data.paid ? "paid" : "pending", paidAt: parsed.data.paid ? new Date() : null }).where(condition);
    });
    refreshWorkspace();
  });
}
