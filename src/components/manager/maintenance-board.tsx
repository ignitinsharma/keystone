"use client";

import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, TouchSensor, closestCenter, pointerWithin, useDraggable, useDroppable, useSensor, useSensors, type KeyboardCoordinateGetter } from "@dnd-kit/core";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useOptimistic, useRef, useState, useTransition, type ReactNode } from "react";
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

function interactive(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("button, a, input, select, textarea, [role='menuitem']"));
}

class CardPointerSensor extends PointerSensor {
  static activators: typeof PointerSensor.activators = [{ eventName: "onPointerDown", handler: (event, options) =>
    event.nativeEvent.pointerType !== "touch" && !interactive(event.target) && PointerSensor.activators[0].handler(event, options) }];
}

const keyboardCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates, context }) => {
  const direction = ({ ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 } as Record<string, number>)[event.code];
  if (!direction || !context.collisionRect) return;
  const current = context.over?.id ?? context.active?.data.current?.status;
  const target = maintenanceStatuses[maintenanceStatuses.findIndex((status) => status === current) + direction];
  const rect = context.droppableRects.get(target);
  const active = context.collisionRect;
  if (rect) return { x: currentCoordinates.x + rect.left + (rect.width - active.width) / 2 - active.left, y: currentCoordinates.y + rect.top + (rect.height - active.height) / 2 - active.top };
};

export default function MaintenanceBoard({ cards, showAll, baseHref, allHref }: { cards: BoardCard[]; showAll: boolean; baseHref: string; allHref: string }) {
  const dndId = useId();
  const sensors = useSensors(useSensor(CardPointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }));
  const [activeId, setActiveId] = useState<string>();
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

  const activeCard = optimistic.find(({ id }) => id === activeId);
  return <DndContext id={dndId} sensors={sensors} collisionDetection={(args) => args.pointerCoordinates ? pointerWithin(args) : closestCenter(args)}
    onDragStart={({ active }) => setActiveId(String(active.id))} onDragCancel={() => setActiveId(undefined)} onDragEnd={({ active, over, activatorEvent }) => {
    setActiveId(undefined);
    const status = maintenanceStatuses.find((value) => value === over?.id);
    if (status) move(String(active.id), status, activatorEvent instanceof KeyboardEvent);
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
    <DragOverlay dropAnimation={null}>{activeCard && <article aria-hidden="true" className="cursor-grabbing space-y-2 rounded-lg border border-input bg-card p-4"><CardCopy card={activeCard} /><span className="inline-flex h-control-sm items-center text-sm">Move to</span></article>}</DragOverlay>
  </DndContext>;
}

function Column({ status, count, children }: { status: MaintenanceStatus; count: number; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return <section ref={setNodeRef} aria-label={statusLabels[status]} className={cn("min-h-48 min-w-0 snap-start space-y-4 rounded-lg border bg-muted p-4", isOver && "border-foreground")}>
    <h2 className="flex items-center justify-between gap-2 text-xl/7 font-semibold">{statusLabels[status]}<span className="text-sm text-muted-foreground tabular-nums">{count}</span></h2>
    {children}
  </section>;
}

function Card({ card, href, move }: { card: BoardCard; href: string; move: (id: string, status: MaintenanceStatus, focus: boolean) => void }) {
  const router = useRouter();
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, isDragging } = useDraggable({ id: card.id, data: { status: card.status }, attributes: { role: "group", roleDescription: "draggable maintenance request" } });
  return <article ref={(node) => { setNodeRef(node); setActivatorNodeRef(node); }} {...attributes} aria-label={card.title}
    onPointerDown={(event) => { if (!interactive(event.target)) listeners?.onPointerDown?.(event); }}
    onTouchStart={(event) => { if (!interactive(event.target)) listeners?.onTouchStart?.(event); }}
    onKeyDown={(event) => { if (event.target === event.currentTarget) {
      if (event.key === "Enter" && !isDragging) router.push(href, { scroll: false });
      else listeners?.onKeyDown?.(event);
    } }}
    onClick={(event) => { if (!interactive(event.target)) router.push(href, { scroll: false }); }}
    className={cn("touch-manipulation space-y-2 rounded-lg border bg-card p-4 hover:cursor-grab active:cursor-grabbing", isDragging && "border-dashed bg-canvas-active [&>*]:invisible")}>
    <CardCopy card={card} />
    <DropdownMenu><DropdownMenuTrigger id={`move-${card.id}`} render={<Button size="sm" variant="secondary" aria-label={`Move to another column: ${card.title}`} />}>Move to</DropdownMenuTrigger>
      <DropdownMenuContent>{maintenanceStatuses.filter((status) => status !== card.status).map((status) =>
        <DropdownMenuItem key={status} onClick={() => move(card.id, status, true)}>{statusLabels[status]}</DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  </article>;
}

function CardCopy({ card }: { card: BoardCard }) {
  return <><p className="break-words font-medium">{card.title}</p>
    <p className="break-words text-sm text-muted-foreground">{card.property} · {card.unit}</p>
    <div className="flex flex-wrap items-center gap-2"><StatusBadge status={card.priority} /><span className="text-xs text-muted-foreground">{card.age}</span></div></>;
}
