import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} data-slot="input" className={cn("control control-height px-4", className)} />;
}
