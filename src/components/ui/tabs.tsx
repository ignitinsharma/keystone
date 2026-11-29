"use client";

import { Tabs as Primitive } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

export const Tabs = Primitive.Root;
export const TabsContent = Primitive.Panel;

export function TabsList({ className, ...props }: Primitive.List.Props) {
  return <Primitive.List {...props} className={cn("flex flex-wrap gap-x-6 border-b", typeof className === "string" && className)} />;
}

export function TabsTrigger({ className, ...props }: Primitive.Tab.Props) {
  return <Primitive.Tab {...props} className={cn("tab-control", typeof className === "string" && className)} />;
}
