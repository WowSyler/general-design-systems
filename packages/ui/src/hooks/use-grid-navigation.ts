"use client";

import * as React from "react"

import { logicalArrowKey } from "@/lib/utils"

export interface GridPosition {
  row: number
  col: number
}

/**
 * WAI-ARIA grid deseni (dahili yardımcı) — hücreler arası roving tabindex:
 * - Yalnızca etkin hücre `tabIndex=0`; ok tuşları odağı taşır (RTL'de Sol/Sağ ters).
 * - Home / End satırın ilk / son hücresi; Ctrl+Home / Ctrl+End ilk / son satır.
 * - PageUp / PageDown `pageRows` satır atlar.
 * Hücreler `data-grid-cell="row:col"` ile işaretlenir; odak, grid kökü içinde aranır.
 */
export function useGridNavigation({
  rowCount,
  colCount,
  pageRows = 4,
}: {
  rowCount: number
  colCount: number
  pageRows?: number
}) {
  const rootRef = React.useRef<HTMLElement | null>(null)
  const [active, setActiveState] = React.useState<GridPosition>({ row: 0, col: 0 })
  const focusPending = React.useRef(false)

  const clamp = React.useCallback(
    (p: GridPosition): GridPosition => ({
      row: Math.max(0, Math.min(rowCount - 1, p.row)),
      col: Math.max(0, Math.min(colCount - 1, p.col)),
    }),
    [rowCount, colCount]
  )

  const current = clamp(active)

  const setActive = React.useCallback(
    (p: GridPosition, focus = false) => {
      focusPending.current = focus
      setActiveState(clamp(p))
    },
    [clamp]
  )

  React.useLayoutEffect(() => {
    if (!focusPending.current) return
    focusPending.current = false
    const el = rootRef.current?.querySelector<HTMLElement>(
      `[data-grid-cell="${current.row}:${current.col}"]`
    )
    el?.focus()
  })

  /** Hücrenin klavye olayını işler; işlendiyse yeni konumu döndürür. */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>): GridPosition | undefined => {
    const key = logicalArrowKey(event.key, event.currentTarget)
    let next: GridPosition | undefined
    switch (key) {
      case "ArrowDown":
        next = { ...current, row: current.row + 1 }
        break
      case "ArrowUp":
        next = { ...current, row: current.row - 1 }
        break
      case "ArrowRight":
        next = { ...current, col: current.col + 1 }
        break
      case "ArrowLeft":
        next = { ...current, col: current.col - 1 }
        break
      case "Home":
        next = event.ctrlKey ? { row: 0, col: 0 } : { ...current, col: 0 }
        break
      case "End":
        next = event.ctrlKey
          ? { row: rowCount - 1, col: colCount - 1 }
          : { ...current, col: colCount - 1 }
        break
      case "PageDown":
        next = { ...current, row: current.row + pageRows }
        break
      case "PageUp":
        next = { ...current, row: current.row - pageRows }
        break
      default:
        return undefined
    }
    event.preventDefault()
    const clamped = clamp(next)
    setActive(clamped, true)
    return clamped
  }

  const cellProps = (row: number, col: number) => ({
    "data-grid-cell": `${row}:${col}`,
    tabIndex: current.row === row && current.col === col ? 0 : -1,
    onFocus: () => {
      if (current.row !== row || current.col !== col) setActiveState({ row, col })
    },
  })

  return { rootRef, active: current, setActive, handleKeyDown, cellProps }
}
