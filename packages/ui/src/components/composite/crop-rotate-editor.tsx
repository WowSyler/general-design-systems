"use client";

/**
 * CropRotateEditor — kırpma dikdörtgeni + 90° döndürme düzenleyicisi (Faz 5b).
 *
 * DS piksel işlemez: çıktı yalnızca geometridir —
 * `{ crop: { x, y, width, height }, rotation }`; kırpma 0–1 aralığında ve
 * DÖNDÜRÜLMÜŞ görselin çerçevesine göredir (uygulama önce döndürür, sonra kırpar).
 *
 * - Sürükleme: kutunun içi taşır, 4 köşe tutamacı boyutlandırır (pointer).
 * - Klavye: kutuda ok tuşları taşır, tutamaçta boyutlandırır (Shift = 10 kat).
 * - Oran ön ayarları (`aspectOptions`), sola/sağa 90° döndürme, sıfırla.
 * - Oran kilidi piksel cinsindendir; bunun için görselin doğal oranı gerekir
 *   (`imageAspectRatio` ya da yüklenince ölçülür; yoksa 1 varsayılır).
 * - Değer `value` + `defaultValue` + `onValueChange`; oran `aspect` +
 *   `defaultAspect` + `onAspectChange` (null = serbest).
 */
import * as React from "react";
import { RotateCcw, RotateCcwSquare, RotateCwSquare } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { cropRotateEditorMessages } from "@/lib/dict/cropRotateEditor";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export type CropRotation = 0 | 90 | 180 | 270;
export interface CropRotateValue {
  crop: CropRect;
  rotation: CropRotation;
}
export interface CropAspectOption {
  /** Genişlik / yükseklik (piksel); null = serbest. */
  value: number | null;
  label: string;
}
type Corner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";

export const DEFAULT_CROP_VALUE: CropRotateValue = {
  crop: { x: 0, y: 0, width: 1, height: 1 },
  rotation: 0,
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const r4 = (v: number) => Math.round(v * 10000) / 10000;
const roundRect = (c: CropRect): CropRect => ({
  x: r4(c.x),
  y: r4(c.y),
  width: r4(c.width),
  height: r4(c.height),
});

/** Saat yönünde 90°: (x, y, w, h) → (1 − y − h, x, h, w). */
function rotateRectCw(c: CropRect): CropRect {
  return { x: 1 - c.y - c.height, y: c.x, width: c.height, height: c.width };
}
/** Saat yönünün tersine 90°: (x, y, w, h) → (y, 1 − x − w, h, w). */
function rotateRectCcw(c: CropRect): CropRect {
  return { x: c.y, y: 1 - c.x - c.width, width: c.height, height: c.width };
}

function moveRect(c: CropRect, dx: number, dy: number): CropRect {
  return {
    ...c,
    x: clamp(c.x + dx, 0, 1 - c.width),
    y: clamp(c.y + dy, 0, 1 - c.height),
  };
}

/**
 * Köşeyi (dx, dy) kadar taşır; karşı köşe sabit. `ratio` normalize w/h oranı
 * (piksel oranı / sahne oranı); null = serbest.
 */
function resizeRect(
  c: CropRect,
  corner: Corner,
  dx: number,
  dy: number,
  ratio: number | null,
  min: number,
): CropRect {
  const left = corner === "topLeft" || corner === "bottomLeft";
  const top = corner === "topLeft" || corner === "topRight";
  const ax = left ? c.x + c.width : c.x;
  const ay = top ? c.y + c.height : c.y;
  const maxW = left ? ax : 1 - ax;
  const maxH = top ? ay : 1 - ay;
  let w = clamp(c.width + (left ? -dx : dx), min, maxW);
  let h = clamp(c.height + (top ? -dy : dy), min, maxH);
  if (ratio) {
    // Baskın eksen: göreli olarak daha çok değişen.
    if (Math.abs(dx) * c.height >= Math.abs(dy) * c.width) h = w / ratio;
    else w = h * ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    if (w > maxW) {
      w = maxW;
      h = w / ratio;
    }
  }
  return { x: left ? ax - w : ax, y: top ? ay - h : ay, width: w, height: h };
}

/** Verilen normalize oranla en büyük ortalanmış dikdörtgen. */
function fitRect(ratio: number): CropRect {
  let w = 1;
  let h = 1 / ratio;
  if (h > 1) {
    h = 1;
    w = ratio;
  }
  return { x: (1 - w) / 2, y: (1 - h) / 2, width: w, height: h };
}

export interface CropRotateEditorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  src: string;
  alt: string;
  value?: CropRotateValue;
  defaultValue?: CropRotateValue;
  onValueChange?: (value: CropRotateValue) => void;
  /** Kilitli piksel oranı (w/h); null = serbest. */
  aspect?: number | null;
  defaultAspect?: number | null;
  onAspectChange?: (aspect: number | null) => void;
  /** Oran ön ayarları; false gizler. */
  aspectOptions?: CropAspectOption[] | false;
  /** Görselin doğal (döndürülmemiş) oranı; verilmezse yüklenince ölçülür. */
  imageAspectRatio?: number;
  /** En küçük kırpma boyutu (0–1). Varsayılan 0.05. */
  minSize?: number;
  /** Sahnenin en fazla yüksekliği (CSS). Varsayılan "60vh". */
  maxStageHeight?: string;
  disabled?: boolean;
}

