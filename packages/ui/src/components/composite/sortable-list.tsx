"use client";

/**
 * SortableList — Bağımlılıksız, dikey yeniden sıralanabilir liste.
 *
 * - İşaretçi: fare/kalemle satırdan ya da tutamaçtan, dokunmada yalnız tutamaçtan sürükleyin; 4 px eşiği
 *   aşılınca sürükleme başlar, diğer satırların orta noktalarına göre yer değiştirir.
 *   Satır içindeki diğer etkileşimli öğeler (düğme, bağlantı, giriş) sürüklemeyi başlatmaz.
 *   Sürükleme sırasında en yakın kaydırma kapsayıcısının (yoksa pencerenin) kenarına 48 px
 *   kalınca, kenara yakınlıkla orantılı hızda otomatik kaydırılır. Gerçek bir sürüklemenin
 *   ardından gelen tek `click` yutulur (satır içeriğindeki tıklama işleyicileri tetiklenmez).
 * - Klavye (WAI-ARIA / dnd-kit deseni): tutamaçta Boşluk/Enter tutar, Yukarı/Aşağı
 *   (ve Home/End) taşır, Boşluk/Enter bırakır, Escape iptal eder; Tab bırakır.
 *   Ctrl/Alt/Meta ile basılan Boşluk/Enter tutmaz (tarayıcı/ekran okuyucu kısayolları).
 *   Tutulmuşken Escape pencere yakalama (capture) aşamasında işlenir: üstteki Radix
 *   Sheet/Dialog/Drawer önce kapanmaz. İptalde sıra geri yüklenir, odak tutamaçta kalır.
 *   Her adım `role="status"` canlı bölgesinden duyurulur.
 * - `value` (kimlik sırası) + `defaultValue` + `onValueChange(yeniSıra)`; değişiklik
 *   yalnız bırakışta ve sıra gerçekten değiştiyse bildirilir.
 * - `handle` tutamaç görseli yuvası, `renderItem` satır içeriği, `disabled` öğe/liste.
 */
import * as React from "react";
import { GripVertical } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { sortableMessages } from "@/lib/dict/sortable";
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
const AUTO_SCROLL_EDGE = 48;
const AUTO_SCROLL_MAX_SPEED = 20;
const CLICK_GUARD_MS = 400;

type Scroller = HTMLElement | Window;

const isWindow = (scroller: Scroller): scroller is Window => (scroller as Window).window === scroller;

/** En yakın dikey kaydırılabilir ata; yoksa pencere. */
function getScrollParent(start: Element | null): Scroller {
  const doc = start?.ownerDocument ?? document;
  let node = start?.parentElement ?? null;
  while (node && node !== doc.body && node !== doc.documentElement) {
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll|overlay)/.test(overflowY) && node.scrollHeight > node.clientHeight) return node;
    node = node.parentElement;
  }
  return doc.defaultView ?? window;
}

/** Kenara `AUTO_SCROLL_EDGE` px kala, kenara yakınlıkla orantılı hız (px/kare); negatif = yukarı. */
function autoScrollSpeed(scroller: Scroller, y: number): number {
  const view = isWindow(scroller) ? scroller : (scroller.ownerDocument.defaultView ?? window);
  let top = 0;
  let bottom = view.innerHeight;
  if (!isWindow(scroller)) {
    const rect = scroller.getBoundingClientRect();
    top = Math.max(rect.top, 0);
    bottom = Math.min(rect.bottom, view.innerHeight);
  }
  if (bottom - top <= AUTO_SCROLL_EDGE * 2) return 0;
  if (y < top + AUTO_SCROLL_EDGE) {
    return -AUTO_SCROLL_MAX_SPEED * Math.min(1, (top + AUTO_SCROLL_EDGE - y) / AUTO_SCROLL_EDGE);
  }
  if (y > bottom - AUTO_SCROLL_EDGE) {
    return AUTO_SCROLL_MAX_SPEED * Math.min(1, (y - (bottom - AUTO_SCROLL_EDGE)) / AUTO_SCROLL_EDGE);
  }
  return 0;
}

