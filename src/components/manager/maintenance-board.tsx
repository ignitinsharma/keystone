"use client";

import { DndContext, PointerSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import Link from "next/link";
import { useId, useLayoutEffect, useOptimistic, useRef, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { moveRequest } from "@/lib/actions/manager-maintenance";
import { statusLabels } from "@/lib/manager-status";
import { maintenanceStatuses, type MaintenanceStatus, type Priority } from "@/lib/status";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

export type BoardCard = { id: string; title: string; property: string; unit: string; priority: Priority; status: MaintenanceStatus; age: string; completed: number };
type Move = { id: string; status: MaintenanceStatus; completed: number };

export default function MaintenanceBoard({ cards, showAll, baseHref, allHref }: { cards: BoardCard[]; showAll: boolean; baseHref: string; allHref: string }) {
  const dndId = useId();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const busy = useRef(new Set<string>());
  const restoreFocus = useRef<string>(null);
  const [pending, start] = useTransition();
  const [optimistic, apply] = useOptimistic(cards, (previous, move: Move) => previous.map((card) => card.id === move.id ? { ...card, ...move } : card));

  useLayoutEffect(() => {
    if (!restoreFocus.current) return;
    const button = document.getElementById(`move-${restoreFocus.current}`);
    if (document.activeElement === document.body) button?.focus();
    if (!pending) restoreFocus.current = null;
  }, [optimistic, pending]);

  function move(id: string, status: MaintenanceStatus, focus = false) {
    if (busy.current.has(id) || optimistic.find((card) => card.id === id)?.status === status) return;
    if (focus) restoreFocus.current = id;
    busy.current.add(id);
    start(async () => {
      apply({ id, status, completed: status === "done" ? Date.now() : 0 });
      try {
        const result = await moveRequest(id, status);
        if (!result.ok) toast.error(result.error ?? "Couldn’t move this request.");
        else toast.success(`Moved to ${statusLabels[status]}.`);
      } catch { toast.error("Couldn’t move this request. Please try again."); }
      finally { busy.current.delete(id); }
    });
  }

  return <DndContext id={dndId} sensors={sensors} collisionDetection={pointerWithin} onDragEnd={({ active, over }) => {
    const status = maintenanceStatuses.find((value) => value === over?.id);
    if (status) move(String(active.id), status);
  }}>
    <div className="grid snap-x snap-mandatory auto-cols-[minmax(75%,1fr)] grid-flow-col gap-4 overflow-x-auto pb-4 lg:grid-flow-row lg:grid-cols-3 lg:overflow-visible">
      {maintenanceStatuses.map((status) => {
        const rows = optimistic.filter((card) => card.status === status);
        const visible = status === "done" ? rows.toSorted((a, b) => b.completed - a.completed).slice(0, showAll ? undefined : 20) : rows;
        return <Column key={status} status={status} count={rows.length}>
          {visible.map((card) => <Card key={card.id} card={card} href={`${baseHref}${baseHref.includes("?") ? "&" : "?"}request=${card.id}`} move={move} />)}
          {!visible.length && <p className="text-sm text-muted-foreground">No {statusLabels[status].toLowerCase()} requests.</p>}
          {status === "done" && rows.length > 20 && <Link href={allHref} className="text-sm font-medium underline">{showAll ? "Show latest 20" : "Show all"}</Link>}
        </Column>;
      })}
    </div>
  </DndContext>;
}

function Column({ status, count, children }: { status: MaintenanceStatus; count: number; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return <section ref={setNodeRef} aria-label={statusLabels[status]} className={cn("min-h-48 min-w-0 snap-start space-y-4 rounded-xl border bg-muted p-4", isOver && "ring-2 ring-ring")}>
    <h2 className="flex items-center justify-between gap-2 text-xl/7 font-semibold">{statusLabels[status]}<span className="rounded-full bg-card px-2 text-sm tabular-nums">{count}</span></h2>
    {children}
  </section>;
}

function Card({ card, href, move }: { card: BoardCard; href: string; move: (id: string, status: MaintenanceStatus, focus: boolean) => void }) {
  const { setNodeRef, setActivatorNodeRef, listeners, transform, isDragging } = useDraggable({ id: card.id });
  return <article ref={setNodeRef} style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
    className={cn("relative space-y-2 rounded-xl border bg-card p-4", isDragging && "z-20")}>
    <div className="flex items-start justify-between gap-2">
      <Link href={href} scroll={false} className="min-w-0 break-words font-semibold hover:underline">{card.title}</Link>
      <span ref={setActivatorNodeRef} {...listeners} aria-hidden="true" className="shrink-0 touch-none cursor-grab text-muted-foreground"><GripVertical className="size-5" /></span>
    </div>
    <p className="break-words text-sm text-muted-foreground">{card.property} · {card.unit}</p>
    <div className="flex flex-wrap items-center gap-2"><StatusBadge status={card.priority} /><span className="text-xs text-muted-foreground">{card.age}</span></div>
    <DropdownMenu><DropdownMenuTrigger id={`move-${card.id}`} render={<Button size="sm" variant="secondary" aria-label={`Move to another column: ${card.title}`} />}>Move to</DropdownMenuTrigger>
      <DropdownMenuContent>{maintenanceStatuses.filter((status) => status !== card.status).map((status) =>
        <DropdownMenuItem key={status} onClick={() => move(card.id, status, true)}>{statusLabels[status]}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  </article>;
}
