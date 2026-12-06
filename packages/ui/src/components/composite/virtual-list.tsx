"use client"
/**
 * VirtualList — uzun listeler için pencereli (windowed) render; bağımlılıksız.
 *
 * - Yalnızca görünür aralık + `overscan` kadar öğe DOM'a basılır.
 * - Sabit yükseklik (`itemHeight: number | (index) => number`) ya da tahmini
 *   yükseklik (`estimateItemHeight`) + otomatik ölçüm (ResizeObserver) desteklenir.
 *   Ölçülemeyen (0) öğe tahmini yükseklikte kalır.
 * - `ref` → `{ scrollToIndex(index, { align }), scrollToOffset(px), element }`.
 * - Erişilebilirlik: kök `role="list"` (varsayılan) ya da `role="listbox"`;
 *   öğelere `aria-setsize` / `aria-posinset` verilir (ekran okuyucu tüm listenin
 *   boyutunu bilir). Kök odaklanabilir kaydırma alanıdır (PageUp/PageDown).
 *   `listbox` modunda ↑/↓/Home/End/PageUp/PageDown etkin öğeyi taşır
 *   (`aria-activedescendant`), Enter `onItemActivate` çağırır; etkin öğe pencere
 *   dışına kaysa da DOM'da tutulur.
 * - Yükseklik: `height` (px ya da CSS değeri) verin ya da üst öğe sınırlasın.
 *
 * DataTable ile: DataTable satırları sanallaştırmaz; binlerce satır için
 * `VirtualList` + `role="listbox"` ya da satır başına `ListRow` kullanın
 * (story: "Composites/VirtualList › DataTable satırları").
 */
import * as React from "react"

import { cn } from "@/lib/utils"
import { useControllableState } from "@/hooks/use-controllable-state"

export type VirtualListAlign = "start" | "center" | "end" | "auto"

export interface VirtualListHandle {
  /** İndeksteki öğeyi görünür alana kaydırır. Varsayılan hizalama `auto`. */
  scrollToIndex: (index: number, options?: { align?: VirtualListAlign; behavior?: ScrollBehavior }) => void
  /** Piksel ofsetine kaydırır. */
  scrollToOffset: (offset: number, options?: { behavior?: ScrollBehavior }) => void
  /** Kaydırma kabı. */
  readonly element: HTMLDivElement | null
}

export interface VirtualListProps<T>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "role" | "onScroll"> {
  items: readonly T[]
  renderItem: (item: T, index: number, state: { active: boolean }) => React.ReactNode
  /** Kararlı anahtar; verilmezse indeks kullanılır. */
  getKey?: (item: T, index: number) => React.Key
  /** Sabit yükseklik (px) ya da indeks başına fonksiyon. Verilirse ölçüm yapılmaz. */
  itemHeight?: number | ((index: number) => number)
  /** Ölçülene kadar kullanılacak tahmini yükseklik (px). Varsayılan 40. */
  estimateItemHeight?: number
  /** Görünür alanın dışında, iki yönde ek render edilecek öğe sayısı. Varsayılan 4. */
  overscan?: number
  /** Kap yüksekliği (px ya da CSS uzunluğu). */
  height?: number | string
  /** Öğeler arası boşluk (px). */
  gap?: number
  role?: "list" | "listbox"
  /** listbox modunda etkin (odaklı) öğe indeksi. */
  activeIndex?: number
  defaultActiveIndex?: number
  onActiveIndexChange?: (index: number) => void
  /** listbox modunda Enter / tıklama. */
  onItemActivate?: (index: number) => void
  /** Render edilen aralık değiştiğinde (sonsuz yükleme için). */
  onRangeChange?: (range: { start: number; end: number }) => void
  onScroll?: React.UIEventHandler<HTMLDivElement>
  /** Öğe sarmalayıcısına ek sınıf. */
  itemClassName?: string
}

/** Sıralı ofsetlerde `value`'yu içeren öğe indeksi (ikili arama). */
function findIndex(offsets: number[], value: number): number {
  let lo = 0
  let hi = offsets.length - 2
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if ((offsets[mid] ?? 0) <= value) lo = mid
    else hi = mid - 1
  }
  return Math.max(0, lo)
}

/**
 * Saf aralık hesabı (test edilebilir): ofset tablosu, kaydırma konumu ve
 * görünür yükseklikten `[start, end]` (dahil) aralığını döndürür.
 */
export function computeVirtualRange(
  offsets: number[],
  scrollTop: number,
  viewportHeight: number,
  overscan: number
): { start: number; end: number } {
  const count = offsets.length - 1
  if (count <= 0) return { start: 0, end: -1 }
  const first = findIndex(offsets, scrollTop)
  let last = first
  while (last < count - 1 && (offsets[last + 1] ?? 0) < scrollTop + viewportHeight) last++
  return { start: Math.max(0, first - overscan), end: Math.min(count - 1, last + overscan) }
}

