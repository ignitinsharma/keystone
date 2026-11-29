import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:border-transparent disabled:bg-background disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-accent-strong text-primary-foreground hover:bg-primary-hover",
        secondary: "border border-input bg-card text-foreground hover:bg-background",
        ghost: "text-foreground hover:bg-background",
        destructive: "border border-input bg-card text-foreground hover:bg-background",
        confirm: "bg-destructive text-primary-foreground hover:bg-destructive/90",
      },
      size: {
        sm: "h-control-sm px-control-inset-sm",
        md: "h-control-md px-4",
        lg: "h-control-lg px-5 text-base",
        icon: "size-control-md",
        "icon-sm": "size-control-sm",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonStyle = VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ComponentProps<"button"> & ButtonStyle) {
  return <button data-slot="button" {...props} type={type} className={cn(buttonVariants({ variant, size }), className)} />;
}
