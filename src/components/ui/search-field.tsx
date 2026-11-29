import { Search } from "lucide-react";
import type { ComponentProps } from "react";
import { Input } from "./input";
import { cn } from "@/lib/utils";

export function SearchField({ className, ...props }: Omit<ComponentProps<typeof Input>, "type">) {
  return <div className="relative min-w-0">
    <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    <Input {...props} type="search" className={cn("pl-9", className)} />
  </div>;
}