const DEFAULT_VIEWPORT = 400

function VirtualListInner<T>(
  {
    items,
    renderItem,
    getKey,
    itemHeight,
    estimateItemHeight = 40,
    overscan = 4,
    height,
    gap = 0,
    role = "list",
    activeIndex: activeIndexProp,
    defaultActiveIndex = -1,
    onActiveIndexChange,
    onItemActivate,
    onRangeChange,
    onScroll,
    onKeyDown,
    itemClassName,
    className,
    style,
    id: idProp,
    ...props
  }: VirtualListProps<T>,
  ref: React.ForwardedRef<VirtualListHandle>
) {
  const scrollRef = React.useRef<HTMLDivElement | null>(null)
  const autoId = React.useId()
  const id = idProp ?? autoId
  const count = items.length

  const [scrollTop, setScrollTop] = React.useState(0)
  const [viewport, setViewport] = React.useState(
    typeof height === "number" ? height : DEFAULT_VIEWPORT
  )
  const measured = React.useRef(new Map<React.Key, number>())
  const [measureVersion, setMeasureVersion] = React.useState(0)

  const keyOf = React.useCallback(
    (index: number): React.Key => (getKey ? getKey(items[index] as T, index) : index),
    [getKey, items]
  )

  const sizeOf = React.useCallback(
    (index: number): number => {
      if (typeof itemHeight === "number") return itemHeight
      if (typeof itemHeight === "function") return itemHeight(index)
      return measured.current.get(keyOf(index)) ?? estimateItemHeight
    },
    // measureVersion ölçüm değiştiğinde tabloyu yeniden kurar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemHeight, keyOf, estimateItemHeight, measureVersion]
  )

  const offsets = React.useMemo(() => {
    const out = new Array<number>(count + 1)
    out[0] = 0
    for (let i = 0; i < count; i++) out[i + 1] = (out[i] ?? 0) + sizeOf(i) + (i < count - 1 ? gap : 0)
    return out
  }, [count, sizeOf, gap])
  const totalSize = offsets[count] ?? 0

  // Görünür yükseklik: gerçek ölçüm, yoksa (jsdom/SSR) sayısal `height`.
  React.useLayoutEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const update = () => {
      const h = el.clientHeight
      setViewport(h > 0 ? h : typeof height === "number" ? height : DEFAULT_VIEWPORT)
    }
    update()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [height])

  const { start, end } = computeVirtualRange(offsets, scrollTop, viewport, overscan)

  const onRangeChangeRef = React.useRef(onRangeChange)
  React.useEffect(() => {
    onRangeChangeRef.current = onRangeChange
  })
  React.useEffect(() => {
    onRangeChangeRef.current?.({ start, end })
  }, [start, end])

  // Dinamik ölçüm: öğe boyutu değişince tabloyu güncelle.
  const observerRef = React.useRef<ResizeObserver | null>(null)
  const keyMap = React.useRef(new Map<string, React.Key>())
  const measureEl = React.useCallback((el: HTMLElement) => {
    const key = el.dataset.vkey
    if (key === undefined) return
    const h = el.getBoundingClientRect().height
    if (h <= 0) return
    const k = keyMap.current.get(key)
    if (k === undefined) return
    if (measured.current.get(k) !== h) {
      measured.current.set(k, h)
      setMeasureVersion((v) => v + 1)
    }
  }, [])
  React.useEffect(
    () => () => {
      observerRef.current?.disconnect()
      observerRef.current = null
    },
    []
  )

  const itemRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      if (!el || itemHeight !== undefined) return undefined
      measureEl(el)
      if (!observerRef.current && typeof ResizeObserver !== "undefined") {
        observerRef.current = new ResizeObserver((entries) => {
          for (const entry of entries) measureEl(entry.target as HTMLElement)
        })
      }
      const observer = observerRef.current
      observer?.observe(el)
      return () => observer?.unobserve(el)
    },
    [itemHeight, measureEl]
  )

  const scrollToOffset = React.useCallback(
    (offset: number, options?: { behavior?: ScrollBehavior }) => {
      const el = scrollRef.current
      const max = Math.max(0, totalSize - viewport)
      const target = Math.max(0, Math.min(offset, max))
      if (el) {
        if (options?.behavior && typeof el.scrollTo === "function") {
          el.scrollTo({ top: target, behavior: options.behavior })
        } else {
          el.scrollTop = target
        }
      }
      // jsdom'da / layout yokken scroll olayı gelmeyebilir; aralığı doğrudan güncelle.
      setScrollTop(target)
    },
    [totalSize, viewport]
  )

  const scrollToIndex = React.useCallback(
    (index: number, options?: { align?: VirtualListAlign; behavior?: ScrollBehavior }) => {
      if (count === 0) return
      const i = Math.max(0, Math.min(count - 1, index))
      const itemStart = offsets[i] ?? 0
      const itemEnd = itemStart + sizeOf(i)
      const current = scrollRef.current?.scrollTop || scrollTop
      let align = options?.align ?? "auto"
      if (align === "auto") {
        if (itemStart >= current && itemEnd <= current + viewport) return
        align = itemStart < current ? "start" : "end"
      }
      const target =
        align === "start"
          ? itemStart
          : align === "end"
            ? itemEnd - viewport
            : itemStart - (viewport - (itemEnd - itemStart)) / 2
      scrollToOffset(target, { behavior: options?.behavior })
    },
    [count, offsets, sizeOf, scrollTop, viewport, scrollToOffset]
  )

  React.useImperativeHandle(
    ref,
    () => ({
      scrollToIndex,
      scrollToOffset,
      get element() {
        return scrollRef.current
      },
    }),
    [scrollToIndex, scrollToOffset]
  )

  const isListbox = role === "listbox"
  const [activeIndex, setActiveIndex] = useControllableState({
    value: activeIndexProp,
    defaultValue: defaultActiveIndex,
    onValueChange: onActiveIndexChange,
  })
  const hasActive = isListbox && activeIndex >= 0 && activeIndex < count

  const moveActive = (next: number) => {
    const i = Math.max(0, Math.min(count - 1, next))
    setActiveIndex(i)
    scrollToIndex(i)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || !isListbox || count === 0) return
    const pageSize = Math.max(1, Math.floor(viewport / estimateItemHeight))
    const from = activeIndex < 0 ? -1 : activeIndex
    switch (event.key) {
      case "ArrowDown":
        moveActive(from + 1)
        break
      case "ArrowUp":
        moveActive(from < 0 ? 0 : from - 1)
        break
      case "Home":
        moveActive(0)
        break
      case "End":
        moveActive(count - 1)
        break
      case "PageDown":
        moveActive(from + pageSize)
        break
      case "PageUp":
        moveActive(from - pageSize)
        break
      case "Enter":
      case " ":
        if (from >= 0) onItemActivate?.(from)
        break
      default:
        return
    }
    event.preventDefault()
  }

  const indices: number[] = []
  for (let i = start; i <= end; i++) indices.push(i)
  if (hasActive && (activeIndex < start || activeIndex > end)) indices.push(activeIndex)

  keyMap.current.clear()
  const optionId = (i: number) => `${id}-item-${i}`

  return (
    <div
      ref={scrollRef}
      id={id}
      role={role}
      tabIndex={0}
      aria-activedescendant={hasActive ? optionId(activeIndex) : undefined}
      onScroll={(event) => {
        setScrollTop(event.currentTarget.scrollTop)
        onScroll?.(event)
      }}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative overflow-y-auto overscroll-contain rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
        className
      )}
      style={{ height, ...style }}
      {...props}
    >
      <div style={{ height: totalSize, position: "relative", width: "100%" }}>
        {indices.map((index) => {
          const item = items[index] as T
          const key = keyOf(index)
          const vkey = String(key)
          keyMap.current.set(vkey, key)
          const active = hasActive && index === activeIndex
          return (
            <div
              key={key}
              ref={itemRef}
              id={optionId(index)}
              data-vkey={vkey}
              data-index={index}
              role={isListbox ? "option" : "listitem"}
              aria-selected={isListbox ? active : undefined}
              aria-setsize={count}
              aria-posinset={index + 1}
              data-active={active ? "" : undefined}
              onClick={
                isListbox
                  ? () => {
                      setActiveIndex(index)
                      onItemActivate?.(index)
                    }
                  : undefined
              }
              className={cn(
                "absolute inset-x-0 top-0",
                isListbox && "cursor-default data-[active]:bg-accent data-[active]:text-accent-foreground",
                itemClassName
              )}
              style={{
                transform: `translateY(${offsets[index] ?? 0}px)`,
                height: itemHeight !== undefined ? sizeOf(index) : undefined,
              }}
            >
              {renderItem(item, index, { active })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Pencereli uzun liste. Generic: `<VirtualList<Order> items={…} renderItem={…} />`. */
const VirtualList = React.forwardRef(VirtualListInner) as (<T>(
  props: VirtualListProps<T> & { ref?: React.Ref<VirtualListHandle> }
) => React.ReactElement | null) & { displayName?: string }
VirtualList.displayName = "VirtualList"

export { VirtualList }
