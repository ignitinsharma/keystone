import { searchInput } from "../search";
import { z } from "zod";
import { propertyTypes, sorts, type PropertyFilters } from "../public-properties";

const text = z.string().trim().min(1);
const integer = (min: number, max: number) => z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(min).max(max));

export function parsePropertyFilters(params: Record<string, string | string[] | undefined>): PropertyFilters {
  const minPrice = integer(0, 100_000_000).optional().catch(undefined).parse(params.minPrice);
  const maxPrice = integer(0, 100_000_000).optional().catch(undefined).parse(params.maxPrice);
  const price = minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice ? {} : { minPrice, maxPrice };
  return {
    city: text.max(80).optional().catch(undefined).parse(params.city),
    type: z.enum(propertyTypes).optional().catch(undefined).parse(params.type),
    q: searchInput.parse(params.q),
    beds: integer(0, 30).optional().catch(undefined).parse(params.beds),
    sort: z.enum(sorts).catch("newest").parse(params.sort),
    page: integer(1, 100_000).catch(1).parse(params.page),
    ...price,
  };
}
