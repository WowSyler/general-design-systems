/**
 * Grafik etkileşimi ortak yardımcıları: seçim durumu (denetimli/denetimsiz),
 * koordinat → indeks eşlemesi ve yatay sürükleme ile seçim (PanResponder).
 */
import * as React from "react";
import { PanResponder, type GestureResponderHandlers } from "react-native";

import type { ViewRef } from "../internal/rnTypes";

/** Seçim geri çağrısı: indeks ve veri; seçim kalkınca (null, null). */
export type ChartSelectHandler<T> = (index: number | null, datum: T | null) => void;

export interface ChartSelectionProps<T> {
  /** Nokta/çubuk/dilim seçilince çağrılır. Verilince grafik etkileşimli olur. */
  onSelect?: ChartSelectHandler<T>;
  /** Denetimli seçili indeks (null: seçim yok). */
  selectedIndex?: number | null;
  /** Denetimsiz başlangıç seçimi. */
  defaultSelectedIndex?: number | null;
  /** Etkileşimi açıkça aç/kapat (varsayılan: onSelect ya da selectedIndex verildiyse). */
  interactive?: boolean;
  /** Seçimde ipucu balonu; varsayılan true. */
  showTooltip?: boolean;
  /** Etkileşimli grafikte ekran okuyucu ipucu; varsayılan sözlükten. */
  accessibilityHint?: string;
}

/** Bant (çubuk) indeksi: x konumu → eşit genişlikli bantlardan biri. */
export function bandIndex(x: number, width: number, count: number): number {
  if (count <= 0 || width <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.floor((x / width) * count)));
}

/** Nokta indeksi: kenar boşluklu eşit aralıklı noktalardan en yakını. */
export function nearestIndex(x: number, width: number, count: number, pad = 0): number {
  if (count <= 1 || width <= pad * 2) return 0;
  const step = (width - pad * 2) / (count - 1);
  return Math.max(0, Math.min(count - 1, Math.round((x - pad) / step)));
}

export function useChartSelection<T>(
  data: ReadonlyArray<T>,
  { onSelect, selectedIndex, defaultSelectedIndex = null, interactive }: ChartSelectionProps<T>,
): { active: boolean; index: number | null; select: (index: number | null) => void; toggle: (index: number) => void } {
  const controlled = selectedIndex !== undefined;
  const [internal, setInternal] = React.useState<number | null>(defaultSelectedIndex);
  const raw = controlled ? selectedIndex : internal;
  const index = raw !== null && raw >= 0 && raw < data.length ? raw : null;
  const active = interactive ?? (onSelect !== undefined || selectedIndex !== undefined);

  const select = React.useCallback(
    (next: number | null) => {
      if (next === index) return;
      if (!controlled) setInternal(next);
      onSelect?.(next, next === null ? null : (data[next] ?? null));
    },
    [index, controlled, onSelect, data],
  );
  const toggle = React.useCallback((i: number) => select(i === index ? null : i), [index, select]);
  return { active, index, select, toggle };
}

/**
 * Yatay sürükleme ile seçim. Dokunma (tap) alt öğelerin Pressable'larına
 * bırakılır; yatay hareket başlayınca bu yanıtlayıcı devralır.
 */
export function useDragSelect(
  enabled: boolean,
  toIndex: (x: number) => number,
  onIndex: (index: number) => void,
): { ref: React.RefObject<ViewRef>; handlers: GestureResponderHandlers | Record<string, never> } {
  const ref = React.useRef<ViewRef>(null);
  const originX = React.useRef(0);
  const latest = React.useRef({ toIndex, onIndex });
  latest.current = { toIndex, onIndex };

  const responder = React.useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: (e) => {
          const { pageX, locationX } = e.nativeEvent;
          originX.current = pageX - locationX;
          ref.current?.measure?.((_x, _y, _w, _h, px) => {
            if (typeof px === "number" && Number.isFinite(px)) originX.current = px;
          });
        },
        onPanResponderMove: (_e, g) => {
          latest.current.onIndex(latest.current.toIndex(g.moveX - originX.current));
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [],
  );
  return { ref: ref as React.RefObject<ViewRef>, handlers: enabled ? responder.panHandlers : {} };
}
