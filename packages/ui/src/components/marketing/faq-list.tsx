/**
 * FaqList — sık sorulan sorular; JavaScript gerektirmez.
 *
 * Yerel `<details>/<summary>` kullanır ve hook çağırmaz: sunucu bileşeninde çalışır, istemci
 * paketine kod eklemez, yanıtlar kapalıyken de HTML'dedir (FAQPage JSON-LD ile aynı metin, sayfa
 * içi arama). `Accordion`'dan farkı budur; açık/kapalı durumunu kodla yönetecekseniz `Accordion`
 * kullanın. JSON-LD üretmez; onu uygulama yazar.
 */
import * as React from "react";
import { ChevronDown, Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export interface FaqListItem {
  /** Öğenin `id`'si (sayfa içi bağlantı) ve React anahtarı. */
  id?: string;
  question: React.ReactNode;
  answer: React.ReactNode;
  /** Sayfa açıldığında yanıt görünür. */
  defaultOpen?: boolean;
}

export interface FaqListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  items: FaqListItem[];
  /** `card`: tek kart içinde ayraçlı. `separated`: her soru ayrı kart. `plain`: yalnız ayraçlar. */
  variant?: "card" | "separated" | "plain";
  /** Açılma göstergesi. Varsayılan "chevron". */
  icon?: "chevron" | "plus";
  /** Verilirse soru bu düzeyde başlık olur (ör. 3 → `<h3>`). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Aynı anda tek yanıt açık kalsın diye tarayıcı grubu (`<details name>`). */
  name?: string;
  size?: "sm" | "md";
}

const FaqList = React.forwardRef<HTMLDivElement, FaqListProps>(
  (
    { items, variant = "card", icon = "chevron", headingLevel, name, size = "md", className, ...props },
    ref
  ) => {
    const Heading = (headingLevel ? `h${headingLevel}` : "span") as React.ElementType;
    const Glyph = icon === "plus" ? Plus : ChevronDown;
    // @types/react'in eski sürümlerinde `name` yok; yayarak verilir.
    const group = name ? { name } : {};
    return (
      <div
        ref={ref}
        className={cn(
          variant === "separated" ? "space-y-3" : "divide-y divide-border",
          variant === "card" && "overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
          className
        )}
        {...props}
      >
        {items.map((item, index) => (
          <details
            key={item.id ?? index}
            id={item.id}
            open={item.defaultOpen}
            {...group}
            className={cn(
              "group/faq",
              variant === "separated" && "rounded-xl border border-border bg-card text-card-foreground"
            )}
          >
            <summary
              className={cn(
                "flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-start font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden",
                size === "sm" ? "py-3 text-sm" : "py-4 text-base",
                variant === "plain" ? "rounded-sm" : size === "sm" ? "px-4" : "px-5",
                variant === "separated" && "rounded-xl"
              )}
            >
              <Heading className="min-w-0 text-[length:inherit] font-[inherit] leading-snug">{item.question}</Heading>
              <Glyph
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                  icon === "plus" ? "group-open/faq:rotate-45" : "group-open/faq:rotate-180"
                )}
                aria-hidden="true"
              />
            </summary>
            <div
              className={cn(
                "text-sm leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4",
                size === "sm" ? "pb-3" : "pb-5",
                variant === "plain" ? null : size === "sm" ? "px-4" : "px-5"
              )}
            >
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    );
  }
);
FaqList.displayName = "FaqList";

export { FaqList };