const CropRotateEditor = React.forwardRef<HTMLDivElement, CropRotateEditorProps>(
  (
    {
      src,
      alt,
      value: valueProp,
      defaultValue = DEFAULT_CROP_VALUE,
      onValueChange,
      aspect: aspectProp,
      defaultAspect = null,
      onAspectChange,
      aspectOptions,
      imageAspectRatio,
      minSize = 0.05,
      maxStageHeight = "60vh",
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ cropRotateEditor: cropRotateEditorMessages });
    const t = m.cropRotateEditor;
    const hintId = React.useId();
    const [value, setValue] = useControllableState<CropRotateValue>({
      value: valueProp,
      defaultValue,
      onValueChange,
    });
    const [aspectState, setAspectState] = useControllableState<number | null>({
      value: aspectProp,
      defaultValue: defaultAspect,
      onValueChange: onAspectChange,
    });
    const aspect = aspectState ?? null;
    const [measured, setMeasured] = React.useState<number | null>(null);
    const [dragging, setDragging] = React.useState(false);
    const stageRef = React.useRef<HTMLDivElement>(null);

    const imageRatio = imageAspectRatio ?? measured ?? 1;
    const sideways = value.rotation % 180 !== 0;
    /** Sahne (döndürülmüş görsel) oranı w/h. */
    const stageRatio = sideways ? 1 / imageRatio : imageRatio;
    /** Kilitli oranın normalize karşılığı. */
    const normRatio = aspect ? aspect / stageRatio : null;

    const options: CropAspectOption[] =
      aspectOptions === false
        ? []
        : (aspectOptions ?? [
            { value: null, label: t.aspects.free },
            { value: 1, label: t.aspects.square },
            { value: 4 / 3, label: t.aspects["4:3"] },
            { value: 3 / 4, label: t.aspects["3:4"] },
            { value: 16 / 9, label: t.aspects["16:9"] },
          ]);

    const commitCrop = React.useCallback(
      (crop: CropRect) => setValue((prev) => ({ ...prev, crop: roundRect(crop) })),
      [setValue],
    );

    const rotate = (dir: 1 | -1) => {
      setValue((prev) => ({
        crop: roundRect(dir === 1 ? rotateRectCw(prev.crop) : rotateRectCcw(prev.crop)),
        rotation: (((prev.rotation + dir * 90) % 360) + 360) % 360 as CropRotation,
      }));
      if (aspect) setAspectState(r4(1 / aspect));
    };

    const chooseAspect = (next: number | null) => {
      setAspectState(next);
      if (next) commitCrop(fitRect(next / stageRatio));
    };

    const reset = () => {
      setValue(DEFAULT_CROP_VALUE);
      setAspectState(defaultAspect);
    };

    // --- Sürükleme -------------------------------------------------------
    const drag = React.useRef<{
      mode: "move" | Corner;
      startX: number;
      startY: number;
      start: CropRect;
    } | null>(null);

    const beginDrag = (mode: "move" | Corner) => (event: React.PointerEvent<HTMLElement>) => {
      if (disabled || event.button > 0) return;
      event.stopPropagation();
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
      drag.current = { mode, startX: event.clientX, startY: event.clientY, start: value.crop };
      setDragging(true);
    };

    const onDragMove = (event: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      const stage = stageRef.current;
      if (!d || !stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dx = (event.clientX - d.startX) / rect.width;
      const dy = (event.clientY - d.startY) / rect.height;
      commitCrop(
        d.mode === "move"
          ? moveRect(d.start, dx, dy)
          : resizeRect(d.start, d.mode, dx, dy, normRatio, minSize),
      );
    };

    const endDrag = (event: React.PointerEvent<HTMLElement>) => {
      if (!drag.current) return;
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      drag.current = null;
      setDragging(false);
    };

    // --- Klavye ----------------------------------------------------------
    const arrowDelta = (event: React.KeyboardEvent): [number, number] | null => {
      const s = event.shiftKey ? 0.1 : 0.01;
      switch (event.key) {
        case "ArrowLeft":
          return [-s, 0];
        case "ArrowRight":
          return [s, 0];
        case "ArrowUp":
          return [0, -s];
        case "ArrowDown":
          return [0, s];
        default:
          return null;
      }
    };

    const onBoxKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled || event.target !== event.currentTarget) return;
      const d = arrowDelta(event);
      if (!d) return;
      event.preventDefault();
      commitCrop(moveRect(value.crop, d[0], d[1]));
    };

    const onHandleKeyDown = (corner: Corner) => (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      const d = arrowDelta(event);
      if (!d) return;
      event.preventDefault();
      event.stopPropagation();
      commitCrop(resizeRect(value.crop, corner, d[0], d[1], normRatio, minSize));
    };

    const { crop, rotation } = value;
    const pct = (n: number) => Math.round(n * 100);
    const imgStyle: React.CSSProperties = sideways
      ? {
          width: `${100 / stageRatio}%`,
          height: `${100 * stageRatio}%`,
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        }
      : {
          width: "100%",
          height: "100%",
          transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
        };

    const corners: { corner: Corner; className: string }[] = [
      { corner: "topLeft", className: "left-0 top-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize" },
      { corner: "topRight", className: "right-0 top-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize" },
      { corner: "bottomLeft", className: "bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize" },
      { corner: "bottomRight", className: "bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize" },
    ];

    return (
      <div
        ref={ref}
        role="group"
        aria-label={t.label}
        className={cn("flex w-full flex-col gap-3", className)}
        {...props}
      >
        {/* Sahne: görsel yönü sabittir (RTL'de aynalanmaz). */}
        <div
          ref={stageRef}
          dir="ltr"
          className="relative mx-auto touch-none select-none overflow-hidden rounded-lg bg-muted"
          style={{
            aspectRatio: String(stageRatio),
            width: `min(100%, ${maxStageHeight} * ${stageRatio})`,
          }}
        >
          <img
            src={src}
            alt={alt}
            draggable={false}
            onLoad={(event) => {
              const img = event.currentTarget;
              if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                setMeasured(img.naturalWidth / img.naturalHeight);
              }
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 max-w-none object-fill transition-transform duration-base ease-standard"
            style={imgStyle}
          />

          <div
            role="group"
            aria-roledescription={t.cropArea}
            aria-label={t.cropArea}
            aria-describedby={hintId}
            tabIndex={disabled ? -1 : 0}
            data-crop-box=""
            onPointerDown={beginDrag("move")}
            onPointerMove={onDragMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onBoxKeyDown}
            className={cn(
              "absolute border-2 border-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              disabled ? "cursor-default" : "cursor-move",
            )}
            style={{
              left: `${crop.x * 100}%`,
              top: `${crop.y * 100}%`,
              width: `${crop.width * 100}%`,
              height: `${crop.height * 100}%`,
              boxShadow: "0 0 0 100vmax rgb(0 0 0 / 0.5)",
            }}
          >
            {/* Üçler kuralı ızgarası */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <span className="absolute inset-y-0 left-1/3 w-px bg-white/40" />
              <span className="absolute inset-y-0 left-2/3 w-px bg-white/40" />
              <span className="absolute inset-x-0 top-1/3 h-px bg-white/40" />
              <span className="absolute inset-x-0 top-2/3 h-px bg-white/40" />
            </div>
            {corners.map(({ corner, className: pos }) => (
              <button
                key={corner}
                type="button"
                aria-label={t.handles[corner]}
                disabled={disabled}
                data-handle={corner}
                onPointerDown={beginDrag(corner)}
                onPointerMove={onDragMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={onHandleKeyDown(corner)}
                className={cn(
                  "absolute grid size-6 place-content-center rounded-full outline-none pointer-coarse:size-11 focus-visible:ring-2 focus-visible:ring-ring",
                  pos,
                )}
              >
                <span className="size-3.5 rounded-full border-2 border-primary bg-white shadow-md" />
              </button>
            ))}
          </div>
        </div>

        <span id={hintId} className="sr-only">
          {t.hint}
        </span>
        <span role="status" className="sr-only">
          {dragging
            ? ""
            : t.status(pct(crop.x), pct(crop.y), pct(crop.width), pct(crop.height), rotation)}
        </span>

        <div
          role="toolbar"
          aria-label={t.toolbar}
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => rotate(-1)}
            aria-label={t.rotateLeft}
          >
            <Icon as={RotateCcwSquare} size="sm" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => rotate(1)}
            aria-label={t.rotateRight}
          >
            <Icon as={RotateCwSquare} size="sm" />
          </Button>
          {options.length > 0 ? (
            <div role="group" aria-label={t.aspect} className="flex flex-wrap items-center gap-1">
              {options.map((option) => {
                const active =
                  option.value === null
                    ? aspect === null
                    : aspect !== null && Math.abs(aspect - option.value) < 0.001;
                return (
                  <Button
                    key={option.label}
                    type="button"
                    size="sm"
                    variant={active ? "secondary" : "ghost"}
                    aria-pressed={active}
                    disabled={disabled}
                    onClick={() => chooseAspect(option.value)}
                  >
                    {option.label}
                  </Button>
                );
              })}
            </div>
          ) : null}
          <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={reset}>
            <Icon as={RotateCcw} size="sm" />
            {t.reset}
          </Button>
        </div>
      </div>
    );
  },
);
CropRotateEditor.displayName = "CropRotateEditor";

export { CropRotateEditor };
