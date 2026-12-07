"use client";

/**
 * PhotoStrip — yatay küçük resim şeridi (Faz 5b): Dolap ürün fotoğrafları,
 * Fisly fiş sayfaları, NovaDermIQ tarama kareleri.
 *
 * - Öğeler `value` + `defaultValue` + `onValueChange` (sıra = dizi sırası; ilk öğe
 *   birincil / kapak).
 * - Kaldır (X), sıra değiştir (öne / arkaya taşı düğmeleri — sürükleme gerektirmez,
 *   klavye ve ekran okuyucuyla tam kullanılabilir), birincil rozeti.
 * - Ekle kutusu `onAdd` verilince; `max` dolunca gizlenir. Dosya seçimi / kamera
 *   uygulamadadır (DS dosya okumaz).
 * - Taşıma ve kaldırma `role="status"` ile duyurulur; odak taşınan öğeyi izler.
 */
import * as React from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Star, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { photoStripMessages } from "@/lib/dict/photoStrip";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Icon } from "@/components/ui/icon";
import { Image } from "@/components/composite/image";

export interface PhotoStripItem {
  id: string;
  src?: string;
  alt: string;
}

export type PhotoStripSize = "sm" | "md" | "lg";

export interface PhotoStripProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: PhotoStripItem[];
  defaultValue?: PhotoStripItem[];
  onValueChange?: (items: PhotoStripItem[]) => void;
  /** En fazla öğe; dolunca ekle kutusu gizlenir. */
  max?: number;
  /** Ekle kutusuna basılınca (kamera / galeri uygulamada açılır). */
  onAdd?: () => void;
  /** Kaldırılan öğe için ek geri çağırma (değer zaten güncellenir). */
  onRemove?: (item: PhotoStripItem, index: number) => void;
  /** Küçük resme basılınca (ör. ImageViewer aç). */
  onItemClick?: (item: PhotoStripItem, index: number) => void;
  /** İlk öğede birincil rozeti. Varsayılan true. */
  showPrimaryBadge?: boolean;
  primaryLabel?: string;
  addLabel?: string;
  reorderable?: boolean;
  removable?: boolean;
  size?: PhotoStripSize;
  disabled?: boolean;
  /** Grup etiketi. */
  label?: string;
}

const sizeClasses: Record<PhotoStripSize, string> = {
  sm: "size-16",
  md: "size-20",
  lg: "size-28",
};

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  if (item === undefined) return list;
  next.splice(to, 0, item);
  return next;
}

const smallButton =
  "grid size-6 place-content-center rounded-full bg-background/90 text-foreground shadow-sm ring-1 ring-border backdrop-blur transition-opacity duration-fast hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-hitbox disabled:pointer-events-none disabled:opacity-40";

