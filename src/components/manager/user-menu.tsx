"use client";

import { ChevronDown, LogOut } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/actions/auth";

export function UserMenu({ name }: { name: string }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" disabled={pending} className="max-w-44 gap-1 px-2" />}>
          <span className="truncate">{pending ? "Signing out…" : name}</span><ChevronDown aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => {
            setError("");
            startTransition(async () => setError((await signOut()).error));
          }}><LogOut aria-hidden="true" /> Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {error && <p role="alert" className="text-xs text-muted-foreground">{error}</p>}
    </div>
  );
}
