"use client"

/**
 * Alert — kanonik uyarı / callout / duyuru bandı.
 *
 * `appearance`:
 * - `default` (varsayılan): shadcn Alert — kenarlıklı kart, `AlertTitle` /
 *   `AlertDescription` ile kompoze edilir (ilk çocuk svg ise ikon olarak hizalanır).
 *   Tonlar: `neutral` (varsayılan) · `destructive` · diğerleri sol kenar rengi.
 * - `callout`: tonlu zemin + otomatik ton ikonu + başlık/açıklama/aksiyon
 *   (eski AlertCallout `appearance="inline"`). Varsayılan ton `info`.
 * - `banner`: tam genişlik bant.
 *   - `tone="primary"` (varsayılan): marka gradyanlı duyuru bandı (eski
 *     AnnouncementBar / PromoBanner); `effect="shine"` parıltı katmanı,
 *     `link` altı çizili bağlantı, `action` serbest aksiyon slotu,
 *     `size="sm"` ince kampanya bandı (eski PromoBanner ölçüleri).
 *   - Diğer tonlar: tonlu sistem bandı (eski AlertCallout `appearance="banner"`).
 *
 * `dismissible` + `onDismiss`: X düğmesi gösterir; tıklanınca bileşen kendini
 * gizler ve `onDismiss` çağrılır.
 *
 * Rol: `default` → `alert`; `callout`/tonlu banner → `destructive`/`warning`
 * için `alert` (assertive), diğerleri `status` (polite); gradyan banner →
 * `region` + `aria-label` ("Duyuru"). `role` ile ezilebilir.
 */
import * as React from "react"
import { cva } from "class-variance-authority"
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  X,
  XCircle,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useDsMessagesFor } from "@/lib/i18n-core";
import { alertMessages } from "@/lib/dict/alert";

export type AlertTone =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "destructive"
  | "info"

export type AlertAppearance = "default" | "callout" | "banner"

