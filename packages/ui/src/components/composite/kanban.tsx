"use client";

/**
 * Kanban — Sütunlu kart panosu (Greetside mutfak/sipariş panosu, iş takibi).
 *
 * - `value`: `Record<sütunId, kartId[]>` + `defaultValue` + `onValueChange`; değişiklik
 *   yalnız bırakışta ve pano gerçekten değiştiyse bildirilir (`onCardMove` ayrıca).
 * - İşaretçi: fare/kalemle karttan, dokunmada tutamaçtan sürükleyin; sütun, işaretçinin
 *   yatay konumuna; sıra, kartların orta noktalarına göre belirlenir.
 * - Klavye (WAI-ARIA / dnd-kit deseni): tutamaçta Boşluk/Enter tutar; Yukarı/Aşağı sütun
 *   içinde, Sol/Sağ sütunlar arasında taşır (RTL'de yön ters), Boşluk/Enter bırakır,
 *   Escape iptal eder. Her adım canlı bölgeden duyurulur; sütun değişince odak korunur.
 * - Sütun başlığında kart sayısı; `limit` (WIP) verilirse "n / limit" rozeti — sınırda
 *   uyarı, aşınca tehlike tonu. `enforceLimits` dolu sütuna taşımayı engeller.
 * - `renderCard`, `renderColumnHeader`, kart ekleme yuvası (`renderAddCard` / `onAddCard`).
 */
import * as React from "react";
import { GripVertical, Plus } from "lucide-react";

import { cn, logicalArrowKey } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { kanbanMessages } from "@/lib/dict/kanban";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import {
  dropIndexFromMidpoints,
  isFromNestedInteractive,
} from "@/components/composite/sortable-list";

export type KanbanValue = Record<string, string[]>;

export interface KanbanColumn {
  id: string;
  title: string;
  /** WIP sınırı. */
  limit?: number;
  /** Başlık altı kısa açıklama. */
  description?: React.ReactNode;
}

export interface KanbanCard {
  id: string;
  /** Erişilebilir ad ve duyurularda kullanılan düz metin. */
  label: string;
  /** Kart içeriği; verilmezse `label` (`renderCard` önceliklidir). */
  content?: React.ReactNode;
  disabled?: boolean;
}

export interface KanbanCardState {
  columnId: string;
  index: number;
  dragging: boolean;
  disabled: boolean;
}

/* ----------------------------------------------------------------------------
 * Saf yardımcılar
 * --------------------------------------------------------------------------*/

/** Kartı panodan çıkarıp `toColumn` sütununda `toIndex` konumuna yerleştirir (yeni pano). */
export function moveKanbanCard(
  board: KanbanValue,
  cardId: string,
  toColumn: string,
  toIndex: number
): KanbanValue {
  const next: KanbanValue = {};
  for (const [col, ids] of Object.entries(board)) next[col] = ids.filter((id) => id !== cardId);
  const target = next[toColumn] ?? [];
  const index = Math.max(0, Math.min(toIndex, target.length));
  next[toColumn] = [...target.slice(0, index), cardId, ...target.slice(index)];
  return next;
}

/** Kartın konumu: sütun kimliği + indeks (yoksa null). */
export function findKanbanCard(
  board: KanbanValue,
  cardId: string
): { columnId: string; index: number } | null {
  for (const [columnId, ids] of Object.entries(board)) {
    const index = ids.indexOf(cardId);
    if (index >= 0) return { columnId, index };
  }
  return null;
}

/** Sütun geometrisi + işaretçi → hedef sütun (yatay olarak en yakın) ve indeks. */
export function kanbanDropTarget(
  columns: ReadonlyArray<{ id: string; left: number; right: number; cardMidpoints: number[] }>,
  x: number,
  y: number
): { columnId: string; index: number } | null {
  if (columns.length === 0) return null;
  let best = columns[0]!;
  let bestDistance = Infinity;
  for (const col of columns) {
    const distance = x < col.left ? col.left - x : x > col.right ? x - col.right : 0;
    if (distance < bestDistance) {
      best = col;
      bestDistance = distance;
    }
  }
  return { columnId: best.id, index: dropIndexFromMidpoints(best.cardMidpoints, y) };
}

