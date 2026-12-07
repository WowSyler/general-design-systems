"use client";

/**
 * ImageAnnotator — görsel üzerinde bölge işaretleme (0.4.0; InspectRelease fark
 * bölgeleri, NovaDermIQ cilt bölgeleri).
 *
 * - Dört şekil: dikdörtgen, elips, nokta, serbest çizim (path). Her işaretin
 *   `label` (etiket) ve `tone` (DS tonu) alanı vardır.
 * - Koordinatlar görselin kutusuna göre **0–1 normalize**: görsel boyutundan ve
 *   yakınlaştırmadan bağımsızdır (uygulama piksel için `x * naturalWidth` yapar).
 * - Değer `value` + `defaultValue` + `onValueChange`; seçim `selectedId` +
 *   `defaultSelectedId` + `onSelectedIdChange`; araç `tool` + `defaultTool` +
 *   `onToolChange`. `readOnly` çizim/düzenlemeyi kapatır, gezinme ve seçim kalır.
 * - İşaretçi: araçla sürükleyerek çiz; seçim aracında işareti sürükleyerek taşı,
 *   köşe tutamaçlarıyla (dikdörtgen/elips) boyutlandır.
 * - Klavye: Tab işaretler arasında gezinir (odak = seçim); ok tuşları taşır
 *   (Shift = 10 kat), tutamaçta boyutlandırır; Delete/Backspace siler; Escape
 *   seçimi kaldırır. Çizim aracı seçiliyken görüntüleyicide Enter, şekli görselin
 *   ortasına ekler (serbest çizim hariç).
 * - Yakınlaştırma `ImageViewer` bileşimiyle gelir (`overlay` katmanı görselle
 *   birlikte ölçeklenir): tekerlek, sıkıştırma, +/− düğmeleri, `+`/`-`/`0`.
 * - Görselin yanında (dar ekranda altında) erişilebilir işaret listesi: seçim,
 *   etiket ve ton düzenleme, silme. Görsel üstündeki küçük şekillerin dokunmatik
 *   eşdeğeri bu listedir (`data-touch-equivalent`).
 */
import * as React from "react";
import { Circle, MapPin, MousePointer2, PenLine, Square, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { imageAnnotatorMessages } from "@/lib/dict/imageAnnotator";
import type { DsTone } from "@/lib/tone-classes";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageViewer } from "@/components/composite/image-viewer";

export type ImageAnnotationTone = DsTone;
export type ImageAnnotationType = "rect" | "ellipse" | "point" | "path";
export type ImageAnnotationTool = "select" | ImageAnnotationType;

/** Normalize nokta (0–1, görselin sol üst köşesine göre). */
export interface ImageAnnotationPoint {
  x: number;
  y: number;
}

interface ImageAnnotationBase {
  id: string;
  label: string;
  tone: ImageAnnotationTone;
}

