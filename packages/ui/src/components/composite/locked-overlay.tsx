"use client";

/**
 * LockedOverlay — premium içeriği kilitler: çocuk içerik bulanıklaşır ve
 * erişilemez olur (`inert` + `aria-hidden`), üstünde kilit ikonu, başlık,
 * açıklama ve CTA gösterilir. CTA kilitli alt ağacın DIŞINDADIR (odaklanabilir).
 * `locked={false}` → içerik olduğu gibi, örtü yok.
 */
import * as React from "react";
import { Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { lockedOverlayMessages } from "@/lib/dict/lockedOverlay";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

export interface LockedOverlayProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  locked?: boolean;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Serbest CTA slotu. */
  action?: React.ReactNode;
  ctaLabel?: React.ReactNode;
  onUnlock?: () => void;
  /** Özel ikon (varsayılan kilit). */
  icon?: React.ReactNode;
  /** Bulanıklık yoğunluğu. Varsayılan "md". */
  blur?: "sm" | "md" | "lg";
}

const blurClasses = { sm: "blur-sm", md: "blur-md", lg: "blur-lg" } as const;

const LockedOverlay = React.forwardRef<HTMLDivElement, LockedOverlayProps>(
  (
    {
      locked = true,
      title,
      description,
      action,
      ctaLabel,
      onUnlock,
      icon,
      blur = "md",
      className,
      children,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ lockedOverlay: lockedOverlayMessages });
    const titleId = React.useId();
    const contentRef = React.useRef<HTMLDivElement>(null);

    // React 18/19 uyumlu `inert`: öznitelik efektle yönetilir.
    React.useEffect(() => {
      const node = contentRef.current;
      if (!node) return;
      if (locked) node.setAttribute("inert", "");
      else node.removeAttribute("inert");
    }, [locked]);

    const cta =
      action ??
      (onUnlock ? (
        <Button size="sm" onClick={onUnlock}>
          {ctaLabel ?? m.lockedOverlay.unlock}
        </Button>
      ) : null);

    return (
      <div
        ref={ref}
        data-state={locked ? "locked" : "unlocked"}
        className={cn("relative isolate", locked && "min-h-48 overflow-hidden rounded-lg", className)}
        {...props}
      >
        <div
          ref={contentRef}
          data-slot="content"
          aria-hidden={locked || undefined}
          className={cn(
            locked && "pointer-events-none select-none motion-safe:transition-[filter] motion-safe:duration-base",
            locked && blurClasses[blur]
          )}
        >
          {children}
        </div>
        {locked ? (
          <div className="absolute inset-0 z-raised flex items-center justify-center bg-background/60 p-4">
            <div
              role="group"
              aria-labelledby={titleId}
              className="flex max-w-sm flex-col items-center gap-2 text-center"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary-subtle text-primary-subtle-foreground">
                {icon ?? <Icon as={Lock} size="md" />}
              </span>
              <p id={titleId} className="text-base font-semibold">
                {title ?? m.lockedOverlay.title}
              </p>
              {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
              {cta ? <div className="pt-1">{cta}</div> : null}
            </div>
          </div>
        ) : null}
      </div>
    );
  }
);
LockedOverlay.displayName = "LockedOverlay";

export { LockedOverlay };
