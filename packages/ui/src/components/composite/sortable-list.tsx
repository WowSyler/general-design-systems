"use client";

/**
 * SortableList — Bağımlılıksız, dikey yeniden sıralanabilir liste.
 *
 * - İşaretçi: fare/kalemle satırdan ya da tutamaçtan, dokunmada yalnız tutamaçtan sürükleyin; 4 px eşiği
 *   aşılınca sürükleme başlar, diğer satırların orta noktalarına göre yer değiştirir.
 *   Satır içindeki diğer etkileşimli öğeler (düğme, bağlantı, giriş) sürüklemeyi başlatmaz.
 * - Klavye (WAI-ARIA / dnd-kit deseni): tutamaçta Boşluk/Enter tutar, Yukarı/Aşağı
 *   (ve Home/End) taşır, Boşluk/Enter bırakır, Escape iptal eder; Tab bırakır.
 *   Her adım `role="status"` canlı bölgesinden duyurulur.
 * - `value` (kimlik sırası) + `defaultValue` + `onValueChange(yeniSıra)`; değişiklik
 *   yalnız bırakışta ve sıra gerçekten değiştiyse bildirilir.
 * - `handle` tutamaç görseli yuvası, `renderItem` satır içeriği, `disabled` öğe/liste.
 */
import * as React from "react";
import { GripVertical } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessages } from "@/lib/i18n";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Icon } from "@/components/ui/icon";

/* ----------------------------------------------------------------------------
 * Saf yardımcılar (Kanban da kullanır)
 * --------------------------------------------------------------------------*/

/** Diziden `from` konumundaki öğeyi `to` konumuna taşır (yeni dizi). */
export function arrayMove<T>(list: readonly T[], from: number, to: number): T[] {
  const next = list.slice();
  if (from < 0 || from >= next.length) return next;
  const [item] = next.splice(from, 1);
  const target = Math.max(0, Math.min(to, next.length));
  next.splice(target, 0, item as T);
  return next;
}

/**
 * Sürüklenen öğe hariç diğer öğelerin orta noktalarına (artan sırada) göre hedef
 * indeksi bulur: işaretçinin geçtiği orta nokta sayısı.
 */
export function dropIndexFromMidpoints(midpoints: readonly number[], pointer: number): number {
  let index = 0;
  for (const mid of midpoints) if (pointer > mid) index += 1;
  return index;
}

/** Sırayı öğe listesiyle eşitler: bilinmeyen kimlikleri atar, eksikleri sona ekler. */
export function resolveOrder(order: readonly string[], ids: readonly string[]): string[] {
  const known = new Set(ids);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of order) {
    if (known.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  for (const id of ids) if (!seen.has(id)) out.push(id);
  return out;
}

const INTERACTIVE = "button, a, input, textarea, select, [role='button'], [contenteditable='true']";

/** İşaretçi olayı satır içindeki başka bir etkileşimli öğeden mi geldi? (tutamaç hariç) */
export function isFromNestedInteractive(target: EventTarget | null, handle: Element | null): boolean {
  if (!(target instanceof Element)) return false;
  const hit = target.closest(INTERACTIVE);
  return hit !== null && hit !== handle;
}

const DRAG_THRESHOLD = 4;

/* ----------------------------------------------------------------------------
 * Bileşen
 * --------------------------------------------------------------------------*/

export interface SortableListItem {
  id: string;
  /** Erişilebilir ad ve duyurularda kullanılan düz metin. */
  label: string;
  /** Satır içeriği; verilmezse `label` gösterilir (`renderItem` önceliklidir). */
  content?: React.ReactNode;
  /** Bu öğe taşınamaz (diğerleri etrafından geçebilir). */
  disabled?: boolean;
}

export interface SortableItemState {
  index: number;
  dragging: boolean;
  disabled: boolean;
}

export interface SortableListProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  items: SortableListItem[];
  /** Kontrollü kimlik sırası. */
  value?: string[];
  /** Kontrolsüz başlangıç sırası; varsayılan `items` sırası. */
  defaultValue?: string[];
  /** Bırakışta, sıra değiştiyse yeni kimlik sırası. */
  onValueChange?: (order: string[]) => void;
  /** Satır içeriği. */
  renderItem?: (item: SortableListItem, state: SortableItemState) => React.ReactNode;
  /** Tutamaç görseli (varsayılan: tutma ikonu). */
  handle?: React.ReactNode;
  /** Tüm listeyi kilitler. */
  disabled?: boolean;
  /** Satır sınıfı. */
  itemClassName?: string;
}