function resolveBoard(board: KanbanValue, columns: KanbanColumn[], cardIds: Set<string>): KanbanValue {
  const seen = new Set<string>();
  const out: KanbanValue = {};
  for (const col of columns) {
    out[col.id] = (board[col.id] ?? []).filter((id) => {
      if (!cardIds.has(id) || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }
  return out;
}

const boardKey = (board: KanbanValue) =>
  Object.entries(board)
    .map(([col, ids]) => `${col}:${ids.join(",")}`)
    .join("|");

const DRAG_THRESHOLD = 4;

/* ----------------------------------------------------------------------------
 * Bileşen
 * --------------------------------------------------------------------------*/

export interface KanbanProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  columns: KanbanColumn[];
  cards: KanbanCard[];
  value?: KanbanValue;
  defaultValue?: KanbanValue;
  onValueChange?: (board: KanbanValue) => void;
  /** Bırakışta kart taşındıysa (sütun ve/veya sıra). */
  onCardMove?: (move: { cardId: string; from: string; to: string; index: number }) => void;
  renderCard?: (card: KanbanCard, state: KanbanCardState) => React.ReactNode;
  /** Başlık sağındaki sayaç yerine/yanında özel içerik. */
  renderColumnHeader?: (column: KanbanColumn, count: number) => React.ReactNode;
  /** Sütun altındaki kart ekleme yuvası (özel). */
  renderAddCard?: (column: KanbanColumn) => React.ReactNode;
  /** Verilirse her sütunda "Kart ekle" düğmesi. */
  onAddCard?: (columnId: string) => void;
  addCardLabel?: string;
  /** Dolu (WIP sınırına ulaşmış) sütuna taşımayı engelle. */
  enforceLimits?: boolean;
  /** Tutamaç görseli yuvası. */
  handle?: React.ReactNode;
  disabled?: boolean;
  columnClassName?: string;
}

interface KanbanDrag {
  id: string;
  mode: "keyboard" | "pointer";
  origin: KanbanValue;
}

const Kanban = React.forwardRef<HTMLDivElement, KanbanProps>(
  (
    {
      columns,
      cards,
      value,
      defaultValue,
      onValueChange,
      onCardMove,
      renderCard,
      renderColumnHeader,
      renderAddCard,
      onAddCard,
      addCardLabel,
      enforceLimits = false,
      handle,
      disabled = false,
      columnClassName,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ kanban: kanbanMessages });
    const uid = React.useId();
    const instructionsId = `${uid}-instructions`;
    const cardById = React.useMemo(() => new Map(cards.map((card) => [card.id, card])), [cards]);
    const cardIds = React.useMemo(() => new Set(cards.map((card) => card.id)), [cards]);
    const columnById = React.useMemo(() => new Map(columns.map((col) => [col.id, col])), [columns]);

    const [board, setBoard] = useControllableState<KanbanValue>({
      value,
      defaultValue: defaultValue ?? Object.fromEntries(columns.map((col) => [col.id, []])),
      onValueChange,
    });
    const resolved = React.useMemo(() => resolveBoard(board, columns, cardIds), [board, columns, cardIds]);

    const [drag, setDrag] = React.useState<KanbanDrag | null>(null);
    const [preview, setPreview] = React.useState<KanbanValue | null>(null);
    const [announcement, setAnnouncement] = React.useState("");
    const display = preview ?? resolved;

    const dragRef = React.useRef(drag);
    dragRef.current = drag;
    const displayRef = React.useRef(display);
    displayRef.current = display;

    const handles = React.useRef(new Map<string, HTMLButtonElement>());
    const cardEls = React.useRef(new Map<string, HTMLLIElement>());
    const columnEls = React.useRef(new Map<string, HTMLElement>());

    const labelOf = (id: string) => cardById.get(id)?.label ?? id;
    const titleOf = (id: string) => columnById.get(id)?.title ?? id;
    const isFull = (columnId: string, b: KanbanValue, cardId: string) => {
      const limit = columnById.get(columnId)?.limit;
      if (!enforceLimits || limit === undefined) return false;
      const ids = b[columnId] ?? [];
      return ids.filter((id) => id !== cardId).length >= limit;
    };

    const start = (id: string, mode: KanbanDrag["mode"]) => {
      const origin = displayRef.current;
      const session = { id, mode, origin };
      dragRef.current = session;
      setDrag(session);
      setPreview(origin);
      const pos = findKanbanCard(origin, id);
      if (pos) {
        setAnnouncement(
          m.kanban.picked(labelOf(id), titleOf(pos.columnId), pos.index + 1, origin[pos.columnId]!.length)
        );
      }
    };

    const moveTo = (columnId: string, index: number) => {
      const session = dragRef.current;
      if (!session) return;
      const current = displayRef.current;
      const pos = findKanbanCard(current, session.id);
      if (!pos) return;
      if (pos.columnId !== columnId && isFull(columnId, current, session.id)) {
        setAnnouncement(m.kanban.full(titleOf(columnId)));
        return;
      }
      const targetLength = (current[columnId] ?? []).filter((id) => id !== session.id).length;
      const to = Math.max(0, Math.min(index, targetLength));
      if (pos.columnId === columnId && pos.index === to) return;
      const next = moveKanbanCard(current, session.id, columnId, to);
      displayRef.current = next;
      setPreview(next);
      setAnnouncement(m.kanban.moved(labelOf(session.id), titleOf(columnId), to + 1, next[columnId]!.length));
    };

    const drop = () => {
      const session = dragRef.current;
      if (!session) return;
      const final = displayRef.current;
      dragRef.current = null;
      setDrag(null);
      setPreview(null);
      const to = findKanbanCard(final, session.id);
      const from = findKanbanCard(session.origin, session.id);
      if (to) {
        setAnnouncement(
          m.kanban.dropped(labelOf(session.id), titleOf(to.columnId), to.index + 1, final[to.columnId]!.length)
        );
      }
      if (boardKey(final) !== boardKey(session.origin)) {
        setBoard(final);
        if (to && from) onCardMove?.({ cardId: session.id, from: from.columnId, to: to.columnId, index: to.index });
      }
    };

    const cancel = () => {
      const session = dragRef.current;
      if (!session) return;
      dragRef.current = null;
      setDrag(null);
      setPreview(null);
      const from = findKanbanCard(session.origin, session.id);
      setAnnouncement(m.kanban.cancelled(labelOf(session.id), from ? titleOf(from.columnId) : ""));
    };

    // Sütun değişince kart yeniden bağlanır: odağı tutamaca geri ver
    React.useLayoutEffect(() => {
      if (drag?.mode !== "keyboard") return;
      const el = handles.current.get(drag.id);
      if (el && document.activeElement !== el) el.focus();
    }, [drag, display]);

    const onHandleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
      if (event.nativeEvent.isComposing) return;
      const session = dragRef.current;
      if (!session) {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          start(id, "keyboard");
        }
        return;
      }
      if (session.id !== id) return;
      const pos = findKanbanCard(displayRef.current, id);
      if (!pos) return;
      const colIndex = columns.findIndex((col) => col.id === pos.columnId);
      const key = logicalArrowKey(event.key, event.currentTarget);
      switch (key) {
        case " ":
        case "Enter":
          event.preventDefault();
          drop();
          break;
        case "Escape":
          event.preventDefault();
          cancel();
          break;
        case "ArrowUp":
          event.preventDefault();
          moveTo(pos.columnId, pos.index - 1);
          break;
        case "ArrowDown":
          event.preventDefault();
          moveTo(pos.columnId, pos.index + 1);
          break;
        case "ArrowLeft":
        case "ArrowRight": {
          event.preventDefault();
          const step = key === "ArrowRight" ? 1 : -1;
          const target = columns[colIndex + step];
          if (target) moveTo(target.id, pos.index);
          break;
        }
        case "Tab":
          drop();
          break;
        default:
          break;
      }
    };

    const onCardPointerDown = (event: React.PointerEvent<HTMLLIElement>, id: string) => {
      if (event.button !== 0 || dragRef.current) return;
      if (disabled || cardById.get(id)?.disabled) return;
      const handleEl = handles.current.get(id) ?? null;
      if (isFromNestedInteractive(event.target, handleEl)) return;
      if (event.pointerType === "touch" && !(event.target instanceof Node && handleEl?.contains(event.target))) return;
      const startX = event.clientX;
      const startY = event.clientY;
      let started = false;

      const onMove = (e: PointerEvent) => {
        if (!started) {
          if (Math.hypot(e.clientX - startX, e.clientY - startY) < DRAG_THRESHOLD) return;
          started = true;
          start(id, "pointer");
        }
        e.preventDefault();
        const geometry = columns.map((col) => {
          const rect = columnEls.current.get(col.id)?.getBoundingClientRect();
          return {
            id: col.id,
            left: rect?.left ?? 0,
            right: rect?.right ?? 0,
            cardMidpoints: (displayRef.current[col.id] ?? [])
              .filter((other) => other !== id)
              .map((other) => {
                const r = cardEls.current.get(other)?.getBoundingClientRect();
                return r ? r.top + r.height / 2 : 0;
              }),
          };
        });
        const target = kanbanDropTarget(geometry, e.clientX, e.clientY);
        if (target) moveTo(target.columnId, target.index);
      };
      const cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
      };
      const onUp = () => {
        cleanup();
        if (started) drop();
      };
      const onCancel = () => {
        cleanup();
        if (started) cancel();
      };
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
    };

    return (
      <div ref={ref} className={cn("relative", className)} {...props}>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {columns.map((column) => {
            const ids = display[column.id] ?? [];
            const count = ids.length;
            const titleId = `${uid}-col-${column.id}`;
            const limit = column.limit;
            const over = limit !== undefined && count > limit;
            const atLimit = limit !== undefined && count === limit;
            const countLabel =
              limit !== undefined
                ? `${m.kanban.limit(count, limit)}${over ? `, ${m.kanban.overLimit}` : ""}`
                : m.kanban.count(count);
            return (
              <section
                key={column.id}
                ref={(el) => {
                  if (el) columnEls.current.set(column.id, el);
                  else columnEls.current.delete(column.id);
                }}
                aria-labelledby={titleId}
                data-kanban-column={column.id}
                className={cn(
                  "flex w-72 shrink-0 flex-col gap-3 rounded-xl border bg-muted/40 p-3",
                  over && "border-destructive/60",
                  columnClassName
                )}
              >
                <header className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 id={titleId} className="truncate text-sm font-semibold text-foreground">
                      {column.title}
                    </h3>
                    {column.description ? (
                      <p className="text-xs text-muted-foreground">{column.description}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {renderColumnHeader?.(column, count)}
                    <span
                      aria-label={countLabel}
                      role="img"
                      className={cn(
                        "inline-flex min-w-6 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                        over
                          ? "bg-destructive/15 text-destructive"
                          : atLimit
                            ? "bg-warning/15 text-warning"
                            : "bg-secondary text-secondary-foreground"
                      )}
                    >
                      {limit !== undefined ? `${count}/${limit}` : count}
                    </span>
                  </div>
                </header>
                <div className="relative flex min-h-16 flex-1 flex-col">
                <ul aria-labelledby={titleId} className="flex flex-1 flex-col gap-2">
                  {ids.map((id, index) => {
                    const card = cardById.get(id);
                    if (!card) return null;
                    const cardDisabled = disabled || card.disabled === true;
                    const dragging = drag?.id === id;
                    return (
                      <li
                        key={id}
                        ref={(el) => {
                          if (el) cardEls.current.set(id, el);
                          else cardEls.current.delete(id);
                        }}
                        data-kanban-card={id}
                        data-dragging={dragging || undefined}
                        onPointerDown={(event) => onCardPointerDown(event, id)}
                        className={cn(
                          "flex items-start gap-2 rounded-lg border bg-card p-2 text-sm text-card-foreground shadow-sm motion-safe:transition-shadow motion-safe:duration-base motion-safe:ease-standard",
                          !cardDisabled && "cursor-grab select-none",
                          dragging && "relative z-raised cursor-grabbing shadow-lg ring-2 ring-primary",
                          cardDisabled && "opacity-60"
                        )}
                      >
                        <button
                          type="button"
                          ref={(el) => {
                            if (el) handles.current.set(id, el);
                            else handles.current.delete(id);
                          }}
                          aria-roledescription={m.kanban.roleDescription}
                          aria-describedby={instructionsId}
                          aria-pressed={dragging ? true : undefined}
                          aria-label={m.kanban.card(card.label)}
                          disabled={cardDisabled}
                          onKeyDown={(event) => onHandleKeyDown(event, id)}
                          className="flex size-7 shrink-0 touch-none items-center justify-center rounded-md text-muted-foreground ring-offset-background pointer-coarse:min-h-11 pointer-coarse:min-w-11 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:bg-primary/10 aria-pressed:text-primary"
                        >
                          {handle ?? <Icon as={GripVertical} size="sm" />}
                        </button>
                        <div className="min-w-0 flex-1 self-center">
                          {renderCard
                            ? renderCard(card, { columnId: column.id, index, dragging, disabled: cardDisabled })
                            : (card.content ?? card.label)}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {count === 0 ? (
                  <p className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
                    {m.kanban.empty}
                  </p>
                ) : null}
                </div>
                {renderAddCard ? (
                  renderAddCard(column)
                ) : onAddCard ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={disabled}
                    onClick={() => onAddCard(column.id)}
                    className="justify-start text-muted-foreground"
                  >
                    <Icon as={Plus} size="sm" />
                    {addCardLabel ?? m.kanban.addCard}
                  </Button>
                ) : null}
              </section>
            );
          })}
        </div>
        <p id={instructionsId} hidden>
          {m.kanban.instructions}
        </p>
        <div role="status" aria-live="assertive" aria-atomic="true" className="sr-only">
          {announcement}
        </div>
      </div>
    );
  }
);
Kanban.displayName = "Kanban";

export { Kanban };
