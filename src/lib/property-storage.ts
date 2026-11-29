import "server-only";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { ManagerWriteError } from "@/lib/db/manager-write";

import { storagePath } from "./property-photo";
export { placeholderPhoto } from "./property-photo";
export function imageBucket() { return createAdminSupabase().storage.from("property-images"); }

export async function removeStoragePhotos(urls: string[], propertyId: string) {
  const paths = urls.map((url) => storagePath(url, propertyId)).filter((key): key is string => Boolean(key));
  if (paths.length) {
    const { error } = await imageBucket().remove(paths);
    if (error) throw new ManagerWriteError("Storage could not remove the photos. Please try again.");
  }
}
