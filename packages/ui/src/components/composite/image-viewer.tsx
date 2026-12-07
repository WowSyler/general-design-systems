"use client";

/**
 * ImageViewer — yakınlaştırılabilir görsel görüntüleyici (Faz 5b).
 *
 * - Yakınlaştırma: fare tekerleği, iki parmak (pointer) sıkıştırma, çift tık,
 *   +/− düğmeleri ve klavye (`+`/`=`, `-`, `0` sıfırla).
 * - Kaydırma (pan): yakınken sürükleme ya da ok tuşları; kenarlar sınırlanır.
 * - Yakınlaştırma düzeyi `zoom` + `defaultZoom` + `onZoomChange` ile kontrollü /
 *   kontrolsüz; ekran okuyucuya `role="status"` ile duyurulur.
 * - Görsel `Image` ile çizilir (yer tutucu + hata yedeği).
 *
 * `LightboxViewer viewer` (isteğe bağlı) ana görseli bu bileşenle gösterir.
 * `overlay` görselle birlikte ölçeklenen/kaydırılan katmandır (`ImageAnnotator` bunu kullanır).
 */
import * as React from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { imageViewerMessages } from "@/lib/dict/imageViewer";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Icon } from "@/components/ui/icon";
import { Image } from "@/components/composite/image";

export interface ImageViewerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  src?: string;
  alt: string;
  /** Kontrollü yakınlaştırma (1 = sığdır). */
  zoom?: number;
  /** Kontrolsüz başlangıç yakınlaştırması. Varsayılan 1. */
  defaultZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** Varsayılan 1. */
  minZoom?: number;
  /** Varsayılan 4. */
  maxZoom?: number;
  /** Düğme / klavye adımı. Varsayılan 0.5. */
  step?: number;
  /** Çift tıkta gidilecek düzey. Varsayılan 2. */
  doubleClickZoom?: number;
  /** Yakınlaştırma düğmelerini göster. Varsayılan true. */
  controls?: boolean;
  /** Koyu (lightbox) yüzey üzerinde kullanım için açık renk kontroller. */
  tone?: "default" | "inverse";
  /** Erişilebilir ad (varsayılan sözlük + alt). */
  label?: string;
  imgClassName?: string;
  /**
   * Görselin üstünde, görselle birlikte yakınlaştırılan ve kaydırılan katman
   * (`absolute inset-0`). Görüntüleyicinin oranı görselin oranına eşitse (ör.
   * `style={{ aspectRatio }}`) katmanın kutusu görselin kutusuyla birebir örtüşür.
   * Katman içindeki işaretçi/klavye olaylarında `stopPropagation` çağıran öğeler
   * görüntüleyicinin kaydırma/yakınlaştırma davranışını tetiklemez.
   */
  overlay?: React.ReactNode;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

