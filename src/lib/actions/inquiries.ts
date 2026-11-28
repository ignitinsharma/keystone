"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { inquiries, properties } from "@/lib/db/schema";
import { readInquiry, validateInquiry, type InquiryState } from "@/lib/validation/inquiry";

export async function createInquiry(propertyId: string, _previous: InquiryState, form: FormData): Promise<InquiryState> {
  if (form.getAll("website").some((value) => value !== "")) return { success: true };
  const values = readInquiry(form);
  const bounded = { ...values, name: values.name.slice(0, 80), email: values.email.slice(0, 254), phone: values.phone.slice(0, 16),
    preferredDate: values.preferredDate?.slice(0, 10), message: values.message.slice(0, 500) };
  const { data, fields } = validateInquiry(values);
  if (!data) return { fields, values: bounded };
  const id = z.uuid().safeParse(propertyId);
  if (!id.success) return { error: "This property is no longer accepting inquiries.", values: bounded };

  try {
    const db = getDb();
    // Check publication and insert in one statement, without trusting cached detail data.
    const inserted = await db.insert(inquiries).select(db.select({
      id: sql<string>`gen_random_uuid()`.as("id"), propertyId: properties.id, name: sql<string>`${data.name}::text`.as("name"),
      email: sql<string>`${data.email}::text`.as("email"), phone: sql<string>`${data.phone}::text`.as("phone"),
      message: sql<string>`${data.message}::text`.as("message"), preferredDate: sql<string | null>`${data.preferredDate || null}::date`.as("preferred_date"),
      status: sql<"new">`'new'::inquiry_status`.as("status"), createdAt: sql<Date>`now()`.as("created_at"),
    }).from(properties).where(and(eq(properties.id, id.data), ne(properties.status, "draft")))).returning({ id: inquiries.id });
    return inserted.length ? { success: true } : { error: "This property is no longer accepting inquiries.", values: bounded };
  } catch {
    return { error: "We couldn’t send your request. Please try again.", values: bounded };
  }
}
