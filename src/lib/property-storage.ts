import "server-only";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { ManagerWriteError } from "@/lib/db/manager-write";

export const placeholderPhoto = "/property-placeholder.svg";
export function imageBucket() { return createAdminSupabase().storage.from("property-images"); }

export function storagePath(url: string, propertyId: string) {
  try {
    const target = new URL(url);
    if (target.origin !== new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin) return null;
    const match = /^\/storage\/v1\/object\/public\/property-images\/(.+)$/.exec(target.pathname);
    const key = match && decodeURIComponent(match[1]);
    return key && key.startsWith(`${propertyId}/`) && /^[\w/-]+\.(?:jpeg|png|webp)$/.test(key) ? key : null;
  } catch { return null; }
}

export async function removeStoragePhotos(urls: string[], propertyId: string) {
  const paths = urls.map((url) => storagePath(url, propertyId)).filter((key): key is string => Boolean(key));
  if (paths.length) {
    const { error } = await imageBucket().remove(paths);
    if (error) throw new ManagerWriteError("Storage could not remove the photos. Please try again.");
  }
}
