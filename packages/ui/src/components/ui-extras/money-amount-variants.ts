/**
 * MoneyAmount — server'da da çağrılabilen saf stil yardımcısı (direktifsiz modül).
 *
 * Bileşen modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `moneyAmountVariants()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
import { cva } from "class-variance-authority";

export const moneyAmountVariants = cva(
  "inline-flex items-baseline whitespace-nowrap font-semibold tabular-nums leading-none",
  {
    variants: {
      size: {
        sm: "gap-0.5 text-sm",
        md: "gap-0.5 text-base",
        lg: "gap-1 text-xl",
        xl: "gap-1 text-3xl font-bold tracking-tight",
      },
      tone: {
        default: "text-foreground",
        muted: "text-muted-foreground",
        success: "text-success",
        destructive: "text-destructive",
      },
    },
    defaultVariants: {
      size: "md",
      tone: "default",
    },
  }
);
