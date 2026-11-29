"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function RowActions({ edit, children }: { edit: ReactNode; children: ReactNode }) {
  return <div className="ml-auto flex w-row-actions items-center justify-end gap-1">
    {edit}
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button size="sm" variant="secondary" />}>More</DropdownMenuTrigger>
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  </div>;
}