interface DragSession {
  id: string;
  mode: "keyboard" | "pointer";
  origin: string[];
}

const SortableList = React.forwardRef<HTMLDivElement, SortableListProps>(
  (
    {
      items,
      value,
      defaultValue,
      onValueChange,
      renderItem,
      handle,
      disabled = false,
      itemClassName,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      ...props
    },
    ref
  ) => {
    const m = useDsMessages();
    const uid = React.useId();
    const instructionsId = `${uid}-instructions`;
    const ids = React.useMemo(() => items.map((item) => item.id), [items]);
    const byId = React.useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

    const [order, setOrder] = useControllableState<string[]>({
      value,
      defaultValue: defaultValue ?? ids,
      onValueChange,
    });
    const resolved = React.useMemo(() => resolveOrder(order, ids), [order, ids]);

    const [drag, setDrag] = React.useState<DragSession | null>(null);
    const [preview, setPreview] = React.useState<string[] | null>(null);
    const [announcement, setAnnouncement] = React.useState("");
    const display = preview ?? resolved;

    // Pencere dinleyicileri için güncel değerler
    const dragRef = React.useRef(drag);
    dragRef.current = drag;
    const displayRef = React.useRef(display);
    displayRef.current = display;

    const handles = React.useRef(new Map<string, HTMLButtonElement>());
    const rows = React.useRef(new Map<string, HTMLLIElement>());
    const labelOf = (id: string) => byId.get(id)?.label ?? id;

    const start = (id: string, mode: DragSession["mode"]) => {
      const origin = displayRef.current;
      const session = { id, mode, origin };
      dragRef.current = session;
      setDrag(session);
      setPreview(origin);
      setAnnouncement(m.sortable.picked(labelOf(id), origin.indexOf(id) + 1, origin.length));
    };

    const moveTo = (target: number) => {
      const session = dragRef.current;
      if (!session) return;
      const current = displayRef.current;
      const from = current.indexOf(session.id);
      const to = Math.max(0, Math.min(target, current.length - 1));
      if (from < 0 || from === to) return;
      const next = arrayMove(current, from, to);
      displayRef.current = next;
      setPreview(next);
      setAnnouncement(m.sortable.moved(labelOf(session.id), to + 1, next.length));
    };

    const drop = () => {
      const session = dragRef.current;
      if (!session) return;
      const final = displayRef.current;
      dragRef.current = null;
      setDrag(null);
      setPreview(null);
      setAnnouncement(
        m.sortable.dropped(labelOf(session.id), final.indexOf(session.id) + 1, final.length)
      );
      if (final.join("\u0000") !== session.origin.join("\u0000")) setOrder(final);
    };

    const cancel = () => {
      const session = dragRef.current;
      if (!session) return;
      dragRef.current = null;
      setDrag(null);
      setPreview(null);
      setAnnouncement(
        m.sortable.cancelled(
          labelOf(session.id),
          session.origin.indexOf(session.id) + 1,
          session.origin.length
        )
      );
    };

    // Klavye taşımasında DOM yeniden sıralanınca odak tutamaçta kalsın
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
      const index = displayRef.current.indexOf(id);
      switch (event.key) {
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
          moveTo(index - 1);
          break;
        case "ArrowDown":
          event.preventDefault();
          moveTo(index + 1);
          break;
        case "Home":
          event.preventDefault();
          moveTo(0);
          break;
        case "End":
          event.preventDefault();
          moveTo(displayRef.current.length - 1);
          break;
        case "Tab":
          drop();
          break;
        default:
          break;
      }
    };

    const onRowPointerDown = (event: React.PointerEvent<HTMLLIElement>, id: string) => {
      if (event.button !== 0 || dragRef.current) return;
      const item = byId.get(id);
      if (disabled || item?.disabled) return;
      const handleEl = handles.current.get(id) ?? null;
      if (isFromNestedInteractive(event.target, handleEl)) return;
      // Dokunmada sayfa kaydırması bozulmasın: yalnız tutamaçtan sürüklenir
      if (event.pointerType === "touch" && !(event.target instanceof Node && handleEl?.contains(event.target))) return;
      const startY = event.clientY;
      let started = false;

      const onMove = (e: PointerEvent) => {
        if (!started) {
          if (Math.abs(e.clientY - startY) < DRAG_THRESHOLD) return;
          started = true;
          start(id, "pointer");
        }
        e.preventDefault();
        const mids = displayRef.current
          .filter((other) => other !== id)
          .map((other) => {
            const rect = rows.current.get(other)?.getBoundingClientRect();
            return rect ? rect.top + rect.height / 2 : 0;
          });
        moveTo(dropIndexFromMidpoints(mids, e.clientY));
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
        <ul aria-label={ariaLabel} aria-labelledby={ariaLabelledby} className="flex flex-col gap-2">
          {display.map((id, index) => {
            const item = byId.get(id);
            if (!item) return null;
            const itemDisabled = disabled || item.disabled === true;
            const dragging = drag?.id === id;
            const state: SortableItemState = { index, dragging, disabled: itemDisabled };
            return (
              <li
                key={id}
                ref={(el) => {
                  if (el) rows.current.set(id, el);
                  else rows.current.delete(id);
                }}
                data-sortable-id={id}
                data-dragging={dragging || undefined}
                onPointerDown={(event) => onRowPointerDown(event, id)}
                className={cn(
                  "flex items-center gap-2 rounded-lg border bg-card px-2 py-2 text-sm text-card-foreground shadow-sm motion-safe:transition-shadow motion-safe:duration-base motion-safe:ease-standard",
                  !itemDisabled && "cursor-grab select-none",
                  dragging && "relative z-raised cursor-grabbing shadow-lg ring-2 ring-primary",
                  itemDisabled && "opacity-60",
                  itemClassName
                )}
              >
                <button
                  type="button"
                  ref={(el) => {
                    if (el) handles.current.set(id, el);
                    else handles.current.delete(id);
                  }}
                  aria-roledescription={m.sortable.roleDescription}
                  aria-describedby={instructionsId}
                  aria-pressed={dragging ? true : undefined}
                  aria-label={m.sortable.handle(item.label)}
                  disabled={itemDisabled}
                  onKeyDown={(event) => onHandleKeyDown(event, id)}
                  onBlur={() => {
                    // Tutamaç DOM'dan ayrılmadıkça (yeniden sıralama değil) bırak
                    const session = dragRef.current;
                    if (session?.mode === "keyboard" && session.id === id) {
                      requestAnimationFrame(() => {
                        const el = handles.current.get(id);
                        if (dragRef.current?.id === id && el && el.isConnected && document.activeElement !== el) {
                          drop();
                        }
                      });
                    }
                  }}
                  className="flex size-8 shrink-0 touch-none items-center justify-center rounded-md text-muted-foreground ring-offset-background pointer-coarse:min-h-11 pointer-coarse:min-w-11 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:bg-primary/10 aria-pressed:text-primary"
                >
                  {handle ?? <Icon as={GripVertical} size="sm" />}
                </button>
                <div className="min-w-0 flex-1">
                  {renderItem ? renderItem(item, state) : (item.content ?? item.label)}
                </div>
              </li>
            );
          })}
        </ul>
        <p id={instructionsId} hidden>
          {m.sortable.instructions}
        </p>
        <div role="status" aria-live="assertive" aria-atomic="true" className="sr-only">
          {announcement}
        </div>
      </div>
    );
  }
);
SortableList.displayName = "SortableList";

export { SortableList };
