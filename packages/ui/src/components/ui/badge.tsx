import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow-sm hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/80",
        success:
          "border-transparent bg-success text-success-foreground shadow-sm hover:bg-success/80",
        warning:
          "border-transparent bg-warning text-warning-foreground shadow-sm hover:bg-warning/80",
        info: "border-transparent bg-info text-info-foreground shadow-sm hover:bg-info/80",
        // Yumuşak (soft) varyantlar — durum rozetleri için (liste satırları, tablolar).
        // 0.4.2: ton/15 zemin üzerinde ham ton metni AA'yı garanti etmiyordu (açık temalarda 3.5–4.3);
        // token çifti `{ton}-subtle` / `{ton}-subtle-foreground` ≥ 4.5 testlidir.
        "success-soft": "border-transparent bg-success-subtle text-success-subtle-foreground",
        "warning-soft": "border-transparent bg-warning-subtle text-warning-subtle-foreground",
        "info-soft": "border-transparent bg-info-subtle text-info-subtle-foreground",
        "destructive-soft": "border-transparent bg-destructive-subtle text-destructive-subtle-foreground",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

/** Satır içi rozet — `<span>` olarak render edilir (paragraf/buton içinde geçerli). */
const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
)
Badge.displayName = "Badge"

export { Badge, badgeVariants }
