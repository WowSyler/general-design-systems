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

export type CookieConsentAction = "reject" | "accept" | "manage";

const DEFAULT_ACTIONS: readonly CookieConsentAction[] = ["reject", "accept", "manage"];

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
  /** Başlık öğesinin düzeyi (`h2`…`h6`). Verilmezse başlık bir `<p>`'dir; görünüm değişmez. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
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
  /**
   * Düğme sırası (DOM ve klavye sırası da budur). Listede olmayan düğme sona eklenir: ret düğmesi gizlenemez.
   * Varsayılan `["reject", "accept", "manage"]`.
   */
  actionOrder?: readonly CookieConsentAction[];
  /** Telefonda düğmeler alt alta mı (`stack`, varsayılan) yoksa eşit genişlikte tek sırada mı (`row`). */
  mobileActions?: "stack" | "row";
  /** Verilirse ✕ düğmesi ve Esc bandı kapatır (karar daha önce verildiyse kullanın). */
  onDismiss?: () => void;
  dismissLabel?: string;
  /** Göründüğünde odağı banda taşır (ör. alt bilgiden yeniden açıldığında). Varsayılan false. */
  autoFocus?: boolean;
  /** `autoFocus`'un hedefi. Kabul düğmesi bilerek seçenek değildir. Varsayılan `banner` (bandın kendisi). */
  initialFocus?: "banner" | "reject" | "manage";
}

/** Yalnız açıkken bağlıdır: kapanış her zaman unmount'tur (odak DOM'dan çıkmadan geri verilebilir). */
const OpenBanner = React.forwardRef<HTMLDivElement, Omit<CookieConsentBannerProps, "open">>(
  (
    {
      variant = "bar",
      position = "fixed",
      title,
      headingLevel,
      description,
      policyLink,
      acceptLabel,
      rejectLabel,
      manageLabel,
      onAccept,
      onReject,
      onManage,
      decisionVariant = "default",
      actionOrder = DEFAULT_ACTIONS,
      mobileActions = "stack",
      onDismiss,
      dismissLabel,
      autoFocus = false,
      initialFocus = "banner",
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
    const targetRef = React.useRef<HTMLButtonElement>(null);
    const opener = React.useRef<Element | null>(null);
    React.useImperativeHandle(ref, () => innerRef.current as HTMLDivElement, []);

    React.useEffect(() => {
      const banner = innerRef.current;
      if (!autoFocus || !banner || banner.contains(document.activeElement)) return;
      opener.current = document.activeElement;
      (targetRef.current ?? banner).focus();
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
    const Title = (headingLevel ? `h${headingLevel}` : "p") as "p";
    const row = mobileActions === "row";
    const actions = {
      reject: { label: rejectLabel ?? m.reject, onClick: onReject, variant: decisionVariant },
      accept: { label: acceptLabel ?? m.accept, onClick: onAccept, variant: decisionVariant },
      manage: onManage && { label: manageLabel ?? m.manage, onClick: onManage, variant: "ghost" as const },
    };
    const order = [...new Set([...actionOrder, ...DEFAULT_ACTIONS])];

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
              <Title id={titleId} className="text-sm font-semibold text-foreground">
                {titleText}
              </Title>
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
              "flex shrink-0 gap-2 sm:flex-row sm:flex-wrap",
              row ? "flex-row" : "flex-col",
              card ? "sm:justify-start" : "sm:items-center min-[1024px]:justify-end"
            )}
          >
            {order.map((name) => {
              const action = actions[name];
              return action ? (
                <Button
                  key={name}
                  ref={name === initialFocus ? targetRef : undefined}
                  type="button"
                  variant={action.variant}
                  className={cn(
                    "min-h-11 min-[640px]:min-h-9",
                    row &&
                      "h-auto min-w-0 flex-1 whitespace-normal px-2 min-[640px]:h-9 min-[640px]:flex-none min-[640px]:whitespace-nowrap min-[640px]:px-4"
                  )}
                  onClick={action.onClick}
                >
                  {action.label}
                </Button>
              ) : null;
            })}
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
