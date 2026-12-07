"use client";

/**
 * SkipLink — Icerige atla baglantisi (erisilebilirlik).
 * Normalde sr-only ile gizlidir; klavye ile focus alindiginda
 * (focus:not-sr-only) sol-ust kosede belirir ve href ile sayfanin
 * ana icerik bolgesine (or. #ana-icerik) atlar. app-shell'in en
 * basina, ilk odaklanabilir oge olarak yerlestirilir. Klavye
 * kullanicilari tekrar eden gezinme/menu bloklarini atlayabilir.
 * SkipLinkGroup ile birden fazla atlama baglantisi gruplanir.
 */
import * as React from "react";
import type { VariantProps } from "class-variance-authority";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { skipLinkMessages } from "@/lib/dict/skipLink";
import { skipLinkGroupMessages } from "@/lib/dict/skipLinkGroup";
import { cn } from "@/lib/utils";
import { skipLinkVariants } from "./skip-link-variants";

export interface SkipLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof skipLinkVariants> {
  /** Atlanacak hedef; ana icerik bolgesinin id'si (or. "#ana-icerik"). */
  href: string;
}

const SkipLink = React.forwardRef<HTMLAnchorElement, SkipLinkProps>(
  ({ className, variant, children, ...props }, ref) => {
    const m = useDsMessagesFor({ skipLink: skipLinkMessages, skipLinkGroup: skipLinkGroupMessages });
    return (
      <a
        ref={ref}
        className={cn(skipLinkVariants({ variant }), className)}
        {...props}
      >
        {children === undefined ? m.skipLink.label : children}
      </a>
    );
  }
);
SkipLink.displayName = "SkipLink";

export interface SkipLinkGroupProps
  extends React.HTMLAttributes<HTMLElement> {
  /** Ekran okuyucular icin gezinme bolgesi etiketi. */
  label?: string;
}

const SkipLinkGroup = React.forwardRef<HTMLElement, SkipLinkGroupProps>(
  ({ className, label, children, ...props }, ref) => {
    const m = useDsMessagesFor({ skipLink: skipLinkMessages, skipLinkGroup: skipLinkGroupMessages });
    return (
      <nav
        ref={ref}
        aria-label={label ?? m.skipLinkGroup.label}
        className={cn("contents", className)}
        {...props}
      >
        {children}
      </nav>
    );
  }
);
SkipLinkGroup.displayName = "SkipLinkGroup";

export { SkipLink, SkipLinkGroup };
