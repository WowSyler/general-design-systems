"use client";

/**
 * CookieConsentBanner — çerez onayı bandı.
 *
 * Yalnız arayüzdür: tercihin saklanması, politika sürümü, ölçüm betiklerinin yüklenmesi ve
 * Consent Mode uygulamada kalır. Tercih penceresi: `CookiePreferencesDialog` (ayrı modül).
 *
 * - **Kabul ve ret eşit ağırlıktadır:** ikisi aynı varyant ve boyutla çizilir; biri tek başına
 *   öne çıkarılamaz (`decisionVariant` ikisine birden uygulanır).
 * - Bant sayfayı kilitlemez (`role="dialog"`, `aria-modal="false"`). Karar verilene kadar Esc ile
 *   kapanmaz; `onDismiss` verilirse (tercih daha önce verilmişse) Esc ve ✕ ile kapanır.
 * - `open={false}` iken hiçbir şey çizilmez; hidrasyon/ilk boyama stratejisi uygulamanındır.
 * - `autoFocus` odağı aldıysa, bant kapanırken odak hâlâ içindeyse açan öğeye geri verir.
 */
import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { cookieConsentMessages } from "@/lib/dict/cookieConsent";
import { Button, type ButtonProps } from "@/components/ui/button";

/** Sunucuda çizilirken React 18 uyarı vermesin. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
export interface CookieConsentBannerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** Görünürlük; `false` iken hiçbir şey çizilmez. Varsayılan true. */
  open?: boolean;
  /** `bar`: alta yapışık tam genişlik bant. `card`: başlangıç köşesinde yüzen kart. */
  variant?: "bar" | "card";
  /** `fixed` ekrana sabitlenir; `static` bulunduğu yerde akar (önizleme, kendi kabınız). */
  position?: "fixed" | "static";
  /** Başlık. Varsayılan sözlükten; `null` görünür başlığı kaldırır (erişilebilir ad kalır). */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Açıklamanın sonuna eklenen politika bağlantısı (ör. `<a href="/cookies">…</a>`). */
  policyLink?: React.ReactNode;
  acceptLabel?: React.ReactNode;
  rejectLabel?: React.ReactNode;
  manageLabel?: React.ReactNode;
  onAccept: () => void;
  onReject: () => void;
  /** Verilirse "Tercihleri yönet" düğmesi gösterilir. */
  onManage?: () => void;
  /** Kabul ve ret düğmelerinin ortak varyantı. Varsayılan "default". */
  decisionVariant?: ButtonProps["variant"];
  /** Verilirse ✕ düğmesi ve Esc bandı kapatır (karar daha önce verildiyse kullanın). */
  onDismiss?: () => void;
  dismissLabel?: string;
  /** Göründüğünde odağı banda taşır (ör. alt bilgiden yeniden açıldığında). Varsayılan false. */
  autoFocus?: boolean;
}

/** Yalnız açıkken bağlıdır: kapanış her zaman unmount'tur (odak DOM'dan çıkmadan geri verilebilir). */
const OpenBanner = React.forwardRef<HTMLDivElement, Omit<CookieConsentBannerProps, "open">>(
  (
    {
      variant = "bar",
      position = "fixed",
      title,
      description,
      policyLink,
      acceptLabel,
      rejectLabel,
      manageLabel,
      onAccept,
      onReject,
      onManage,
      decisionVariant = "default",
      onDismiss,
      dismissLabel,
      autoFocus = false,
      className,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ cookieConsent: cookieConsentMessages }).cookieConsent;
    const reactId = React.useId();
    const titleId = `${reactId}-title`;
    const descriptionId = `${reactId}-description`;
    const innerRef = React.useRef<HTMLDivElement>(null);
    const opener = React.useRef<Element | null>(null);
    React.useImperativeHandle(ref, () => innerRef.current as HTMLDivElement, []);

    React.useEffect(() => {
      const banner = innerRef.current;
      if (!autoFocus || !banner || banner.contains(document.activeElement)) return;
      opener.current = document.activeElement;
      banner.focus();
    }, [autoFocus]);

    // Layout temizliği öğe DOM'dan çıkmadan çalışır: odağın hâlâ bantta olup olmadığı burada bilinir.
    useIsomorphicLayoutEffect(() => {
      const banner = innerRef.current;
      return () => {
        const target = opener.current;
        opener.current = null;
        if (!banner?.contains(document.activeElement)) return;
        if (target instanceof HTMLElement && target !== document.body && target.isConnected) target.focus();
      };
    }, []);

    const card = variant === "card";
    const titleText = title === undefined ? m.title : title;

    return (
      <div
        ref={innerRef}
        role="dialog"
        aria-modal="false"
        aria-label={titleText === null ? m.title : undefined}
        aria-labelledby={titleText === null ? undefined : titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.key !== "Escape" || !onDismiss) return;
          event.stopPropagation();
          onDismiss();
        }}
        className={cn(
          "z-overlay bg-card font-sans text-card-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          card
            ? "rounded-xl border border-border p-4 shadow-xl sm:p-5"
            : "border-t border-border px-4 pt-4 shadow-lg",
          card
            ? position === "fixed" &&
                "fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] max-h-[calc(100dvh-2rem)] overflow-y-auto min-[640px]:end-auto min-[640px]:start-6 sm:max-w-md"
            : cn(
                "pb-[max(1rem,env(safe-area-inset-bottom))]",
                position === "fixed" && "fixed inset-x-0 bottom-0 max-h-dvh overflow-y-auto"
              ),
          position === "static" && "relative w-full",
          className
        )}
        {...props}
      >
        <div
          className={cn(
            "flex flex-col gap-4",
            !card && "mx-auto max-w-6xl min-[1024px]:flex-row min-[1024px]:items-center min-[1024px]:justify-between min-[1024px]:gap-8"
          )}
        >
          <div className={cn("min-w-0 space-y-1", onDismiss && "pe-10")}>
            {titleText === null ? null : (
              <p id={titleId} className="text-sm font-semibold text-foreground">
                {titleText}
              </p>
            )}
            <p
              id={descriptionId}
              className="text-sm leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4"
            >
              {description ?? m.description}
              {policyLink ? <> {policyLink}</> : null}
            </p>
          </div>
          <div
            className={cn(
              "flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap",
              card ? "sm:justify-start" : "sm:items-center min-[1024px]:justify-end"
            )}
          >
            <Button type="button" variant={decisionVariant} className="min-h-11 min-[640px]:min-h-9" onClick={onReject}>
              {rejectLabel ?? m.reject}
            </Button>
            <Button type="button" variant={decisionVariant} className="min-h-11 min-[640px]:min-h-9" onClick={onAccept}>
              {acceptLabel ?? m.accept}
            </Button>
            {onManage ? (
              <Button type="button" variant="ghost" className="min-h-11 min-[640px]:min-h-9" onClick={onManage}>
                {manageLabel ?? m.manage}
              </Button>
            ) : null}
          </div>
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={dismissLabel ?? m.close}
            className="absolute end-3 top-3 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground ring-offset-background transition-colors touch-hitbox hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    );
  }
);
OpenBanner.displayName = "CookieConsentBannerOpen";

const CookieConsentBanner = React.forwardRef<HTMLDivElement, CookieConsentBannerProps>(
  ({ open = true, ...props }, ref) => (open ? <OpenBanner ref={ref} {...props} /> : null)
);
CookieConsentBanner.displayName = "CookieConsentBanner";

export { CookieConsentBanner };