const PhotoStrip = React.forwardRef<HTMLDivElement, PhotoStripProps>(
  (
    {
      value: valueProp,
      defaultValue = [],
      onValueChange,
      max,
      onAdd,
      onRemove,
      onItemClick,
      showPrimaryBadge = true,
      primaryLabel,
      addLabel,
      reorderable = true,
      removable = true,
      size = "md",
      disabled = false,
      label,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ photoStrip: photoStripMessages });
    const t = m.photoStrip;
    const [items, setItems] = useControllableState<PhotoStripItem[]>({
      value: valueProp,
      defaultValue,
      onValueChange,
    });
    const [announcement, setAnnouncement] = React.useState("");
    const listRef = React.useRef<HTMLUListElement>(null);
    const pendingFocus = React.useRef<{ id?: string; selector: string } | null>(null);

    const full = max !== undefined && items.length >= max;

    React.useEffect(() => {
      const pending = pendingFocus.current;
      if (!pending || !listRef.current) return;
      pendingFocus.current = null;
      const scope = pending.id
        ? [...listRef.current.querySelectorAll<HTMLElement>("[data-photo-id]")].find(
            (el) => el.dataset.photoId === pending.id,
          )
        : listRef.current;
      const candidates = scope?.querySelectorAll<HTMLElement>(pending.selector) ?? [];
      const target = [...candidates].find((el) => !(el as HTMLButtonElement).disabled);
      (target ?? scope?.querySelector<HTMLElement>("button:not(:disabled)"))?.focus();
    }, [items]);

    const moveItem = (index: number, dir: -1 | 1) => {
      const item = items[index];
      if (!item) return;
      const to = index + dir;
      if (to < 0 || to >= items.length) return;
      pendingFocus.current = {
        id: item.id,
        selector: dir === -1 ? '[data-move="backward"], [data-move="forward"]' : '[data-move="forward"], [data-move="backward"]',
      };
      setItems(move(items, index, to));
      setAnnouncement(t.moved(index + 1, to + 1));
    };

    const removeItem = (index: number) => {
      const item = items[index];
      if (!item) return;
      const next = items.filter((_, i) => i !== index);
      const neighbour = next[index] ?? next[index - 1];
      pendingFocus.current = neighbour
        ? { id: neighbour.id, selector: "[data-remove]" }
        : { selector: "[data-add]" };
      setItems(next);
      onRemove?.(item, index);
      setAnnouncement(t.removed(index + 1));
    };

    return (
      <div
        ref={ref}
        role="group"
        aria-label={label ?? t.label}
        className={cn("flex w-full flex-col gap-1.5", className)}
        {...props}
      >
        <ul ref={listRef} className="flex snap-x items-center gap-2 overflow-x-auto p-1">
          {items.map((item, index) => {
            const primary = showPrimaryBadge && index === 0;
            const n = index + 1;
            return (
              <li
                key={item.id}
                data-photo-id={item.id}
                className={cn("group relative shrink-0 snap-start", sizeClasses[size])}
              >
                {onItemClick ? (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onItemClick(item, index)}
                    aria-label={item.alt}
                    className="block size-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Image src={item.src} alt="" aspectRatio="square" radius="lg" className="size-full" />
                  </button>
                ) : (
                  <Image src={item.src} alt={item.alt} aspectRatio="square" radius="lg" className="size-full" />
                )}

                {primary ? (
                  <span className="pointer-events-none absolute start-1 top-1 inline-flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-2xs font-semibold text-primary-foreground shadow-sm">
                    <Icon as={Star} size="xs" className="fill-current" />
                    {primaryLabel ?? t.primary}
                  </span>
                ) : null}

                {removable ? (
                  <button
                    type="button"
                    data-remove=""
                    disabled={disabled}
                    aria-label={t.remove(n)}
                    onClick={() => removeItem(index)}
                    className={cn(smallButton, "absolute end-1 top-1")}
                  >
                    <Icon as={X} size="xs" />
                  </button>
                ) : null}

                {reorderable && items.length > 1 ? (
                  <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition-opacity duration-fast group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
                    <button
                      type="button"
                      data-move="backward"
                      disabled={disabled || index === 0}
                      aria-label={t.moveBackward(n)}
                      onClick={() => moveItem(index, -1)}
                      className={smallButton}
                    >
                      <Icon as={ChevronLeft} size="xs" className="rtl:-scale-x-100" />
                    </button>
                    <button
                      type="button"
                      data-move="forward"
                      disabled={disabled || index === items.length - 1}
                      aria-label={t.moveForward(n)}
                      onClick={() => moveItem(index, 1)}
                      className={smallButton}
                    >
                      <Icon as={ChevronRight} size="xs" className="rtl:-scale-x-100" />
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}

          {onAdd && !full ? (
            <li className={cn("shrink-0 snap-start", sizeClasses[size])}>
              <button
                type="button"
                data-add=""
                disabled={disabled}
                onClick={onAdd}
                aria-label={addLabel ?? t.add}
                className="flex size-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-input bg-muted/40 text-muted-foreground transition-colors duration-fast hover:border-ring/60 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
              >
                <Icon as={ImagePlus} size="md" />
              </button>
            </li>
          ) : null}
        </ul>

        {max !== undefined ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            {full ? t.full(max) : t.count(items.length, max)}
          </p>
        ) : null}

        <span role="status" className="sr-only">
          {announcement}
        </span>
      </div>
    );
  },
);
PhotoStrip.displayName = "PhotoStrip";

export { PhotoStrip };
