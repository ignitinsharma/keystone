import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonVariants, type ButtonStyle } from "./button";
import { cn } from "@/lib/utils";

export function LinkButton({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonStyle) {
  return <Link {...props} data-slot="link-button" className={cn(buttonVariants({ variant, size }), className)} />;
}
