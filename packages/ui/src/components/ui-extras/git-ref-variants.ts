/**
 * GitRef — server'da da çağrılabilen saf stil yardımcısı (direktifsiz modül).
 *
 * Bileşen modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `gitRefVariants()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
import { cva } from "class-variance-authority";

export const gitRefVariants = cva(
  "inline-flex max-w-full items-center whitespace-nowrap rounded-md border font-mono font-medium tabular-nums align-middle transition-all duration-200 [&_svg]:shrink-0",
  {
    variants: {
      type: {
        branch: "border-info/25 bg-info/10 text-info",
        commit: "border-border bg-muted text-foreground",
        tag: "border-primary/25 bg-primary/10 text-primary",
      },
      size: {
        sm: "gap-1 px-1.5 py-0 text-2xs [&_svg]:size-3",
        md: "gap-1.5 px-2 py-0.5 text-xs [&_svg]:size-3.5",
      },
    },
    defaultVariants: {
      type: "branch",
      size: "md",
    },
  }
);
