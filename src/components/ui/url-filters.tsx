"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";
import { normalizeSearch } from "@/lib/normalize-search";
import { patchUrlParams } from "@/lib/url-filters";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Field } from "./field";
import { Input } from "./input";
import { NativeSelect } from "./native-select";
import { SearchField } from "./search-field";

type Values = Record<string, string>;
const FilterContext = createContext<{
  values: Values;
  update: (patch: Values) => void;
  clear: () => void;
  reset: number;
  pending: boolean;
} | null>(null);

export function useUrlFilters() {
  const context = useContext(FilterContext);
  if (!context) throw new Error("URL filters require a provider.");
  return context;
}

export function UrlFilters({ values, children }: { values: Values; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [reset, setReset] = useState(0);
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(values, (state, patch: Values) => ({ ...state, ...patch }));
  const inFlight = useRef<URLSearchParams | null>(null);
  useEffect(() => {
    if (!pending) inFlight.current = null;
  }, [pending, params]);

  function update(patch: Values) {
    const current = inFlight.current ?? params;
    const next = patchUrlParams(new URLSearchParams(current.toString()), patch);
    if (next.toString() === current.toString()) return;
    next.delete("page");
    inFlight.current = next;
    startTransition(() => {
      setOptimistic(patch);
      router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
    });
  }

  function clear() {
    setReset((version) => version + 1);
    update(Object.fromEntries(Object.keys(values).map((key) => [key, ""])));
  }

  return <FilterContext.Provider value={{ values: optimistic, pending, update, clear, reset }}>{children}</FilterContext.Provider>;
}

export function FilterResults({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = useUrlFilters();
  return <div aria-busy={pending} className={cn(pending && "opacity-60", className)}>{children}</div>;
}

export function ClearFilters({ label = "Clear filters" }: { label?: string }) {
  const { values, clear } = useUrlFilters();
  return Object.values(values).some(Boolean) ? <Button type="button" variant="ghost" onClick={clear}>{label}</Button> : null;
}

export function FilterSelect({ name, label, options, className }: {
  name: string; label: string; options: { value: string; label: string }[]; className?: string;
}) {
  const { values, update } = useUrlFilters();
  return <Field name={name} label={label}>{(attrs) => <NativeSelect {...attrs} className={className} value={values[name] ?? ""} onChange={(event) => update({ [name]: event.currentTarget.value })}>
    {options.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
  </NativeSelect>}</Field>;
}

export function FilterText({ name = "q", label, className, placeholder, max }: {
  name?: string; label: string; className?: string; placeholder?: string; max?: number;
}) {
  const { values, update, reset } = useUrlFilters();
  const applied = values[name] ?? "";
  const [previous, setPrevious] = useState({ applied, reset });
  const [draft, setDraft] = useState(applied);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const commitRef = useRef(update);
  useEffect(() => {
    commitRef.current = update;
  }, [update]);
  useEffect(() => () => clearTimeout(timer.current), [applied, reset]);

  if (previous.applied !== applied || previous.reset !== reset) {
    setPrevious({ applied, reset });
    setDraft(previous.reset === reset ? applied : "");
  }

  function commit(value: string) {
    clearTimeout(timer.current);
    if (max !== undefined && value && (!/^\d+$/.test(value) || Number(value) > max)) return;
    const next = name === "q" ? normalizeSearch(value) : value;
    setDraft(next);
    if (next !== applied) commitRef.current({ [name]: next });
  }

  const Control = name === "q" ? SearchField : Input;
  return <Field name={name} label={label}>{(attrs) => <Control {...attrs} className={className} inputMode={max === undefined ? undefined : "numeric"}
    maxLength={name === "q" ? 80 : String(max ?? "").length} placeholder={placeholder} value={draft}
    onChange={(event) => {
      const value = event.currentTarget.value;
      setDraft(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => commit(value), 300);
    }}
    onKeyDown={(event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commit(draft);
      }
    }}
  />}</Field>;
}
