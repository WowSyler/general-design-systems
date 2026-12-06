/**
 * SkipLink — server'da da çağrılabilen saf stil yardımcısı (direktifsiz modül).
 *
 * Bileşen modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `skipLinkVariants()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
import { cva } from "class-variance-authority";

export const skipLinkVariants = cva(
  "sr-only rounded-md text-sm font-medium shadow-lg ring-1 pointer-coarse:min-h-11 ring-border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-tooltip focus:inline-flex focus:items-center focus:gap-2 focus:px-4 focus:py-2 focus:animate-fade-up [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary bg-sheen text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "bg-background text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);
