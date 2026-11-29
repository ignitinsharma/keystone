import type { ComponentProps } from "react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export function Chip({ selected, className, ...props }: Omit<ComponentProps<typeof Button>, "size" | "variant"> & { selected: boolean }) {
  return <Button {...props} aria-pressed={selected} size="sm" variant="secondary" className={cn("rounded-sm", selected && "border-foreground bg-background", className)} />;
}
