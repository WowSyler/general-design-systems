"use client"

/**
 * Drawer — vaul tabanlı alt çekmece.
 *
 * Snap noktaları (eski `BottomSheetDraggable` yerine):
 * - `snapPoints`: viewport oranı (0–1) veya piksel (`"320px"`) dizisi, artan sırada.
 * - `activeSnapPoint` + `defaultActiveSnapPoint` + `setActiveSnapPoint`:
 *   kontrollü / kontrolsüz aktif snap (vaul adlandırması korunur).
 * - `fadeFromIndex`: overlay'in hangi snap'ten itibaren karardığı.
 *
 * Görünüm: `DrawerContent variant="sheet"` eski BottomSheetDraggable görselini
 * (yuvarlak üst köşe, sm:max-w-lg, kavrama kolu, başlık + kapatma, kaydırılan
 * gövde, buzlu alt aksiyon alanı) verir; `surface="card"` kart zemini.
 * Sheet kavrama kolu klavyeyle snap'ler arasında gezinir: ↑ büyüt, ↓ küçült /
 * kapat, Home en büyük, End en küçük.
 */
import * as React from "react"
import { X } from "lucide-react"
import { Drawer as DrawerPrimitive } from "vaul"

import { useModalContentRef } from "@/lib/modal-inert"
import { cn } from "@/lib/utils"
import { useDsMessagesFor } from "@/lib/i18n-core";
import { drawerMessages } from "@/lib/dict/drawer";
import { useControllableState } from "@/hooks/use-controllable-state"

export type DrawerSnapPoint = number | string

interface DrawerContextValue {
  snapPoints?: DrawerSnapPoint[]
  activeSnapPoint: DrawerSnapPoint | null
  setActiveSnapPoint: (next: DrawerSnapPoint | null) => void
  dismissible: boolean
  setOpen: (open: boolean) => void
}

const DrawerContext = React.createContext<DrawerContextValue | null>(null)

export type DrawerProps = React.ComponentProps<typeof DrawerPrimitive.Root> & {
  /** Kontrolsüz başlangıç snap noktası; verilmezse ilk snap noktası. */
  defaultActiveSnapPoint?: DrawerSnapPoint | null
}

const Drawer = ({
  shouldScaleBackground = true,
  open: openProp,
  defaultOpen,
  onOpenChange,
  activeSnapPoint: activeSnapPointProp,
  defaultActiveSnapPoint,
  setActiveSnapPoint: setActiveSnapPointProp,
  dismissible = true,
  ...props
}: DrawerProps) => {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen ?? false,
    onValueChange: onOpenChange,
  })
  const snapPoints = props.snapPoints
  const hasSnapPoints = Boolean(snapPoints && snapPoints.length > 0)
  const [activeSnapPoint, setActiveSnapPoint] = useControllableState<
    DrawerSnapPoint | null
  >({
    value: activeSnapPointProp,
    defaultValue: defaultActiveSnapPoint ?? snapPoints?.[0] ?? null,
    onValueChange: setActiveSnapPointProp,
  })

  const context = React.useMemo<DrawerContextValue>(
    () => ({
      snapPoints: hasSnapPoints ? snapPoints : undefined,
      activeSnapPoint,
      setActiveSnapPoint,
      dismissible,
      setOpen,
    }),
    [hasSnapPoints, snapPoints, activeSnapPoint, setActiveSnapPoint, dismissible, setOpen]
  )

  const snapProps = hasSnapPoints
    ? { activeSnapPoint, setActiveSnapPoint }
    : {}

  return (
    <DrawerContext.Provider value={context}>
      <DrawerPrimitive.Root
        shouldScaleBackground={shouldScaleBackground}
        open={open}
        onOpenChange={setOpen}
        dismissible={dismissible}
        {...snapProps}
        {...(props as React.ComponentProps<typeof DrawerPrimitive.Root>)}
      />
    </DrawerContext.Provider>
  )
}
Drawer.displayName = "Drawer"

const DrawerTrigger = DrawerPrimitive.Trigger

const DrawerPortal = DrawerPrimitive.Portal

const DrawerClose = DrawerPrimitive.Close

const DrawerOverlay = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-modal bg-black/60 backdrop-blur-[2px]",
      className
    )}
    {...props}
  />
))
DrawerOverlay.displayName = DrawerPrimitive.Overlay.displayName

export type DrawerContentVariant = "default" | "sheet"

const DrawerVariantContext = React.createContext<DrawerContentVariant>("default")

const sheetSurfaceClasses = {
  background: "bg-background text-foreground border-border",
  card: "bg-card text-card-foreground border-border",
} as const

export interface DrawerContentProps
  extends React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> {
  /** `default`: shadcn çekmece. `sheet`: kavrama kollu alt sayfa (eski BottomSheetDraggable). */
  variant?: DrawerContentVariant
  /** Yalnızca `sheet`: zemin. */
  surface?: keyof typeof sheetSurfaceClasses
  /** Yalnızca `sheet`: kavrama kolu aria etiketi. */
  handleLabel?: string
}

