import { unsplashPhoto } from "../../src/lib/property-photo";

// From Unsplash searches for apartment interiors, studio apartments, house exteriors,
// garden houses, villas, bedrooms, living rooms, and kitchens. First image is the cover.
const galleries: Record<string, string[]> = {
  "cedar-court": ["1757524503555-b62633f47670", "1615874959474-d609969a20ed", "1600489000022-c2086d79f9d4"],
  "fern-house": ["1570129477492-45c003edd2be", "1772797583328-f83bc3f94f80", "1758240689297-d8613ca753f3"],
  "harbour-nook": ["1522708323590-d24dbb6b0267", "1757417983938-2c2a931d41aa", "1768486143865-342d8cc12c90"],
  "palm-gate-residences": ["1502672260266-1c1ef2d93688", "1616594039964-ae9021a400a0", "1617228069096-4638a7ffc906"],
  "gulmohar-steps": ["1583847268964-b28dc8f51f92", "1781572725438-ac8c41476752", "1773579223066-4b54a17ec8cc"],
  "juniper-rooms": ["1758060215425-303300b1c7e2", "1763827513396-5917fc6c84f3", "1484154218962-a197022b5858"],
  "aravalli-terrace": ["1631679706909-1844bbd07221", "1522771739844-6a9f6d5f14af", "1773579305267-8d75e0af5be4"],
  "neem-lane-villas": ["1580587771525-78b9dba3b914", "1618220179428-22790b461013", "1616486029423-aaa4789e8c9a", "1759239572496-4ec13e7643d6"],
  "rose-garden-row": ["1598714805247-5dd440d87124", "1774199679021-db3b421867c3", "1565538810643-b5bdb714032a"],
  "deccan-light-studios": ["1702014862053-946a122b920d", "1766245456897-5c86726d084d", "1585128792103-0b591f96512e"],
  "banyan-ridge": ["1616047006789-b7af5afb8c20", "1505693416388-ac5ce068fe85", "1628797285815-453c1d0d21e3"],
  "casa-mandovi": ["1613977257365-aaae5a9817ff", "1598928506311-c55ded91a20c", "1595526114035-0d45ed16cfbf", "1688653802629-5360086bf632"],
};

async function verifyPhoto(id: string) {
  const url = unsplashPhoto(id);
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    await response.body?.cancel();
    if (response.status === 200 && response.headers.get("content-type")?.startsWith("image/")) return url;
  } catch {
    // Drop unreachable images as well as invalid responses.
  }
  console.warn(`Dropped Unsplash URL: ${url}`);
  return null;
}

export async function verifyPhotos(slugs: string[]) {
  const seen = new Set<string>();
  const bySlug = new Map<string, string[]>();

  for (const slug of slugs) {
    const ids = galleries[slug];
    if (!ids || ids.length < 3) throw new Error(`Missing seed gallery for ${slug}.`);
    for (const id of ids) {
      if (seen.has(id)) throw new Error(`Duplicate seed photo: ${id}`);
      seen.add(id);
    }

    const images = (await Promise.all(ids.map(verifyPhoto))).filter((url) => url !== null);
    if (images.length < 3) throw new Error(`Fewer than three verified seed photos for ${slug}.`);
    bySlug.set(slug, images);
  }

  return bySlug;
}
