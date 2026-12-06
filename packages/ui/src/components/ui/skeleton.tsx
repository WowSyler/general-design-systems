import * as React from "react"

import { cn } from "@/lib/utils"

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>

/**
 * Yükleme yer tutucusu. Parıltı animasyonu yalnızca `motion-safe:` altında çalışır
 * (`prefers-reduced-motion: reduce` kullanıcılarında düz zemin kalır).
 *
 * Erişilebilirlik:
 * - `aria-label` verilmezse dekoratiftir (`aria-hidden="true"`); yükleme durumunu
 *   sarmalayıcı duyurmalıdır (ör. `SkeletonList` vb. şablonlar `role="status"` taşır).
 * - `aria-label` verilirse tek başına bir yükleme göstergesidir:
 *   `role="status"` + `aria-busy="true"` ile duyurulur.
 * Açıkça verilen `role` / `aria-busy` / `aria-hidden` önceliklidir.
 */
const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => {
    const labelled = Boolean(props["aria-label"] || props["aria-labelledby"])
    const a11y: React.HTMLAttributes<HTMLDivElement> = labelled
      ? { role: "status", "aria-busy": true }
      : { "aria-hidden": true }
    return (
      <div
        ref={ref}
        {...a11y}
        className={cn(
          "motion-safe:animate-shimmer rounded-md bg-[linear-gradient(110deg,hsl(var(--muted))_40%,hsl(var(--muted-foreground)/0.14)_50%,hsl(var(--muted))_60%)] bg-[length:200%_100%]",
          className
        )}
        {...props}
      />
    )
  }
)
Skeleton.displayName = "Skeleton"

export { Skeleton }