const ImageViewer = React.forwardRef<HTMLDivElement, ImageViewerProps>(
  (
    {
      src,
      alt,
      zoom: zoomProp,
      defaultZoom = 1,
      onZoomChange,
      minZoom = 1,
      maxZoom = 4,
      step = 0.5,
      doubleClickZoom = 2,
      controls = true,
      tone = "default",
      label: labelProp,
      imgClassName,
      overlay,
      className,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ imageViewer: imageViewerMessages });
    const hintId = React.useId();
    const [zoomRaw, setZoomRaw] = useControllableState({
      value: zoomProp,
      defaultValue: defaultZoom,
      onValueChange: onZoomChange,
    });
    const zoom = clamp(zoomRaw, minZoom, maxZoom);
    const [offset, setOffset] = React.useState({ x: 0, y: 0 });
    const [dragging, setDragging] = React.useState(false);

    const viewportRef = React.useRef<HTMLDivElement>(null);
    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        viewportRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const bounds = React.useCallback(
      (z: number) => {
        const el = viewportRef.current;
        const w = el?.clientWidth ?? 0;
        const h = el?.clientHeight ?? 0;
        return { x: ((z - 1) * w) / 2, y: ((z - 1) * h) / 2 };
      },
      [],
    );

    const clampOffset = React.useCallback(
      (next: { x: number; y: number }, z: number) => {
        const b = bounds(z);
        return { x: clamp(next.x, -b.x, b.x), y: clamp(next.y, -b.y, b.y) };
      },
      [bounds],
    );

    const setZoom = React.useCallback(
      (next: number) => setZoomRaw(round2(clamp(next, minZoom, maxZoom))),
      [maxZoom, minZoom, setZoomRaw],
    );

    // Yakınlaştırma değişince (dışarıdan da) kaydırmayı sınırla.
    React.useEffect(() => {
      setOffset((prev) => {
        const next = zoom <= minZoom ? { x: 0, y: 0 } : clampOffset(prev, zoom);
        return next.x === prev.x && next.y === prev.y ? prev : next;
      });
    }, [zoom, minZoom, clampOffset]);

    const reset = React.useCallback(() => {
      setZoom(minZoom);
      setOffset({ x: 0, y: 0 });
    }, [minZoom, setZoom]);

    // Tekerlek: React onWheel pasif olduğundan yerel dinleyici.
    const zoomRef = React.useRef(zoom);
    zoomRef.current = zoom;
    React.useEffect(() => {
      const el = viewportRef.current;
      if (!el) return;
      const onWheel = (event: WheelEvent) => {
        if (event.deltaY === 0) return;
        event.preventDefault();
        const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15;
        setZoom(zoomRef.current * factor);
      };
      el.addEventListener("wheel", onWheel, { passive: false });
      return () => el.removeEventListener("wheel", onWheel);
    }, [setZoom]);

    // İşaretçi: tek parmak/fare = kaydırma (yakınken), iki parmak = sıkıştırma.
    const pointers = React.useRef(new Map<number, { x: number; y: number }>());
    const gesture = React.useRef<{
      startDistance: number;
      startZoom: number;
      last: { x: number; y: number } | null;
    }>({ startDistance: 0, startZoom: 1, last: null });

    const distance = () => {
      const [a, b] = [...pointers.current.values()];
      if (!a || !b) return 0;
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      event.currentTarget.setPointerCapture?.(event.pointerId);
      if (pointers.current.size === 2) {
        gesture.current.startDistance = distance();
        gesture.current.startZoom = zoom;
      } else {
        gesture.current.last = { x: event.clientX, y: event.clientY };
        if (zoom > minZoom) setDragging(true);
      }
    };

    const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!pointers.current.has(event.pointerId)) return;
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.current.size >= 2) {
        const d = distance();
        if (gesture.current.startDistance > 0) {
          setZoom((gesture.current.startZoom * d) / gesture.current.startDistance);
        }
        return;
      }
      const last = gesture.current.last;
      if (!last || zoom <= minZoom) return;
      const dx = event.clientX - last.x;
      const dy = event.clientY - last.y;
      gesture.current.last = { x: event.clientX, y: event.clientY };
      setOffset((prev) => clampOffset({ x: prev.x + dx, y: prev.y + dy }, zoom));
    };

    const onPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
      pointers.current.delete(event.pointerId);
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      if (pointers.current.size < 2) gesture.current.startDistance = 0;
      if (pointers.current.size === 0) {
        gesture.current.last = null;
        setDragging(false);
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const panStep = (viewportRef.current?.clientWidth ?? 200) * 0.1;
      let handled = true;
      switch (event.key) {
        case "+":
        case "=":
          setZoom(zoom + step);
          break;
        case "-":
        case "_":
          setZoom(zoom - step);
          break;
        case "0":
          reset();
          break;
        case "ArrowLeft":
        case "ArrowRight":
        case "ArrowUp":
        case "ArrowDown": {
          if (zoom <= minZoom) {
            handled = false;
            break;
          }
          // Görseli kaydırmak, görünümü ters yöne taşımaktır.
          const dx = event.key === "ArrowLeft" ? panStep : event.key === "ArrowRight" ? -panStep : 0;
          const dy = event.key === "ArrowUp" ? panStep : event.key === "ArrowDown" ? -panStep : 0;
          setOffset((prev) => clampOffset({ x: prev.x + dx, y: prev.y + dy }, zoom));
          break;
        }
        default:
          handled = false;
      }
      if (handled) {
        event.preventDefault();
        // Barındıran bileşenin (ör. Lightbox) pencere kısayolları tetiklenmesin.
        event.stopPropagation();
      }
    };

    const percent = Math.round(zoom * 100);
    const label = labelProp ?? (alt ? `${m.imageViewer.label}: ${alt}` : m.imageViewer.label);
    const inverse = tone === "inverse";
    const controlButton = cn(
      "grid size-8 touch-hitbox place-content-center rounded-full transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-40",
      inverse
        ? "text-white hover:bg-white/20 focus-visible:ring-white/70"
        : "text-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring",
    );

    return (
      <div
        ref={setRefs}
        role="group"
        aria-roledescription={m.imageViewer.label}
        aria-label={label}
        aria-describedby={hintId}
        tabIndex={0}
        data-zoomed={zoom > minZoom || undefined}
        onKeyDown={handleKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={() => (zoom > minZoom ? reset() : setZoom(doubleClickZoom))}
        className={cn(
          "relative isolate touch-none select-none overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          zoom > minZoom ? (dragging ? "cursor-grabbing" : "cursor-grab") : "cursor-zoom-in",
          className,
        )}
        {...props}
      >
        <div
          className={cn(
            "relative size-full will-change-transform",
            !dragging && "transition-transform duration-fast ease-standard",
          )}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
          }}
        >
          <Image
            src={src}
            alt={alt}
            fit="contain"
            radius="none"
            loading="eager"
            className="size-full bg-transparent"
            imgClassName={cn("pointer-events-none", imgClassName)}
            imgProps={{ draggable: false }}
          />
          {overlay != null ? <div className="absolute inset-0">{overlay}</div> : null}
        </div>

        <span id={hintId} className="sr-only">
          {m.imageViewer.hint}
        </span>
        <span role="status" className="sr-only">
          {m.imageViewer.zoomLevel(percent)}
        </span>

        {controls ? (
          <div
            role="group"
            aria-label={m.imageViewer.controls}
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            className={cn(
              "absolute bottom-3 end-3 z-raised flex items-center gap-0.5 rounded-full p-1 shadow-md backdrop-blur",
              inverse ? "bg-white/10" : "bg-background/90 ring-1 ring-border",
            )}
          >
            <button
              type="button"
              aria-label={m.imageViewer.zoomOut}
              disabled={zoom <= minZoom}
              onClick={() => setZoom(zoom - step)}
              className={controlButton}
            >
              <Icon as={Minus} size="sm" />
            </button>
            <span
              aria-hidden="true"
              className={cn(
                "min-w-10 text-center text-xs font-medium tabular-nums",
                inverse ? "text-white" : "text-foreground",
              )}
            >
              {percent}%
            </span>
            <button
              type="button"
              aria-label={m.imageViewer.zoomIn}
              disabled={zoom >= maxZoom}
              onClick={() => setZoom(zoom + step)}
              className={controlButton}
            >
              <Icon as={Plus} size="sm" />
            </button>
            <button
              type="button"
              aria-label={m.imageViewer.reset}
              disabled={zoom <= minZoom && offset.x === 0 && offset.y === 0}
              onClick={reset}
              className={controlButton}
            >
              <Icon as={RotateCcw} size="sm" />
            </button>
          </div>
        ) : null}
      </div>
    );
  },
);
ImageViewer.displayName = "ImageViewer";

export { ImageViewer };
