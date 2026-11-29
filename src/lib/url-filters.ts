type Params = Record<string, string | string[] | undefined>;

export function patchUrlParams(params: URLSearchParams, patch: Record<string, string | undefined>) {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(patch)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  return next;
}

export function filterHref(path: string, params: Params, patch: Record<string, string | undefined>) {
  const original = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") original.set(key, value);
    else for (const item of value ?? []) original.append(key, item);
  }
  const next = patchUrlParams(original, patch);
  return next.size ? `${path}?${next}` : path;
}
