import { and, ilike, or, type Column } from "drizzle-orm";
import { z } from "zod";

import { normalizeSearch, words } from "./normalize-search";

export const searchInput = z.string().catch("").transform(normalizeSearch);

export function searchColumns(query: string, first: Column, ...rest: Column[]) {
  return and(...words(query).map((word) => {
    const pattern = `%${word.replace(/[\\%_]/g, "\\$&")}%`;
    return or(...[first, ...rest].map((column) => ilike(column, pattern)));
  }));
}

export { matchesSearch } from "./normalize-search";
