/**
 * PriceTag — server'da da çağrılabilen saf stil yardımcısı (direktifsiz modül).
 *
 * Bileşen modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `priceTagVariants()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
import { cva } from "class-variance-authority";

export const priceTagVariants = cva("inline-flex flex-col items-start gap-1.5", {
  variants: {
    size: {
      sm: "",
      md: "",
      lg: "",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
