import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium pointer-coarse:min-h-11 pointer-coarse:min-w-11 transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary bg-sheen text-primary-foreground shadow hover:shadow-md hover:brightness-[1.06]",
        destructive:
          "bg-destructive bg-sheen text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground hover:border-ring/60",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        // Vurgu CTA'sı (0.5.1): temanın isteğe bağlı cta çifti; tanımlamayan temada
        // accent çiftine düşer (ctaForeground/cta kontrast testli ≥ 4.5). default ile aynı
        // yüzey dili (sheen + gölge). Native Button'da aynı ad.
        cta: "bg-cta bg-sheen text-cta-foreground shadow hover:shadow-md hover:brightness-[1.06]",
        // Metin bağlantısı görünümü: dokunmatikte boyut büyümez, görünmez 44px alan açılır
        link: "text-primary underline-offset-4 hover:underline pointer-coarse:min-h-0 pointer-coarse:min-w-0 touch-hitbox",
      },
      size: {
        md: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        /** Dokunmatik öncelikli ekranlar için 44px yükseklik (mobil form/CTA) */
        touch: "h-11 rounded-md px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  /**
   * Yükleniyor durumu (0.6). `disabled`'dan farkı: düğme odakta kalır (`aria-disabled` +
   * `aria-busy`), tıklama `onClick`'e ulaşmaz ve `type="submit"` formu yeniden göndermez
   * (yükleme süresince `type="button"`). Metnin önünde dekoratif spinner gösterilir.
   * `asChild` ile yalnız aria durumu verilir (spinner eklenmez, bağlantı gezinmesi engellenmez).
   */
  loading?: boolean
  /** `loading` iken çocukların yerine gösterilen metin (ör. "Kaydediliyor…"); erişilebilir ad da bu olur. */
  pendingLabel?: React.ReactNode
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      pendingLabel,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button"
    if (!loading) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...props}
        >
          {children}
        </Comp>
      )
    }
    const busy = {
      "aria-disabled": true,
      "aria-busy": true,
      "data-loading": "",
    } as const
    if (asChild) {
      // Slot tek çocuk ister: spinner eklenmez, yalnız aria durumu verilir.
      return (
        <Slot
          className={cn(buttonVariants({ variant, size, className }), "cursor-progress")}
          ref={ref}
          {...props}
          {...busy}
        >
          {children}
        </Slot>
      )
    }
    // Yükleniyor: odak korunur (disabled değil). Tık engeli olay işleyicisi yazmadan:
    // tüketicinin onClick'i bağlanmaz, submit düğmesi geçici olarak type="button" olur
    // (modül sunucu bileşeninde de kullanılabilir kalsın diye işleyici üretilmez).
    const { onClick: _ignoredWhileLoading, type: _ignoredType, ...rest } = props
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }), "cursor-progress")}
        ref={ref}
        type="button"
        {...rest}
        {...busy}
      >
        <Loader2 className="motion-safe:animate-spin" aria-hidden="true" />
        {pendingLabel ?? children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