const alertVariants = cva(
  "relative w-full rounded-lg border border-s-4 px-4 py-3 text-sm shadow-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:start-4 [&>svg]:top-4 [&>svg]:text-foreground [&>svg~*]:ps-7",
  {
    variants: {
      tone: {
        neutral: "bg-background text-foreground border-s-primary/60",
        primary: "bg-background text-foreground border-s-primary/60",
        success:
          "bg-background text-foreground border-s-success [&>svg]:text-success",
        warning:
          "bg-background text-foreground border-s-warning [&>svg]:text-warning",
        info: "bg-background text-foreground border-s-info [&>svg]:text-info",
        destructive:
          "border-destructive/50 border-s-destructive text-destructive dark:border-destructive dark:border-s-destructive [&>svg]:text-destructive",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
)

const alertCalloutVariants = cva(
  "relative flex w-full gap-3 text-sm transition-all duration-200",
  {
    variants: {
      tone: {
        info: "bg-info/10 border-info/25 border-s-info/70",
        success: "bg-success/10 border-success/25 border-s-success/70",
        warning: "bg-warning/10 border-warning/25 border-s-warning/70",
        destructive:
          "bg-destructive/10 border-destructive/25 border-s-destructive/70",
        neutral: "bg-muted/50 border-border border-s-primary/50",
        primary: "bg-primary/10 border-primary/25 border-s-primary/70",
      },
      appearance: {
        callout: "rounded-lg border border-s-4 px-4 py-3 shadow-sm",
        banner: "border-b border-s-4 px-5 py-3.5",
      },
    },
    defaultVariants: {
      tone: "info",
      appearance: "callout",
    },
  }
)

const toneIcons: Record<AlertTone, React.ElementType> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: XCircle,
  neutral: Sparkles,
  primary: Info,
}

const toneIconClasses: Record<AlertTone, string> = {
  info: "text-info",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  neutral: "text-muted-foreground",
  primary: "text-primary",
}


export interface AlertLink {
  /** Bağlantı metni. */
  label: React.ReactNode
  /** Verilirse <a>, yoksa <button> render edilir. */
  href?: string
  /** Tıklama olayı (href yoksa). */
  onClick?: () => void
}

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  /** Görünüm: kart (default), tonlu callout veya tam genişlik bant. */
  appearance?: AlertAppearance
  /** Anlam/renk. Varsayılan: default→neutral, callout→info, banner→primary. */
  tone?: AlertTone
  /** Yalnızca gradyan banner: `sm` ince kampanya bandı, `md` duyuru bandı. */
  size?: "sm" | "md"
  /** Başlık. */
  title?: React.ReactNode
  /** Açıklama (children ile de verilebilir). */
  description?: React.ReactNode
  /** Ton ikonunu ezer (gradyan bannerda metnin solundaki ikon). */
  icon?: React.ReactNode
  /** Ton ikonunu gizler (callout). */
  hideIcon?: boolean
  /** Aksiyon slotu (ör. <Button size="sm" />). */
  action?: React.ReactNode
  /** Gradyan banner: altı çizili bağlantı. */
  link?: AlertLink
  /** Gradyan banner: üzerinden geçen parıltı. Varsayılan `shine` (size=md), `none` (size=sm). */
  effect?: "none" | "shine"
  /** X kapatma düğmesi gösterir. */
  dismissible?: boolean
  /** Kapatıldığında çağrılır (bileşen kendini gizler). */
  onDismiss?: () => void
  /** Kapatma düğmesi aria etiketi. */
  dismissLabel?: string
  /** aria rolünü ezer. */
  role?: "alert" | "status" | "region"
}

const calloutDismissClassName = cn(
  // 0.5.3: tam muted-foreground — /70 ton zemininde ikon için 2,5:1'e iniyordu (WCAG 1.4.11 metin dışı ≥ 3:1)
  "inline-flex size-7 touch-hitbox shrink-0 items-center justify-center rounded-md text-muted-foreground transition-all duration-200",
  "hover:bg-foreground/5 hover:text-foreground active:scale-[0.95]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 ring-offset-background"
)

const bannerLinkClassName =
  "shrink-0 rounded-sm font-semibold underline touch-hitbox underline-offset-2 ring-offset-transparent transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2"

const bannerDismissClassName = {
  md: "absolute end-1.5 top-1/2 z-10 flex size-8 touch-hitbox -translate-y-1/2 items-center justify-center rounded-md opacity-80 ring-offset-transparent transition-colors duration-200 hover:bg-white/15 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2",
  sm: "absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-1 touch-hitbox opacity-80 ring-offset-background transition-colors duration-200 hover:bg-white/10 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
} as const

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      appearance = "default",
      tone: toneProp,
      size = "md",
      title,
      description,
      icon,
      hideIcon = false,
      action,
      link,
      effect,
      dismissible = false,
      onDismiss,
      dismissLabel,
      role,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(true)
    const m = useDsMessagesFor({ alert: alertMessages })
    const handleDismiss = React.useCallback(() => {
      setOpen(false)
      onDismiss?.()
    }, [onDismiss])

    if (!open) return null

    const tone: AlertTone =
      toneProp ??
      (appearance === "callout"
        ? "info"
        : appearance === "banner"
          ? "primary"
          : "neutral")

    // --- Gradyan duyuru bandı (eski AnnouncementBar / PromoBanner) ---
    if (appearance === "banner" && tone === "primary") {
      const shine = (effect ?? (size === "sm" ? "none" : "shine")) === "shine"
      const resolvedRole = role ?? "region"
      return (
        <div
          ref={ref}
          role={resolvedRole}
          aria-label={
            resolvedRole === "region"
              ? (props["aria-label"] ?? m.alert.announcement)
              : props["aria-label"]
          }
          className={cn(
            "relative overflow-hidden bg-brand-gradient px-10 py-2.5 text-primary-foreground",
            className
          )}
          {...props}
        >
          {shine ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[130%] -skew-x-12 bg-white/25 animate-shine-sweep motion-reduce:animate-none"
            />
          ) : null}
          <div
            className={cn(
              "relative z-10 flex items-center justify-center text-center text-sm font-medium",
              size === "sm" ? "gap-3" : "gap-2"
            )}
          >
            {icon ? (
              <span aria-hidden="true" className="flex shrink-0 items-center">
                {icon}
              </span>
            ) : null}
            {title ? <span className="font-semibold">{title}</span> : null}
            <span>{description ?? children}</span>
            {link ? (
              link.href ? (
                <a href={link.href} className={bannerLinkClassName}>
                  {link.label}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={link.onClick}
                  className={bannerLinkClassName}
                >
                  {link.label}
                </button>
              )
            ) : null}
            {action ? <span className="shrink-0">{action}</span> : null}
          </div>
          {dismissible ? (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={dismissLabel ?? m.alert.close}
              className={bannerDismissClassName[size]}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      )
    }

    // --- Callout / tonlu sistem bandı (eski AlertCallout) ---
    if (appearance === "callout" || appearance === "banner") {
      const Icon = toneIcons[tone]
      const resolvedRole =
        role ??
        (tone === "destructive" || tone === "warning" ? "alert" : "status")
      return (
        <div
          ref={ref}
          role={resolvedRole}
          aria-live={
            resolvedRole === "alert"
              ? "assertive"
              : resolvedRole === "status"
                ? "polite"
                : undefined
          }
          className={cn(alertCalloutVariants({ tone, appearance }), className)}
          {...props}
        >
          {!hideIcon ? (
            <span
              data-slot="icon"
              className={cn("mt-0.5 shrink-0", toneIconClasses[tone])}
            >
              {icon ?? <Icon className="size-5" aria-hidden="true" />}
              <span className="sr-only">{m.alert.tones[tone]}:</span>
            </span>
          ) : null}

          <div className="min-w-0 flex-1 space-y-1">
            {title ? (
              <p className="font-semibold leading-snug tracking-tight text-foreground">
                {title}
              </p>
            ) : null}
            {description ? (
              // 0.5.3: text-foreground — muted-foreground ton zemininde (bg-*/10) 4,1–4,4:1 ölçülüyordu (AA 4,5:1).
              // Hiyerarşi başlığın font-semibold'unda kalır. Kontrast testi: test/alert-callout-contrast.test.tsx
              <div data-slot="description" className="text-sm leading-relaxed text-foreground [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
                {description}
              </div>
            ) : null}
            {children}
            {action ? (
              <div className="flex flex-wrap items-center gap-2 pt-2.5">
                {action}
              </div>
            ) : null}
          </div>

          {dismissible ? (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label={dismissLabel ?? m.alert.dismiss}
              className={cn("-me-1 -mt-1", calloutDismissClassName)}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      )
    }

    // --- Varsayılan kart (shadcn Alert) ---
    return (
      <div
        ref={ref}
        role={role ?? "alert"}
        className={cn(
          alertVariants({ tone }),
          dismissible && "pe-11",
          className
        )}
        {...props}
      >
        {icon}
        {title ? <AlertTitle>{title}</AlertTitle> : null}
        {description ? <AlertDescription>{description}</AlertDescription> : null}
        {children}
        {action ? (
          <div className="flex flex-wrap items-center gap-2 pt-2.5">{action}</div>
        ) : null}
        {dismissible ? (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={dismissLabel ?? m.alert.dismiss}
            className={cn("absolute end-2 top-2", calloutDismissClassName)}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    )
  }
)
Alert.displayName = "Alert"

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 font-medium leading-none tracking-tight", className)}
    {...props}
  />
))
AlertTitle.displayName = "AlertTitle"

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
))
AlertDescription.displayName = "AlertDescription"

export { Alert, AlertTitle, AlertDescription, alertVariants, alertCalloutVariants }