/** Dikdörtgen ya da elips (elips, kutuya teğet çizilir). */
export interface ImageAnnotationBox extends ImageAnnotationBase {
  type: "rect" | "ellipse";
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageAnnotationPin extends ImageAnnotationBase {
  type: "point";
  x: number;
  y: number;
}

export interface ImageAnnotationPath extends ImageAnnotationBase {
  type: "path";
  points: ImageAnnotationPoint[];
}

export type ImageAnnotation = ImageAnnotationBox | ImageAnnotationPin | ImageAnnotationPath;

type Corner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ALL_TYPES: ImageAnnotationType[] = ["rect", "ellipse", "point", "path"];
const ALL_TONES: ImageAnnotationTone[] = ["primary", "info", "success", "warning", "destructive", "neutral"];
const TOOL_ICONS: Record<ImageAnnotationTool, LucideIcon> = {
  select: MousePointer2,
  rect: Square,
  ellipse: Circle,
  point: MapPin,
  path: PenLine,
};

/** Kenarlık + metin (SVG `currentColor`) rengi. */
const toneLine: Record<ImageAnnotationTone, string> = {
  neutral: "border-foreground text-foreground",
  primary: "border-primary text-primary",
  success: "border-success text-success",
  warning: "border-warning text-warning",
  destructive: "border-destructive text-destructive",
  info: "border-info text-info",
};
const toneFill: Record<ImageAnnotationTone, string> = {
  neutral: "bg-foreground/10",
  primary: "bg-primary/10",
  success: "bg-success/10",
  warning: "bg-warning/10",
  destructive: "bg-destructive/10",
  info: "bg-info/10",
};
const toneSolid: Record<ImageAnnotationTone, string> = {
  neutral: "bg-foreground",
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const r4 = (v: number) => Math.round(v * 10000) / 10000;

/** İşaretin sınırlayıcı kutusu. */
export function getAnnotationBounds(a: ImageAnnotation): Rect {
  if (a.type === "point") return { x: a.x, y: a.y, width: 0, height: 0 };
  if (a.type !== "path") return { x: a.x, y: a.y, width: a.width, height: a.height };
  const xs = a.points.map((p) => p.x);
  const ys = a.points.map((p) => p.y);
  const minX = xs.length ? Math.min(...xs) : 0;
  const minY = ys.length ? Math.min(...ys) : 0;
  return {
    x: minX,
    y: minY,
    width: (xs.length ? Math.max(...xs) : 0) - minX,
    height: (ys.length ? Math.max(...ys) : 0) - minY,
  };
}

/** İşareti (dx, dy) kadar taşır; görselin dışına çıkmaz. */
function moveAnnotation(a: ImageAnnotation, dx: number, dy: number): ImageAnnotation {
  const b = getAnnotationBounds(a);
  const mx = clamp(dx, -b.x, 1 - b.x - b.width);
  const my = clamp(dy, -b.y, 1 - b.y - b.height);
  if (a.type === "path") {
    return { ...a, points: a.points.map((p) => ({ x: r4(p.x + mx), y: r4(p.y + my) })) };
  }
  return { ...a, x: r4(a.x + mx), y: r4(a.y + my) };
}

/** Köşeyi (dx, dy) kadar taşır; karşı köşe sabit. */
function resizeBox(a: ImageAnnotationBox, corner: Corner, dx: number, dy: number, min: number): ImageAnnotationBox {
  const left = corner === "topLeft" || corner === "bottomLeft";
  const top = corner === "topLeft" || corner === "topRight";
  const ax = left ? a.x + a.width : a.x;
  const ay = top ? a.y + a.height : a.y;
  const w = clamp(a.width + (left ? -dx : dx), min, left ? ax : 1 - ax);
  const h = clamp(a.height + (top ? -dy : dy), min, top ? ay : 1 - ay);
  return {
    ...a,
    x: r4(left ? ax - w : ax),
    y: r4(top ? ay - h : ay),
    width: r4(w),
    height: r4(h),
  };
}

function boxFrom(a: ImageAnnotationPoint, b: ImageAnnotationPoint): Rect {
  return {
    x: r4(Math.min(a.x, b.x)),
    y: r4(Math.min(a.y, b.y)),
    width: r4(Math.abs(a.x - b.x)),
    height: r4(Math.abs(a.y - b.y)),
  };
}

const pct = (n: number) => `${n * 100}%`;

type DragState =
  | { kind: "move"; id: string; start: ImageAnnotation; origin: ImageAnnotationPoint }
  | { kind: "resize"; id: string; corner: Corner; start: ImageAnnotationBox; origin: ImageAnnotationPoint }
  | { kind: "draw"; type: "rect" | "ellipse" | "path"; origin: ImageAnnotationPoint; points: ImageAnnotationPoint[] };

type Draft =
  | { type: "rect" | "ellipse"; rect: Rect }
  | { type: "path"; points: ImageAnnotationPoint[] };

export interface ImageAnnotatorProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  src: string;
  alt: string;
  value?: ImageAnnotation[];
  defaultValue?: ImageAnnotation[];
  onValueChange?: (value: ImageAnnotation[]) => void;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectedIdChange?: (id: string | null) => void;
  tool?: ImageAnnotationTool;
  /** Varsayılan "select". */
  defaultTool?: ImageAnnotationTool;
  onToolChange?: (tool: ImageAnnotationTool) => void;
  /** Araç çubuğundaki çizim araçları (sırasıyla). Varsayılan dördü. */
  tools?: ImageAnnotationType[];
  /** true: çizimden sonra araç seçili kalır (art arda çizim). Varsayılan false → "select"e döner. */
  stickyTool?: boolean;
  /** Yeni işaretlerin tonu. Varsayılan "primary". */
  defaultTone?: ImageAnnotationTone;
  /** Listede seçilebilir tonlar. Varsayılan altısı. */
  tones?: ImageAnnotationTone[];
  /** Yalnızca görüntüleme: çizim, taşıma, silme ve düzenleme kapalı. */
  readOnly?: boolean;
  /** Görselin doğal oranı (w/h); verilmezse yüklenince ölçülür (yoksa 4/3). */
  imageAspectRatio?: number;
  /** Yeni işaret kimliği üretici. Varsayılan bileşen içi sayaç. */
  createId?: () => string;
  /** İşaret listesini göster. Varsayılan true. */
  showList?: boolean;
  /** En küçük kutu boyutu (0–1). Varsayılan 0.01. */
  minSize?: number;
  /** Görselin en fazla yüksekliği (CSS). Varsayılan "60vh". */
  maxStageHeight?: string;
  /** Yakınlaştırma (`ImageViewer`): kontrollü / kontrolsüz. */
  zoom?: number;
  defaultZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** Varsayılan 4. */
  maxZoom?: number;
  /** Erişilebilir ad (varsayılan sözlük). */
  label?: string;
}

const ImageAnnotator = React.forwardRef<HTMLDivElement, ImageAnnotatorProps>(
  (
    {
      src,
      alt,
      value: valueProp,
      defaultValue = [],
      onValueChange,
      selectedId: selectedIdProp,
      defaultSelectedId = null,
      onSelectedIdChange,
      tool: toolProp,
      defaultTool = "select",
      onToolChange,
      tools = ALL_TYPES,
      stickyTool = false,
      defaultTone = "primary",
      tones = ALL_TONES,
      readOnly = false,
      imageAspectRatio,
      createId,
      showList = true,
      minSize = 0.01,
      maxStageHeight = "60vh",
      zoom,
      defaultZoom,
      onZoomChange,
      maxZoom,
      label: labelProp,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ imageAnnotator: imageAnnotatorMessages });
    const t = m.imageAnnotator;
    const baseId = React.useId();
    const hintId = `${baseId}-hint`;
    const drawHintId = `${baseId}-draw-hint`;
    const listHeadingId = `${baseId}-list`;

    const [value, setValue] = useControllableState<ImageAnnotation[]>({
      value: valueProp,
      defaultValue,
      onValueChange,
    });
    const [selectedRaw, setSelectedId] = useControllableState<string | null>({
      value: selectedIdProp,
      defaultValue: defaultSelectedId,
      onValueChange: onSelectedIdChange,
    });
    const [toolState, setTool] = useControllableState<ImageAnnotationTool>({
      value: toolProp,
      defaultValue: defaultTool,
      onValueChange: onToolChange,
    });
    const annotations = value ?? [];
    const selectedId = annotations.some((a) => a.id === selectedRaw) ? selectedRaw : null;
    const editable = !readOnly;
    const activeTool: ImageAnnotationTool = editable ? toolState : "select";

    const [measured, setMeasured] = React.useState<number | null>(null);
    React.useEffect(() => {
      if (imageAspectRatio || typeof window === "undefined" || typeof window.Image !== "function") return;
      let alive = true;
      const img = new window.Image();
      img.onload = () => {
        if (alive && img.naturalWidth > 0 && img.naturalHeight > 0) {
          setMeasured(img.naturalWidth / img.naturalHeight);
        }
      };
      img.src = src;
      return () => {
        alive = false;
      };
    }, [src, imageAspectRatio]);
    const ratio = imageAspectRatio ?? measured ?? 4 / 3;

    const [announcement, setAnnouncement] = React.useState("");
    const [draft, setDraft] = React.useState<Draft | null>(null);
    const layerRef = React.useRef<HTMLDivElement>(null);
    const viewerRef = React.useRef<HTMLDivElement>(null);
    const shapeRefs = React.useRef(new Map<string, HTMLDivElement>());
    const pendingFocus = React.useRef<string | null | undefined>(undefined);
    const counter = React.useRef(0);
    const drag = React.useRef<DragState | null>(null);

    // Ekleme / silme sonrası odak: yeni / komşu işarete, yoksa görüntüleyiciye.
    React.useEffect(() => {
      const target = pendingFocus.current;
      if (target === undefined) return;
      pendingFocus.current = undefined;
      const el = target ? shapeRefs.current.get(target) : viewerRef.current;
      el?.focus({ preventScroll: true });
    });

    const nameOf = (a: ImageAnnotation, index: number) => a.label || t.defaultLabel(index + 1);

    const nextId = () => {
      if (createId) return createId();
      const taken = new Set(annotations.map((a) => a.id));
      let id: string;
      do {
        counter.current += 1;
        id = `${baseId}-a${counter.current}`;
      } while (taken.has(id));
      return id;
    };

    const add = (shape: Omit<ImageAnnotationBox, keyof ImageAnnotationBase> | Omit<ImageAnnotationPin, keyof ImageAnnotationBase> | Omit<ImageAnnotationPath, keyof ImageAnnotationBase>, focus: boolean) => {
      const label = t.defaultLabel(annotations.length + 1);
      const next = { ...shape, id: nextId(), label, tone: defaultTone } as ImageAnnotation;
      setValue((prev) => [...(prev ?? []), next]);
      setSelectedId(next.id);
      setAnnouncement(t.created(label));
      if (!stickyTool) setTool("select");
      if (focus) pendingFocus.current = next.id;
    };

    const update = (id: string, patch: (a: ImageAnnotation) => ImageAnnotation) =>
      setValue((prev) => (prev ?? []).map((a) => (a.id === id ? patch(a) : a)));

    const remove = (id: string, focusNeighbour: boolean) => {
      const index = annotations.findIndex((a) => a.id === id);
      const target = annotations[index];
      if (!target) return;
      const neighbour = annotations[index + 1] ?? annotations[index - 1] ?? null;
      setValue((prev) => (prev ?? []).filter((a) => a.id !== id));
      setSelectedId(neighbour?.id ?? null);
      setAnnouncement(t.removed(nameOf(target, index)));
      if (focusNeighbour) pendingFocus.current = neighbour?.id ?? null;
    };

    // --- İşaretçi ---------------------------------------------------------
    const toLocal = (event: { clientX: number; clientY: number }): ImageAnnotationPoint | null => {
      const rect = layerRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return null;
      return {
        x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
        y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
      };
    };

    const capture = (event: React.PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      event.preventDefault();
      event.currentTarget.setPointerCapture?.(event.pointerId);
    };

    const onDragMove = (event: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d) return;
      event.stopPropagation();
      const p = toLocal(event);
      if (!p) return;
      if (d.kind === "move") {
        update(d.id, () => moveAnnotation(d.start, p.x - d.origin.x, p.y - d.origin.y));
      } else if (d.kind === "resize") {
        update(d.id, () => resizeBox(d.start, d.corner, p.x - d.origin.x, p.y - d.origin.y, minSize));
      } else if (d.type === "path") {
        const last = d.points[d.points.length - 1];
        if (!last || Math.hypot(p.x - last.x, p.y - last.y) >= 0.004) {
          d.points = [...d.points, { x: r4(p.x), y: r4(p.y) }];
          setDraft({ type: "path", points: d.points });
        }
      } else {
        setDraft({ type: d.type, rect: boxFrom(d.origin, p) });
      }
    };

