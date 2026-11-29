export function unsplashPhoto(id: string) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=80`;
}

export const loginPhoto = unsplashPhoto("1600596542815-ffad4c1539a9");

export const placeholderPhoto = "/property-placeholder.svg";

export function storagePath(url: string, propertyId: string) {
  try {
    const target = new URL(url);
    if (target.origin !== new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin) return null;
    const match = /^\/storage\/v1\/object\/public\/property-images\/(.+)$/.exec(target.pathname);
    const key = match && decodeURIComponent(match[1]);
    return key && key.startsWith(`${propertyId}/`) && /^[\w/-]+\.(?:jpeg|png|webp)$/.test(key) ? key : null;
  } catch { return null; }
}
