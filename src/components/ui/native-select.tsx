import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return <div className="relative min-w-0">
    <select {...props} data-slot="native-select" className={cn("control control-height px-4", className)} />
    <ChevronDown data-slot="select-chevron" aria-hidden="true" />
  </div>;
}
