"use server";

import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { requireManager } from "@/lib/auth/require-manager";
import { getDb } from "@/lib/db/client";
import { lockProperty, ManagerWriteError, type ManagerTx } from "@/lib/db/manager-write";
import { properties, propertyImages } from "@/lib/db/schema";
import { imageBucket, placeholderPhoto, removeStoragePhotos } from "@/lib/property-storage";
import { managerId } from "@/lib/validation/manager-properties";
import { refreshProperties, writeManager, type ManagerResult } from "./manager-action";

const mime = z.enum(["image/jpeg", "image/png", "image/webp"]);
const signature = (bytes: Buffer, type: z.infer<typeof mime>) => type === "image/jpeg" ? bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
  : type === "image/png" ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  : bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
const photoRows = (tx: ManagerTx, propertyId: string) => tx.select().from(propertyImages).where(eq(propertyImages.propertyId, propertyId)).orderBy(asc(propertyImages.position), asc(propertyImages.id));

export async function uploadPropertyImage(propertyId: string, form: FormData): Promise<ManagerResult> {
  const owner = await requireManager();
  if (!managerId.safeParse(propertyId).success) return { error: "Invalid property." };
  const files = form.getAll("photo");
  const file = files[0];
  if (files.length !== 1 || !(file instanceof File) || file.size === 0 || file.size > 4 * 1024 * 1024) return { error: "Choose one image no larger than 4 MB." };
  const type = mime.safeParse(file.type);
  if (!type.success) return { error: "Choose a JPEG, PNG, or WebP image." };
  return writeManager(async () => {
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!signature(buffer, type.data)) throw new ManagerWriteError("The file does not match its image format.");
    const path = `${propertyId}/${randomUUID()}.${type.data.split("/")[1]}`;
    let uploaded = false;
    try {
      await getDb().transaction(async (tx) => {
        await lockProperty(tx, propertyId, owner.id);
        const photos = await photoRows(tx, propertyId);
        if (photos.length >= 8) throw new ManagerWriteError("Each property can have up to eight photos.");
        const bucket = imageBucket();
        const { error } = await bucket.upload(path, buffer, { contentType: type.data, upsert: false });
        if (error) throw new ManagerWriteError("The photo couldn’t be uploaded. Please try again.");
        uploaded = true;
        const { data: { publicUrl } } = bucket.getPublicUrl(path);
        await tx.insert(propertyImages).values({ propertyId, url: publicUrl, position: (photos.at(-1)?.position ?? -1) + 1 });
        if (!photos.length) await tx.update(properties).set({ coverImage: publicUrl }).where(eq(properties.id, propertyId));
      });
    } catch (err) {
      if (uploaded) await imageBucket().remove([path]).catch(() => undefined);
      throw err;
    }
    refreshProperties();
  });
}

export async function changePropertyImage(propertyId: string, imageId: string, operation: string): Promise<ManagerResult> {
  const owner = await requireManager();
  const op = z.enum(["cover", "remove", "up", "down"]).safeParse(operation);
  if (!op.success || ![propertyId, imageId].every((value) => managerId.safeParse(value).success)) return { error: "Invalid property photo or action." };
  return writeManager(async () => {
    await getDb().transaction(async (tx) => {
      const property = await lockProperty(tx, propertyId, owner.id);
      const photos = await photoRows(tx, propertyId);
      const index = photos.findIndex(({ id }) => id === imageId);
      const image = photos[index];
      if (!image) throw new ManagerWriteError("Photo not found for this property.");
      if (op.data === "cover") await tx.update(properties).set({ coverImage: image.url }).where(eq(properties.id, propertyId));
      else if (op.data === "remove") {
        await tx.delete(propertyImages).where(eq(propertyImages.id, image.id));
        if (property.coverImage === image.url) await tx.update(properties).set({ coverImage: photos.find(({ id }) => id !== image.id)?.url ?? placeholderPhoto }).where(eq(properties.id, propertyId));
        await removeStoragePhotos([image.url], propertyId);
      } else {
        const neighbor = photos[index + (op.data === "up" ? -1 : 1)];
        if (neighbor) {
          await tx.update(propertyImages).set({ position: neighbor.position }).where(eq(propertyImages.id, image.id));
          await tx.update(propertyImages).set({ position: image.position }).where(eq(propertyImages.id, neighbor.id));
        }
      }
    });
    refreshProperties();
  });
}
