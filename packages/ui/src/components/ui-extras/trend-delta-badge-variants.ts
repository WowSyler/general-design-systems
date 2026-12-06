/**
 * TrendDeltaBadge — server'da da çağrılabilen saf stil yardımcısı (direktifsiz modül).
 *
 * Bileşen modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `trendDeltaBadgeVariants()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
import { cva } from "class-variance-authority";

export const trendDeltaBadgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-transparent font-medium tabular-nums transition-all duration-200 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        success: "bg-success/15 text-success",
        destructive: "bg-destructive/15 text-destructive",
        muted: "bg-muted text-muted-foreground",
      },
      size: {
        sm: "px-1.5 py-0.5 text-xs [&_svg]:size-3",
        md: "px-2 py-0.5 text-sm [&_svg]:size-3.5",
      },
    },
    defaultVariants: {
      tone: "muted",
      size: "md",
    },
  }
);
