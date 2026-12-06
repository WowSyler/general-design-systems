"use client";

import * as React from "react"

/**
 * Controlled / uncontrolled ortak durum yönetimi — DS API sözleşmesi:
 * `value` + `defaultValue` + `onValueChange`.
 *
 * - `value` verilirse bileşen controlled'dır; iç durum yok sayılır.
 * - Verilmezse `defaultValue` ile başlayan iç durum kullanılır.
 * - `onValueChange` her iki modda da yalnızca değer gerçekten değişince çağrılır.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onValueChange,
}: {
  value?: T
  defaultValue: T
  onValueChange?: (next: T) => void
}): [T, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = React.useState<T>(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? (value as T) : inner

  const onChangeRef = React.useRef(onValueChange)
  React.useEffect(() => {
    onChangeRef.current = onValueChange
  })
  const currentRef = React.useRef(current)
  currentRef.current = current

  const setValue = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (prev: T) => T)(currentRef.current) : next
      if (Object.is(resolved, currentRef.current)) return
      if (!controlled) setInner(resolved)
      onChangeRef.current?.(resolved)
    },
    [controlled]
  )

  return [current, setValue]
}
