"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { inquiries, properties } from "@/lib/db/schema";
import { inquiryUpdate } from "@/lib/validation/manager-inquiries";
import { invalidFields, writeManager, type ManagerResult } from "./manager-action";

export async function updateInquiryStatus(id: string, _state: ManagerResult, form: FormData): Promise<ManagerResult> {
  const owner = await requireManager();
  const input = inquiryUpdate.safeParse({ id, status: form.get("status") });
  if (!input.success) return invalidFields(input.error);
  return writeManager(async () => {
    const db = getDb();
    const owned = db.select({ id: properties.id }).from(properties).where(eq(properties.ownerId, owner.id));
    const [updated] = await db.update(inquiries).set({ status: input.data.status }).where(and(eq(inquiries.id, input.data.id), inArray(inquiries.propertyId, owned))).returning({ id: inquiries.id });
    if (!updated) return { error: "Inquiry not found in your workspace." };
    revalidatePath("/app", "layout");
  });
}
