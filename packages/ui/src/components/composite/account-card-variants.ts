/**
 * AccountCard — server'da da çağrılabilen saf stil yardımcısı (direktifsiz modül).
 *
 * Bileşen modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `accountCardVariants()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
import { cva } from "class-variance-authority";

export const accountCardVariants = cva(
  "relative flex flex-col overflow-hidden p-5 transition-all duration-300",
  {
    variants: {
      variant: {
        card: "rounded-xl border bg-card text-card-foreground shadow hover:-translate-y-0.5 hover:shadow-md",
        gradient:
          "rounded-2xl bg-brand-gradient bg-sheen text-primary-foreground shadow-lg hover:-translate-y-0.5 hover:shadow-xl",
      },
    },
    defaultVariants: {
      variant: "card",
    },
  }
);
