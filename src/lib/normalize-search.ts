export function normalizeSearch(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 80).trimEnd();
}

export function words(query: string) {
  const normalized = normalizeSearch(query);
  return normalized ? normalized.split(" ") : [];
}

export function matchesSearch(query: string, ...values: (string | null)[]) {
  const columns = values.map((value) => value?.toLowerCase() ?? "");
  return words(query).every((word) => columns.some((value) => value.includes(word.toLowerCase())));
}
