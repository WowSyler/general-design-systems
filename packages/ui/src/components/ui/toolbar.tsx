"use client"
/**
 * Toolbar — gruplanmış düğme / toggle / bağlantı / ayraç çubuğu
 * (WAI-ARIA toolbar), Radix `@radix-ui/react-toolbar` üzerine.
 *
 * - Roving tabindex: çubuk tek bir Tab durağıdır; ok tuşları odağı taşır
 *   (yatayda ←/→, dikeyde ↑/↓; Home/End uçlara). Odak taşımak bir şey
 *   ETKİNLEŞTİRMEZ (radyo grubundan farkı budur); Enter/Space etkinleştirir.
 * - RTL: `dir` prop'u → `DirectionProvider` (DsThemeProvider) → belge / üst
 *   öğenin hesaplanmış `direction` değeri sırasıyla çözülür; RTL'de ←/→ yer değiştirir.
 * - `ToolbarToggleGroup` tekli/çoklu seçim (`type`), öğeleri `Toggle` görünümündedir.
 * - Erişilebilir ad için `aria-label` verin (ör. "Metin biçimlendirme").
 */
import * as React from "react"
import * as ToolbarPrimitive from "@radix-ui/react-toolbar"
import { useDirection } from "@radix-ui/react-direction"
import { type VariantProps } from "class-variance-authority"

import { cn, isRtl } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { toggleVariants } from "@/components/ui/toggle"

type ToolbarSize = "sm" | "md" | "lg"

const ToolbarContext = React.createContext<{ size: ToolbarSize }>({ size: "sm" })

const Toolbar = React.forwardRef<
  React.ElementRef<typeof ToolbarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Root> & {
    /** Düğme / toggle boyutu. Varsayılan `sm`. */
    size?: ToolbarSize
  }
>(({ className, dir: dirProp, orientation = "horizontal", size = "sm", ...props }, forwardedRef) => {
  const contextDir = useDirection()
  const innerRef = React.useRef<HTMLDivElement | null>(null)
  const [domDir, setDomDir] = React.useState<"ltr" | "rtl">("ltr")
  React.useLayoutEffect(() => {
    if (dirProp) return
    setDomDir(isRtl(innerRef.current) ? "rtl" : "ltr")
  }, [dirProp])
  const dir = dirProp ?? (contextDir === "rtl" ? "rtl" : domDir)

  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      innerRef.current = node
      if (typeof forwardedRef === "function") forwardedRef(node)
      else if (forwardedRef) forwardedRef.current = node
    },
    [forwardedRef]
  )

  return (
    <ToolbarContext.Provider value={{ size }}>
      <ToolbarPrimitive.Root
        ref={setRef}
        dir={dir}
        orientation={orientation}
        className={cn(
          "group flex w-max min-w-0 max-w-full gap-1 rounded-md border bg-background p-1 shadow-sm",
          orientation === "vertical" ? "flex-col items-stretch" : "flex-wrap items-center",
          className
        )}
        {...props}
      />
    </ToolbarContext.Provider>
  )
})
Toolbar.displayName = ToolbarPrimitive.Root.displayName

const ToolbarButton = React.forwardRef<
  React.ElementRef<typeof ToolbarPrimitive.Button>,
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Button> & {
    variant?: VariantProps<typeof buttonVariants>["variant"]
    size?: VariantProps<typeof buttonVariants>["size"]
  }
>(({ className, variant = "ghost", size, ...props }, ref) => {
  const ctx = React.useContext(ToolbarContext)
  return (
    <ToolbarPrimitive.Button
      ref={ref}
      className={cn(buttonVariants({ variant, size: size ?? ctx.size }), className)}
      {...props}
    />
  )
})
ToolbarButton.displayName = ToolbarPrimitive.Button.displayName

const ToolbarLink = React.forwardRef<
  React.ElementRef<typeof ToolbarPrimitive.Link>,
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Link>
>(({ className, ...props }, ref) => {
  const ctx = React.useContext(ToolbarContext)
  return (
    <ToolbarPrimitive.Link
      ref={ref}
      className={cn(buttonVariants({ variant: "link", size: ctx.size }), className)}
      {...props}
    />
  )
})
ToolbarLink.displayName = ToolbarPrimitive.Link.displayName

const ToolbarToggleGroup = React.forwardRef<
  React.ElementRef<typeof ToolbarPrimitive.ToggleGroup>,
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.ToggleGroup>
>(({ className, ...props }, ref) => (
  <ToolbarPrimitive.ToggleGroup
    ref={ref}
    // Radix çoklu toggle grubu role="toolbar" verir; toolbar içinde iç içe toolbar
    // yerine `group` (tekli grup radiogroup kalır).
    role={props.type === "multiple" ? "group" : undefined}
    className={cn("flex items-center gap-1 group-data-[orientation=vertical]:flex-col", className)}
    {...props}
  />
))
ToolbarToggleGroup.displayName = ToolbarPrimitive.ToggleGroup.displayName

const ToolbarToggleItem = React.forwardRef<
  React.ElementRef<typeof ToolbarPrimitive.ToggleItem>,
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.ToggleItem> &
    VariantProps<typeof toggleVariants>
>(({ className, variant, size, ...props }, ref) => {
  const ctx = React.useContext(ToolbarContext)
  return (
    <ToolbarPrimitive.ToggleItem
      ref={ref}
      className={cn(
        toggleVariants({ variant, size: size ?? ctx.size }),
        "focus-visible:ring-2 focus-visible:ring-offset-2 ring-offset-background",
        className
      )}
      {...props}
    />
  )
})
ToolbarToggleItem.displayName = ToolbarPrimitive.ToggleItem.displayName

const ToolbarSeparator = React.forwardRef<
  React.ElementRef<typeof ToolbarPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <ToolbarPrimitive.Separator
    ref={ref}
    className={cn(
      "mx-1 w-px self-stretch bg-border data-[orientation=horizontal]:mx-0 data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-auto",
      className
    )}
    {...props}
  />
))
ToolbarSeparator.displayName = ToolbarPrimitive.Separator.displayName

export {
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  ToolbarToggleGroup,
  ToolbarToggleItem,
  ToolbarSeparator,
}