function SheetHandle({ label }: { label: string }) {
  const ctx = React.useContext(DrawerContext)
  const snaps = ctx?.snapPoints
  const bar = (
    <span
      aria-hidden="true"
      className="h-1.5 w-12 rounded-full bg-muted-foreground/30 transition-all duration-200 group-hover:bg-muted-foreground/50 group-active:w-16"
    />
  )
  const wrapperClassName =
    "group flex w-full shrink-0 cursor-grab items-center justify-center pb-2 pt-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background active:cursor-grabbing"

  if (!ctx || !snaps) {
    return <div className={wrapperClassName}>{bar}</div>
  }

  const lastIndex = snaps.length - 1
  const activeIndex = Math.max(0, snaps.indexOf(ctx.activeSnapPoint as DrawerSnapPoint))

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault()
      ctx.setActiveSnapPoint(snaps[Math.min(lastIndex, activeIndex + 1)]!)
    } else if (event.key === "ArrowDown") {
      event.preventDefault()
      if (activeIndex === 0) {
        if (ctx.dismissible) ctx.setOpen(false)
      } else {
        ctx.setActiveSnapPoint(snaps[activeIndex - 1]!)
      }
    } else if (event.key === "Home") {
      event.preventDefault()
      ctx.setActiveSnapPoint(snaps[lastIndex]!)
    } else if (event.key === "End") {
      event.preventDefault()
      ctx.setActiveSnapPoint(snaps[0]!)
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onKeyDown={onKeyDown}
      style={{ touchAction: "none" }}
      className={wrapperClassName}
    >
      {bar}
    </button>
  )
}

const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Content>,
  DrawerContentProps
>(
  (
    {
      className,
      children,
      variant = "default",
      surface = "background",
      handleLabel,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ drawer: drawerMessages })
    const contentRef = useModalContentRef(ref)
    return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        ref={contentRef}
        className={cn(
          variant === "sheet"
            ? cn(
                "font-sans fixed inset-x-0 bottom-0 z-modal mx-auto flex w-full flex-col overflow-hidden rounded-t-2xl border-t shadow-2xl outline-none sm:max-w-lg",
                sheetSurfaceClasses[surface]
              )
            : "font-sans fixed inset-x-0 bottom-0 z-modal mt-24 flex h-auto flex-col rounded-t-[10px] border bg-background shadow-2xl",
          className
        )}
        {...props}
      >
        <DrawerVariantContext.Provider value={variant}>
          {variant === "sheet" ? (
            <SheetHandle label={handleLabel ?? m.drawer.handle} />
          ) : (
            <div className="mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted" />
          )}
          {children}
        </DrawerVariantContext.Provider>
      </DrawerPrimitive.Content>
    </DrawerPortal>
    )
  }
)
DrawerContent.displayName = "DrawerContent"

export interface DrawerHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Yalnızca `sheet`: sağ üst kapatma düğmesi (varsayılan true; dismissible=false iken gizli). */
  showCloseButton?: boolean
  /** Kapatma düğmesi aria etiketi. */
  closeLabel?: string
}

const DrawerHeader = ({
  className,
  children,
  showCloseButton = true,
  closeLabel: closeLabelProp,
  ...props
}: DrawerHeaderProps) => {
  const m = useDsMessagesFor({ drawer: drawerMessages })
  const closeLabel = closeLabelProp ?? m.drawer.close
  const variant = React.useContext(DrawerVariantContext)
  const ctx = React.useContext(DrawerContext)
  if (variant === "sheet") {
    const dismissible = ctx?.dismissible ?? true
    return (
      <div
        className={cn(
          "flex shrink-0 items-start justify-between gap-3 px-5 pb-3",
          className
        )}
        {...props}
      >
        <div className="min-w-0 flex-1">{children}</div>
        {showCloseButton && dismissible ? (
          <DrawerPrimitive.Close
            aria-label={closeLabel}
            className="grid size-8 touch-hitbox shrink-0 place-content-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background [&_svg]:size-4"
          >
            <X aria-hidden="true" />
          </DrawerPrimitive.Close>
        ) : null}
      </div>
    )
  }
  return (
    <div
      className={cn("grid gap-1.5 p-4 text-center sm:text-start", className)}
      {...props}
    >
      {children}
    </div>
  )
}
DrawerHeader.displayName = "DrawerHeader"

/** Kaydırılabilir gövde (özellikle `sheet` + snap noktalarıyla). */
const DrawerBody = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  const variant = React.useContext(DrawerVariantContext)
  return (
    <div
      className={cn(
        variant === "sheet"
          ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5"
          : "min-h-0 flex-1 overflow-y-auto px-4",
        className
      )}
      {...props}
    />
  )
}
DrawerBody.displayName = "DrawerBody"

const DrawerFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  const variant = React.useContext(DrawerVariantContext)
  return (
    <div
      className={cn(
        variant === "sheet"
          ? "shrink-0 border-t border-border bg-background/80 px-5 py-3 backdrop-blur-sm"
          : "mt-auto flex flex-col gap-2 p-4",
        className
      )}
      {...props}
    />
  )
}
DrawerFooter.displayName = "DrawerFooter"

const DrawerTitle = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
>(({ className, ...props }, ref) => {
  const variant = React.useContext(DrawerVariantContext)
  return (
    <DrawerPrimitive.Title
      ref={ref}
      className={cn(
        variant === "sheet"
          ? "truncate text-lg font-semibold tracking-tight text-foreground"
          : "text-lg font-semibold leading-none tracking-tight",
        className
      )}
      {...props}
    />
  )
})
DrawerTitle.displayName = DrawerPrimitive.Title.displayName

const DrawerDescription = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
>(({ className, ...props }, ref) => {
  const variant = React.useContext(DrawerVariantContext)
  return (
    <DrawerPrimitive.Description
      ref={ref}
      className={cn(
        variant === "sheet"
          ? "mt-0.5 text-sm text-muted-foreground"
          : "text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  )
})
DrawerDescription.displayName = DrawerPrimitive.Description.displayName

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
}
