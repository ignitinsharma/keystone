import { unsplashPhoto } from "../../src/lib/property-photo";

const ids = [
  "1600596542815-ffad4c1539a9", "1600607687939-ce8a6c25118c", "1600607687920-4e2a09cf159d",
  "1560448204-e02f11c3d0e2", "1522708323590-d24dbb6b0267", "1564013799919-ab600027ffc6",
  "1570129477492-45c003edd2be", "1600566753086-00f18fb6b3ea", "1512917774080-9991f1c4c750",
  "1600210492486-724fe5c67fb0", "1600585154340-be6161a56a0c", "1616486338812-3dadae4b4ace",
];

export async function verifyPhotos() {
  const checked = await Promise.all(ids.map(async (id) => {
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
  }));
  const pool = checked.filter((url) => url !== null);
  if (pool.length < 3) throw new Error("Fewer than three Unsplash photos available.");

  return (positions: number[]) => {
    const preferred = positions.map((position) => checked[position]).filter((url) => url !== null);
    return [...new Set([...preferred, ...pool])].slice(0, Math.max(3, preferred.length));
  };
}
