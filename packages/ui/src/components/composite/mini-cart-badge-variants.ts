/**
 * MiniCartBadge — server'da da çağrılabilen saf stil yardımcısı (direktifsiz modül).
 *
 * Bileşen modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `miniCartBadgeVariants()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
import { cva } from "class-variance-authority";

export const miniCartBadgeVariants = cva(
  "group relative inline-flex items-center gap-2.5 pointer-coarse:min-h-11 pointer-coarse:min-w-11 rounded-lg font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary bg-sheen text-primary-foreground shadow hover:shadow-md hover:brightness-[1.06]",
        outline:
          "border border-input bg-background text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground hover:border-ring/60",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        sm: "h-8 gap-2 px-2.5 text-xs",
        md: "h-9 px-3 text-sm",
        lg: "h-11 px-4 text-base",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  }
);
