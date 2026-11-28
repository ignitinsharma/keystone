"use server";

import { and, eq, sql } from "drizzle-orm";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { lockProperty, removeUnits, type ManagerTx } from "@/lib/db/manager-write";
import { inquiries, properties, propertyImages, units } from "@/lib/db/schema";
import { placeholderPhoto, removeStoragePhotos } from "@/lib/property-storage";
import { managerId, propertyInput } from "@/lib/validation/manager-properties";
import { invalidFields, refreshProperties, writeManager, type ManagerResult } from "./manager-action";

function parse(form: FormData) {
  const fields = Object.fromEntries(form);
  return propertyInput.safeParse({ ...fields, amenities: form.getAll("amenities") });
}

async function uniqueSlug(tx: ManagerTx, title: string, current?: string) {
  const base = title.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100).replace(/-$/, "") || "property";
  await tx.execute(sql`select pg_advisory_xact_lock(24170319)`);
  for (let suffix = 1; ; suffix++) {
    const slug = suffix === 1 ? base : `${base}-${suffix}`;
    if (slug === current) return slug;
    const [found] = await tx.select({ id: properties.id }).from(properties).where(eq(properties.slug, slug)).limit(1);
    if (!found) return slug;
  }
}

export async function createProperty(_state: ManagerResult, form: FormData): Promise<ManagerResult> {
  const owner = await requireManager();
  const input = parse(form);
  if (!input.success) return invalidFields(input.error);
  return writeManager(async () => {
    const [row] = await getDb().transaction(async (tx) => tx.insert(properties).values({ ...input.data,
      slug: await uniqueSlug(tx, input.data.title), ownerId: owner.id, coverImage: placeholderPhoto }).returning({ id: properties.id }));
    refreshProperties();
    return { ok: true, id: row.id };
  });
}

export async function updateProperty(id: string, _state: ManagerResult, form: FormData): Promise<ManagerResult> {
  const owner = await requireManager();
  if (!managerId.safeParse(id).success) return { error: "Invalid property." };
  const input = parse(form);
  if (!input.success) return invalidFields(input.error);
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const current = await lockProperty(tx, id, owner.id);
      const slug = current.title === input.data.title ? current.slug : await uniqueSlug(tx, input.data.title, current.slug);
      await tx.update(properties).set({ ...input.data, slug }).where(and(eq(properties.id, id), eq(properties.ownerId, owner.id)));
    });
    refreshProperties();
    return { ok: true, id };
  });
}

export async function deleteProperty(id: string): Promise<ManagerResult> {
  const owner = await requireManager();
  if (!managerId.safeParse(id).success) return { error: "Invalid property." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const property = await lockProperty(tx, id, owner.id);
      const photos = await tx.select({ url: propertyImages.url }).from(propertyImages).where(eq(propertyImages.propertyId, id));
      const rooms = await tx.select({ id: units.id }).from(units).where(eq(units.propertyId, id)).for("update");
      await removeUnits(tx, rooms.map((room) => room.id));
      await tx.delete(inquiries).where(eq(inquiries.propertyId, id));
      await tx.delete(propertyImages).where(eq(propertyImages.propertyId, id));
      await tx.delete(properties).where(eq(properties.id, id));
      await removeStoragePhotos([property.coverImage, ...photos.map(({ url }) => url)], id);
    });
    refreshProperties();
  });
}