    const endDrag = (event: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d) return;
      event.stopPropagation();
      event.currentTarget.releasePointerCapture?.(event.pointerId);
      drag.current = null;
      if (d.kind !== "draw") return;
      setDraft(null);
      if (d.type === "path") {
        if (d.points.length >= 2) add({ type: "path", points: d.points }, false);
        return;
      }
      const p = toLocal(event) ?? d.origin;
      const rect = boxFrom(d.origin, p);
      if (rect.width >= minSize && rect.height >= minSize) add({ type: d.type, ...rect }, false);
    };

    const onSurfaceDown = (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.button > 0 || activeTool === "select") return;
      capture(event);
      const p = toLocal(event);
      if (!p) return;
      const origin = { x: r4(p.x), y: r4(p.y) };
      if (activeTool === "point") {
        add({ type: "point", ...origin }, false);
        return;
      }
      drag.current = { kind: "draw", type: activeTool, origin, points: [origin] };
      setDraft(activeTool === "path" ? { type: "path", points: [origin] } : { type: activeTool, rect: { ...origin, width: 0, height: 0 } });
    };

    const onShapeDown = (a: ImageAnnotation) => (event: React.PointerEvent<HTMLDivElement>) => {
      event.stopPropagation();
      if (event.button > 0) return;
      setSelectedId(a.id);
      event.currentTarget.focus({ preventScroll: true });
      if (!editable) return;
      const p = toLocal(event);
      if (!p) return;
      capture(event);
      drag.current = { kind: "move", id: a.id, start: a, origin: p };
    };

    const onHandleDown = (a: ImageAnnotationBox, corner: Corner) => (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.button > 0 || !editable) return;
      const p = toLocal(event);
      if (!p) return;
      capture(event);
      drag.current = { kind: "resize", id: a.id, corner, start: a, origin: p };
    };

    // --- Klavye -----------------------------------------------------------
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

    const onShapeKeyDown = (a: ImageAnnotation) => (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return;
      let handled = true;
      const d = arrowDelta(event);
      if (d) {
        if (!editable) return; // salt okunurda ok tuşları görüntüleyiciyi kaydırır
        update(a.id, (cur) => moveAnnotation(cur, d[0], d[1]));
      } else if (event.key === "Delete" || event.key === "Backspace") {
        if (!editable) return;
        remove(a.id, true);
      } else if (event.key === "Escape") {
        if (selectedId === null) return;
        setSelectedId(null);
      } else if (event.key === "Enter" || event.key === " ") {
        setSelectedId(a.id);
      } else {
        handled = false;
      }
      if (handled) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    const onHandleKeyDown = (a: ImageAnnotationBox, corner: Corner) => (event: React.KeyboardEvent<HTMLButtonElement>) => {
      const d = arrowDelta(event);
      if (!d || !editable) return;
      event.preventDefault();
      event.stopPropagation();
      update(a.id, (cur) => (cur.type === "rect" || cur.type === "ellipse" ? resizeBox(cur, corner, d[0], d[1], minSize) : cur));
    };

    /** Çizim aracı seçiliyken görüntüleyicide Enter: şekli ortaya ekler. */
    const onViewerKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget || event.key !== "Enter") return;
      if (activeTool === "select" || activeTool === "path") return;
      event.preventDefault();
      if (activeTool === "point") add({ type: "point", x: 0.5, y: 0.5 }, true);
      else add({ type: activeTool, x: 0.4, y: 0.4, width: 0.2, height: 0.2 }, true);
    };

    // --- Görünüm ----------------------------------------------------------
    const corners: { corner: Corner; className: string }[] = [
      { corner: "topLeft", className: "-translate-x-1/2 -translate-y-1/2 cursor-nwse-resize" },
      { corner: "topRight", className: "translate-x-1/2 -translate-y-1/2 cursor-nesw-resize" },
      { corner: "bottomLeft", className: "-translate-x-1/2 translate-y-1/2 cursor-nesw-resize" },
      { corner: "bottomRight", className: "translate-x-1/2 translate-y-1/2 cursor-nwse-resize" },
    ];
    const cornerStyle = (r: Rect, corner: Corner): React.CSSProperties => {
      const right = corner === "topRight" || corner === "bottomRight";
      const bottom = corner === "bottomLeft" || corner === "bottomRight";
      return right
        ? { right: pct(1 - r.x - r.width), ...(bottom ? { bottom: pct(1 - r.y - r.height) } : { top: pct(r.y) }) }
        : { left: pct(r.x), ...(bottom ? { bottom: pct(1 - r.y - r.height) } : { top: pct(r.y) }) };
    };

    const pathPoints = (points: ImageAnnotationPoint[]) =>
      points.map((p) => `${r4(p.x * 100)},${r4(p.y * 100)}`).join(" ");

    const shapeStyle = (a: ImageAnnotation): React.CSSProperties => {
      if (a.type === "point") return { left: pct(a.x), top: pct(a.y) };
      if (a.type === "path") {
        const b = getAnnotationBounds(a);
        // İnce çizgiler için tıklanabilir alan 6px genişletilir.
        return {
          left: `calc(${pct(b.x)} - 6px)`,
          top: `calc(${pct(b.y)} - 6px)`,
          width: `calc(${pct(b.width)} + 12px)`,
          height: `calc(${pct(b.height)} + 12px)`,
        };
      }
      return {
        left: pct(a.x),
        top: pct(a.y),
        width: pct(a.width),
        height: pct(a.height),
        borderRadius: a.type === "ellipse" ? "50%" : undefined,
      };
    };

    const paths = annotations.filter((a): a is ImageAnnotationPath => a.type === "path");

    const overlay = (
      <div
        ref={layerRef}
        dir="ltr"
        data-touch-equivalent=""
        data-annotator-layer=""
        className="absolute inset-0"
        onPointerDown={(event) => {
          // Boş alana tıklama seçimi kaldırır (görüntüleyici kaydırması sürer).
          if (event.target === event.currentTarget && activeTool === "select") setSelectedId(null);
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          {paths.map((a) => (
            <polyline
              key={a.id}
              points={pathPoints(a.points)}
              fill="none"
              stroke="currentColor"
              strokeWidth={a.id === selectedId ? 3 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className={toneLine[a.tone]}
            />
          ))}
          {draft?.type === "path" ? (
            <polyline
              points={pathPoints(draft.points)}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeDasharray="4 3"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className={toneLine[defaultTone]}
            />
          ) : null}
        </svg>

        {annotations.map((a, index) => {
          const selected = a.id === selectedId;
          const box = a.type === "rect" || a.type === "ellipse" ? a : null;
          return (
            <React.Fragment key={a.id}>
              <div
                ref={(node) => {
                  if (node) shapeRefs.current.set(a.id, node);
                  else shapeRefs.current.delete(a.id);
                }}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={t.shape(nameOf(a, index), t.types[a.type])}
                aria-describedby={hintId}
                data-annotation-id={a.id}
                data-annotation-type={a.type}
                data-selected={selected || undefined}
                onPointerDown={onShapeDown(a)}
                onPointerMove={onDragMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onDoubleClick={(event) => event.stopPropagation()}
                onFocus={() => setSelectedId(a.id)}
                onKeyDown={onShapeKeyDown(a)}
                className={cn(
                  "absolute outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  editable && activeTool === "select" ? "cursor-move" : "cursor-pointer",
                  a.type === "point"
                    ? cn("size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background shadow-md", toneSolid[a.tone])
                    : a.type === "path"
                      ? cn("rounded-sm", selected && "border border-dashed border-ring")
                      : cn("border-2", toneLine[a.tone], toneFill[a.tone]),
                  selected && a.type !== "path" && "ring-2 ring-ring ring-offset-1 ring-offset-background",
                )}
                style={shapeStyle(a)}
              />
              {box && selected && editable && activeTool === "select"
                ? corners.map(({ corner, className: pos }) => (
                    <button
                      key={corner}
                      type="button"
                      aria-label={`${t.handles[corner]}: ${nameOf(a, index)}`}
                      data-handle={corner}
                      onPointerDown={onHandleDown(box, corner)}
                      onPointerMove={onDragMove}
                      onPointerUp={endDrag}
                      onPointerCancel={endDrag}
                      onDoubleClick={(event) => event.stopPropagation()}
                      onKeyDown={onHandleKeyDown(box, corner)}
                      className={cn(
                        "absolute grid size-6 place-content-center rounded-full outline-none pointer-coarse:size-11 focus-visible:ring-2 focus-visible:ring-ring",
                        pos,
                      )}
                      style={cornerStyle(box, corner)}
                    >
                      <span className="size-3 rounded-full border-2 border-ring bg-background shadow-md" />
                    </button>
                  ))
                : null}
            </React.Fragment>
          );
        })}

        {draft && draft.type !== "path" ? (
          <div
            aria-hidden="true"
            className={cn("pointer-events-none absolute border-2 border-dashed", toneLine[defaultTone], toneFill[defaultTone])}
            style={{
              left: pct(draft.rect.x),
              top: pct(draft.rect.y),
              width: pct(draft.rect.width),
              height: pct(draft.rect.height),
              borderRadius: draft.type === "ellipse" ? "50%" : undefined,
            }}
          />
        ) : null}

        {activeTool !== "select" ? (
          <div
            aria-hidden="true"
            data-draw-surface=""
            className="absolute inset-0 cursor-crosshair touch-none"
            onPointerDown={onSurfaceDown}
            onPointerMove={onDragMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDoubleClick={(event) => event.stopPropagation()}
          />
        ) : null}
      </div>
    );

    const selectedAnnotation = annotations.find((a) => a.id === selectedId) ?? null;
    const toolList: ImageAnnotationTool[] = ["select", ...tools];

    return (
      <div
        ref={ref}
        role="group"
        aria-label={labelProp ?? t.label}
        data-readonly={readOnly || undefined}
        className={cn("flex w-full flex-col gap-3 md:flex-row md:items-start", className)}
        {...props}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {editable ? (
            <div className="flex flex-wrap items-center gap-1">
              <div role="group" aria-label={t.toolbar} aria-describedby={drawHintId} className="flex flex-wrap items-center gap-1">
                {toolList.map((name) => (
                  <Button
                    key={name}
                    type="button"
                    size="icon"
                    variant={activeTool === name ? "secondary" : "ghost"}
                    aria-pressed={activeTool === name}
                    aria-label={t.tools[name]}
                    title={t.tools[name]}
                    data-tool={name}
                    onClick={() => setTool(name)}
                  >
                    <Icon as={TOOL_ICONS[name]} size="sm" />
                  </Button>
                ))}
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="ms-auto"
                aria-label={t.remove}
                title={t.remove}
                disabled={!selectedAnnotation}
                onClick={() => selectedAnnotation && remove(selectedAnnotation.id, false)}
              >
                <Icon as={Trash2} size="sm" />
              </Button>
              <span id={drawHintId} className="sr-only">
                {t.drawHint}
              </span>
            </div>
          ) : null}

          <ImageViewer
            ref={viewerRef}
            src={src}
            alt={alt}
            zoom={zoom}
            defaultZoom={defaultZoom}
            onZoomChange={onZoomChange}
            maxZoom={maxZoom}
            overlay={overlay}
            onKeyDown={onViewerKeyDown}
            className={cn("mx-auto w-full bg-muted", activeTool !== "select" && "cursor-crosshair")}
            style={{
              aspectRatio: String(ratio),
              width: `min(100%, ${maxStageHeight} * ${ratio})`,
            }}
          />
        </div>

        {showList ? (
          <section aria-labelledby={listHeadingId} className="flex w-full flex-col gap-2 md:w-64 md:shrink-0">
            <h3 id={listHeadingId} className="text-sm font-medium text-foreground">
              {t.list} <span className="font-normal text-muted-foreground">({annotations.length})</span>
            </h3>
            {annotations.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t.empty}</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {annotations.map((a, index) => {
                  const isSelected = a.id === selectedId;
                  const inputId = `${baseId}-label-${index}`;
                  return (
                    <li
                      key={a.id}
                      className={cn(
                        "rounded-md border",
                        isSelected ? "border-ring bg-accent/40" : "border-transparent",
                      )}
                    >
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(isSelected ? null : a.id)}
                        className="flex min-h-9 w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm transition-colors duration-fast hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                      >
                        <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", toneSolid[a.tone])} />
                        <span className="min-w-0 flex-1 truncate">{nameOf(a, index)}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">{t.types[a.type]}</span>
                      </button>
                      {isSelected && editable ? (
                        <div className="flex flex-col gap-2 px-2 pb-2 pt-1">
                          <div className="flex flex-col gap-1.5">
                            <Label htmlFor={inputId}>{t.labelField}</Label>
                            <Input
                              id={inputId}
                              value={a.label}
                              onChange={(event) => {
                                const next = event.target.value;
                                update(a.id, (cur) => ({ ...cur, label: next }));
                              }}
                            />
                          </div>
                          <div role="group" aria-label={t.tone} className="flex flex-wrap gap-1">
                            {tones.map((tone) => (
                              <Button
                                key={tone}
                                type="button"
                                size="icon"
                                variant={a.tone === tone ? "secondary" : "ghost"}
                                aria-pressed={a.tone === tone}
                                aria-label={t.tones[tone]}
                                title={t.tones[tone]}
                                onClick={() => update(a.id, (cur) => ({ ...cur, tone }))}
                              >
                                <span aria-hidden="true" className={cn("size-3.5 rounded-full", toneSolid[tone])} />
                              </Button>
                            ))}
                          </div>
                          <Button type="button" variant="outline" size="sm" onClick={() => remove(a.id, false)}>
                            <Icon as={Trash2} size="sm" />
                            {t.remove}
                          </Button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : null}

        <span id={hintId} className="sr-only">
          {editable ? t.hint : t.readOnlyHint}
        </span>
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </div>
    );
  },
);
ImageAnnotator.displayName = "ImageAnnotator";

export { ImageAnnotator };
