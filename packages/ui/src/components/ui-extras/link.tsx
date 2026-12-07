/**
 * Link — Biçimlendirilmiş bağlantı. Renk `text-link` token'ından gelir.
 *
 * - `asChild`: router bağlantısını (Next `Link`, React Router `Link`) sarar;
 *   sınıflar, harici ikon ve sr-only metin çocuğa aktarılır.
 * - `external`: `target="_blank"` + `rel="noopener noreferrer"`, sonunda dekoratif
 *   ikon ve ekran okuyucu için "(yeni sekmede açılır)" metni (`m.link.opensInNewTab`).
 * - `underline`: `always` (varsayılan) · `hover` · `none`.
 * - `tone`: `link` (varsayılan) · `neutral` · `muted` — gövde metni içinde sade bağlantılar için.
 */
"use client";

import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { linkMessages } from "@/lib/dict/link";
import { Icon } from "@/components/ui/icon";

export type LinkUnderline = "always" | "hover" | "none";
export type LinkTone = "link" | "neutral" | "muted";

const underlineClasses: Record<LinkUnderline, string> = {
  always: "underline underline-offset-4",
  hover: "no-underline underline-offset-4 hover:underline",
  none: "no-underline",
};

const toneClasses: Record<LinkTone, string> = {
  link: "text-link",
  neutral: "text-foreground",
  muted: "text-muted-foreground hover:text-foreground",
};

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Tek çocuğu (router bağlantısı) bağlantı olarak kullanır. */
  asChild?: boolean;
  /** Yeni sekmede açılan harici bağlantı. */
  external?: boolean;
  /** Alt çizgi davranışı. Varsayılan "always". */
  underline?: LinkUnderline;
  /** Renk. Varsayılan "link" (`text-link` token'ı). */
  tone?: LinkTone;
  /** Harici bağlantı ikonunu gizler (sr-only metin kalır). */
  hideExternalIcon?: boolean;
  /** "yeni sekmede açılır" sr-only metni (sözlüğü ezer). */
  externalLabel?: string;
}

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      asChild,
      external,
      underline = "always",
      tone = "link",
      hideExternalIcon,
      externalLabel,
      className,
      children,
      target,
      rel,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ link: linkMessages });
    const Comp = asChild ? Slot : "a";
    const relValue = external
      ? Array.from(new Set(["noopener", "noreferrer", ...(rel ? rel.split(/\s+/).filter(Boolean) : [])])).join(" ")
      : rel;

    return (
      <Comp
        ref={ref}
        target={external ? (target ?? "_blank") : target}
        rel={relValue}
        className={cn(
          "touch-hitbox rounded-sm font-medium decoration-from-font transition-colors duration-fast hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
          external && "inline-flex items-center gap-1",
          toneClasses[tone],
          underlineClasses[underline],
          className,
        )}
        {...props}
      >
        <Slottable>{children}</Slottable>
        {external && !hideExternalIcon ? <Icon name="external-link" size="xs" className="shrink-0" /> : null}
        {external ? <span className="sr-only"> ({externalLabel ?? m.link.opensInNewTab})</span> : null}
      </Comp>
    );
  },
);
Link.displayName = "Link";

export { Link };