function scrollByAmount(scroller: Scroller, amount: number) {
  if (isWindow(scroller)) scroller.scrollBy(0, amount);
  else scroller.scrollTop += amount;
}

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
    const m = useDsMessagesFor({ sortable: sortableMessages });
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

    // Pencere dinleyicileri her zaman güncel iptal işlevini çağırsın
    const cancelRef = React.useRef(cancel);
    cancelRef.current = cancel;
    /** Etkin işaretçi oturumunun ve sürükleme sonrası tıklama korumasının söküm işlevleri. */
    const pointerCleanupRef = React.useRef<(() => void) | null>(null);
    const clickGuardRef = React.useRef<(() => void) | null>(null);

    // Klavyeyle tutulmuşken Escape pencere yakalama aşamasında işlenir: Radix
    // DismissableLayer `document` capture'da dinlediği için tutamacın keydown'una
    // inen olay üstteki Sheet/Dialog/Drawer'ı önce kapatırdı. Tutuş bitince sökülür.
    const keyboardActive = drag?.mode === "keyboard";
    React.useLayoutEffect(() => {
      if (!keyboardActive) return;
      const onKey = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || dragRef.current?.mode !== "keyboard") return;
        event.preventDefault();
        event.stopPropagation();
        cancelRef.current();
      };
      window.addEventListener("keydown", onKey, true);
      return () => window.removeEventListener("keydown", onKey, true);
    }, [keyboardActive]);

    // Unmount: sürüklemenin pencere dinleyicileri, animasyon karesi ve tıklama koruması sökülür
    React.useEffect(
      () => () => {
        pointerCleanupRef.current?.();
        clickGuardRef.current?.();
      },
      []
    );

    const onHandleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
      if (event.nativeEvent.isComposing) return;
      const session = dragRef.current;
      if (!session) {
        // Ctrl/Alt/Meta + Boşluk/Enter tarayıcı ve ekran okuyucu kısayollarına bırakılır
        if (event.ctrlKey || event.altKey || event.metaKey) return;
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
      const list = event.currentTarget.parentElement;
      const startY = event.clientY;
      let lastY = startY;
      let started = false;
      let ended = false;
      let frame: number | null = null;
      /** Sürükleme başlayınca bulunur (düz tıklamada ata zinciri gezilmez). */
      let scroller: Scroller | null = null;

      const followPointer = () => {
        const mids = displayRef.current
          .filter((other) => other !== id)
          .map((other) => {
            const rect = rows.current.get(other)?.getBoundingClientRect();
            return rect ? rect.top + rect.height / 2 : 0;
          });
        moveTo(dropIndexFromMidpoints(mids, lastY));
      };
      // Kenara yakınken her karede kaydır; kayan satırlara göre hedefi yeniden hesapla
      const tick = () => {
        frame = null;
        if (ended || !scroller) return;
        const speed = autoScrollSpeed(scroller, lastY);
        if (speed !== 0) {
          scrollByAmount(scroller, speed);
          followPointer();
        }
        frame = requestAnimationFrame(tick);
      };

      const onMove = (e: PointerEvent) => {
        lastY = e.clientY;
        if (!started) {
          if (Math.abs(e.clientY - startY) < DRAG_THRESHOLD) return;
          started = true;
          start(id, "pointer");
          scroller = getScrollParent(list);
          frame = requestAnimationFrame(tick);
        }
        e.preventDefault();
        followPointer();
      };
      const cleanup = () => {
        ended = true;
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onCancel);
        if (pointerCleanupRef.current === cleanup) pointerCleanupRef.current = null;
      };
      // Sürüklemenin bitişinde tarayıcının ürettiği tek `click` satır içeriğini tetiklemesin.
      // Tarayıcı click üretmezse (dokunmatik sürükleme) koruma, sonraki pointerdown/keydown'da
      // ya da süre dolunca kalkar; meşru bir sonraki dokunuş veya Enter tıklaması yutulmaz.
      const guardNextClick = () => {
        clickGuardRef.current?.();
        const onClick = (e: MouseEvent) => {
          if (list && e.target instanceof Node && list.contains(e.target)) {
            e.preventDefault();
            e.stopPropagation();
          }
          release();
        };
        const timer = window.setTimeout(() => release(), CLICK_GUARD_MS);
        const release = () => {
          window.removeEventListener("click", onClick, true);
          window.removeEventListener("pointerdown", release, true);
          window.removeEventListener("keydown", release, true);
          window.clearTimeout(timer);
          if (clickGuardRef.current === release) clickGuardRef.current = null;
        };
        window.addEventListener("click", onClick, true);
        window.addEventListener("pointerdown", release, true);
        window.addEventListener("keydown", release, true);
        clickGuardRef.current = release;
      };
      const onUp = () => {
        cleanup();
        if (started) {
          guardNextClick();
          drop();
        }
      };
      const onCancel = () => {
        cleanup();
        if (started) cancel();
      };
      pointerCleanupRef.current?.();
      pointerCleanupRef.current = cleanup;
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
