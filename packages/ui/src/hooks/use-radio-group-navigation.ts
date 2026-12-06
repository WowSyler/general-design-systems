"use client";

import * as React from "react"

import { logicalArrowKey } from "@/lib/utils"

export interface RadioGroupNavigationItem {
  value: string
  disabled?: boolean
}

/**
 * WAI-ARIA radio group klavye deseni (dahili yardımcı):
 * - Roving tabindex: yalnızca seçili öğe (yoksa ilk etkin öğe) Tab ile odaklanır.
 * - Ok tuşları odağı taşır ve seçer (döngüsel; RTL'de Sol/Sağ yer değiştirir).
 * - Home / End ilk / son etkin öğeye gider.
 * Devre dışı öğeler atlanır.
 */
export function useRadioGroupNavigation({
  items,
  value,
  onSelect,
}: {
  items: RadioGroupNavigationItem[]
  value: string | undefined
  onSelect: (value: string) => void
}) {
  const refs = React.useRef<Array<HTMLElement | null>>([])

  const enabled: number[] = []
  items.forEach((item, index) => {
    if (!item.disabled) enabled.push(index)
  })
  const selectedIndex = items.findIndex(
    (item) => item.value === value && !item.disabled
  )
  const tabStop = selectedIndex >= 0 ? selectedIndex : (enabled[0] ?? -1)

  const move = (from: number, key: string): number | undefined => {
    if (enabled.length === 0) return undefined
    const pos = enabled.indexOf(from)
    switch (key) {
      case "ArrowRight":
      case "ArrowDown":
        return enabled[pos < 0 ? 0 : (pos + 1) % enabled.length]
      case "ArrowLeft":
      case "ArrowUp":
        return enabled[pos < 0 ? enabled.length - 1 : (pos - 1 + enabled.length) % enabled.length]
      case "Home":
        return enabled[0]
      case "End":
        return enabled[enabled.length - 1]
      default:
        return undefined
    }
  }

  const getItemProps = (index: number) => ({
    ref: (el: HTMLElement | null) => {
      refs.current[index] = el
    },
    tabIndex: index === tabStop ? 0 : -1,
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      const next = move(index, logicalArrowKey(event.key, event.currentTarget))
      if (next === undefined) return
      event.preventDefault()
      refs.current[next]?.focus()
      const item = items[next]
      if (item) onSelect(item.value)
    },
  })

  return { getItemProps }
}
