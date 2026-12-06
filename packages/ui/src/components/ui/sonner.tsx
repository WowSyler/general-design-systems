"use client";

import * as React from "react"
import { Toaster as Sonner, toast } from "sonner"

import { useOptionalDsTheme } from "@/components/theme/theme-provider"

type ToasterProps = React.ComponentProps<typeof Sonner>
type ToasterTheme = NonNullable<ToasterProps["theme"]>

/** `<html>` sınıfından tema: `.dark` → dark, `.light` → light, yoksa system (next-themes `attribute="class"` ile uyumlu). */
function readDocumentTheme(): ToasterTheme {
  const cl = document.documentElement.classList
  if (cl.contains("dark")) return "dark"
  if (cl.contains("light")) return "light"
  return "system"
}

/** SSR güvenli: ilk render "system", ardından `<html>` sınıf değişimlerini izler. */
function useDocumentTheme(enabled: boolean): ToasterTheme {
  const [theme, setTheme] = React.useState<ToasterTheme>("system")
  React.useEffect(() => {
    if (!enabled || typeof document === "undefined") return
    setTheme(readDocumentTheme())
    if (typeof MutationObserver === "undefined") return
    const observer = new MutationObserver(() => setTheme(readDocumentTheme()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [enabled])
  return theme
}

/**
 * Toaster — sonner tabanlı bildirim yığını.
 * Tema önceliği: `theme` prop'u → DsThemeProvider (açık/koyu mod + ltr/rtl) →
 * `<html>` üzerindeki `dark`/`light` sınıfı (next-themes vb.) → "system".
 * next-themes'e bağımlılık yoktur. Bildirim göstermek için `toast()` kullanın.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const ds = useOptionalDsTheme()
  const documentTheme = useDocumentTheme(!ds && props.theme === undefined)
  const theme = ds ? ds.resolvedMode : documentTheme

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      dir={ds?.dir}
      className="toaster group z-toast"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster, toast }
