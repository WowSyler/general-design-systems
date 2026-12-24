"use client";

/**
 * CookieConsentBanner + CookiePreferencesDialog — çerez onayı arayüzü.
 *
 * Yalnız arayüzdür: tercihin saklanması, politika sürümü, ölçüm betiklerinin yüklenmesi ve
 * Consent Mode uygulamada kalır.
 *
 * - **Kabul ve ret eşit ağırlıktadır:** ikisi aynı varyant ve boyutla çizilir; biri tek başına
 *   öne çıkarılamaz (`decisionVariant` ikisine birden uygulanır).
 * - Bant sayfayı kilitlemez (`role="dialog"`, `aria-modal="false"`). Karar verilene kadar Esc ile
 *   kapanmaz; `onDismiss` verilirse (tercih daha önce verilmişse) Esc ve ✕ ile kapanır.
 * - `open={false}` iken hiçbir şey çizilmez; hidrasyon/ilk boyama stratejisi uygulamanındır.
 * - Tercih penceresi her açılışta kayıtlı `value`'dan başlar; `required` kategori kapatılamaz.
 */
import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { cookieConsentMessages } from "@/lib/dict/cookieConsent";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useReturnFocus } from "@/hooks/use-return-focus";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogRoot,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "./responsive-dialog";

/* -------------------------------------------------------------------------- */
/*                                    Bant                                     */
/* -------------------------------------------------------------------------- */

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

const CookieConsentBanner = React.forwardRef<HTMLDivElement, CookieConsentBannerProps>(
  (
    {
      open = true,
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
    React.useImperativeHandle(ref, () => innerRef.current as HTMLDivElement, [open]);

    React.useEffect(() => {
      if (open && autoFocus) innerRef.current?.focus();
    }, [open, autoFocus]);

    if (!open) return null;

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
            <Button variant={decisionVariant} className="min-h-11 min-[640px]:min-h-9" onClick={onReject}>
              {rejectLabel ?? m.reject}
            </Button>
            <Button variant={decisionVariant} className="min-h-11 min-[640px]:min-h-9" onClick={onAccept}>
              {acceptLabel ?? m.accept}
            </Button>
            {onManage ? (
              <Button variant="ghost" className="min-h-11 min-[640px]:min-h-9" onClick={onManage}>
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
CookieConsentBanner.displayName = "CookieConsentBanner";

/* -------------------------------------------------------------------------- */
/*                               Tercih penceresi                              */
/* -------------------------------------------------------------------------- */

export interface CookieConsentCategory {
  /** Tercih anahtarı (ör. "analytics"). */
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Zorunlu kategori: her zaman açık, kapatılamaz. */
  required?: boolean;
}

/** Kategori kimliği → izin. */
export type CookieConsentValue = Record<string, boolean>;

export interface CookiePreferencesDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Açıklamanın sonuna eklenen politika bağlantısı. */
  policyLink?: React.ReactNode;
  categories: CookieConsentCategory[];
  /** Kayıtlı tercih; pencere her açıldığında taslak buradan başlar. Eksik kategori kapalıdır. */
  value?: CookieConsentValue;
  /** Kaydet, tümünü kabul et ve tümünü reddet aynı yoldan geçer; zorunlu kategoriler hep `true`. */
  onSave: (value: CookieConsentValue) => void;
  /** "Tümünü reddet" ve "Tümünü kabul et" düğmelerini (eşit ağırlıkta) ekler. Varsayılan false. */
  showBulkActions?: boolean;
  saveLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  acceptAllLabel?: React.ReactNode;
  rejectAllLabel?: React.ReactNode;
  /** Zorunlu kategorinin yanındaki metin. Varsayılan sözlükten "Her zaman açık". */
  requiredLabel?: React.ReactNode;
  closeLabel?: string;
  /** Odağı kendiniz yönetecekseniz `event.preventDefault()` çağırın; varsayılan: açan öğeye döner. */
  onCloseAutoFocus?: (event: Event) => void;
  className?: string;
}

function draftFrom(categories: CookieConsentCategory[], value?: CookieConsentValue): CookieConsentValue {
  return Object.fromEntries(categories.map((c) => [c.id, c.required === true || value?.[c.id] === true]));
}

const CookiePreferencesDialog = React.forwardRef<HTMLDivElement, CookiePreferencesDialogProps>(
  (
    {
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      trigger,
      title,
      description,
      policyLink,
      categories,
      value,
      onSave,
      showBulkActions = false,
      saveLabel,
      cancelLabel,
      acceptAllLabel,
      rejectAllLabel,
      requiredLabel,
      closeLabel,
      onCloseAutoFocus,
      className,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ cookieConsent: cookieConsentMessages }).cookieConsent;
    const reactId = React.useId();
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen,
      onValueChange: onOpenChange,
    });
    const [draft, setDraft] = React.useState(() => draftFrom(categories, value));
    const { rememberOpener, handleCloseAutoFocus } = useReturnFocus(onCloseAutoFocus);

    // Taslak yalnız açılış anında kayıtlı değere döner (render sırasında: eski taslak hiç boyanmaz).
    const [wasOpen, setWasOpen] = React.useState(open);
    if (open !== wasOpen) {
      setWasOpen(open);
      if (open) setDraft(draftFrom(categories, value));
    }

    const commit = (next: CookieConsentValue) => {
      onSave(next);
      setOpen(false);
    };
    const all = (allowed: boolean) =>
      Object.fromEntries(categories.map((c) => [c.id, c.required === true || allowed]));

    return (
      <ResponsiveDialogRoot open={open} onOpenChange={setOpen}>
        {trigger ? <ResponsiveDialogTrigger asChild>{trigger}</ResponsiveDialogTrigger> : null}
        <ResponsiveDialogContent
          ref={ref}
          closeLabel={closeLabel ?? m.close}
          // Portal body'ye çizilir: metin rengi uygulamanın body kuralına bağlı kalmasın.
          className={cn("text-foreground", className)}
          onOpenAutoFocus={rememberOpener}
          onCloseAutoFocus={handleCloseAutoFocus}
        >
          <ResponsiveDialogHeader>
            <ResponsiveDialogTitle className="whitespace-normal">
              {title ?? m.preferencesTitle}
            </ResponsiveDialogTitle>
            <ResponsiveDialogDescription className="[&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
              {description ?? m.preferencesDescription}
              {policyLink ? <> {policyLink}</> : null}
            </ResponsiveDialogDescription>
          </ResponsiveDialogHeader>
          <ResponsiveDialogBody>
            <ul className="divide-y divide-border rounded-lg border border-border">
              {categories.map((category) => {
                const titleId = `${reactId}-${category.id}-title`;
                const textId = `${reactId}-${category.id}-text`;
                const stateId = `${reactId}-${category.id}-state`;
                const describedBy = [
                  category.description ? textId : null,
                  category.required ? stateId : null,
                ].filter(Boolean);
                return (
                  <li key={category.id} className="flex items-start justify-between gap-4 p-4">
                    <div className="min-w-0 space-y-1">
                      <p id={titleId} className="text-sm font-medium text-foreground">
                        {category.title}
                      </p>
                      {category.description ? (
                        <p id={textId} className="text-sm leading-relaxed text-muted-foreground">
                          {category.description}
                        </p>
                      ) : null}
                      {category.required ? (
                        <p id={stateId} className="text-xs font-medium text-foreground">
                          {requiredLabel ?? m.alwaysOn}
                        </p>
                      ) : null}
                    </div>
                    <Switch
                      className="mt-0.5"
                      checked={category.required === true || draft[category.id] === true}
                      disabled={category.required}
                      onCheckedChange={(checked) =>
                        setDraft((current) => ({ ...current, [category.id]: checked }))
                      }
                      aria-labelledby={titleId}
                      aria-describedby={describedBy.length > 0 ? describedBy.join(" ") : undefined}
                    />
                  </li>
                );
              })}
            </ul>
            {showBulkActions ? (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => commit(all(false))}>
                  {rejectAllLabel ?? m.rejectAll}
                </Button>
                <Button variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => commit(all(true))}>
                  {acceptAllLabel ?? m.acceptAll}
                </Button>
              </div>
            ) : null}
          </ResponsiveDialogBody>
          <ResponsiveDialogFooter>
            <Button variant="outline" className="min-h-11 min-[640px]:min-h-9" onClick={() => setOpen(false)}>
              {cancelLabel ?? m.cancel}
            </Button>
            <Button
              className="min-h-11 min-[640px]:min-h-9"
              onClick={() => commit({ ...draft, ...draftFrom(categories.filter((c) => c.required)) })}
            >
              {saveLabel ?? m.save}
            </Button>
          </ResponsiveDialogFooter>
        </ResponsiveDialogContent>
      </ResponsiveDialogRoot>
    );
  }
);
CookiePreferencesDialog.displayName = "CookiePreferencesDialog";

export { CookieConsentBanner, CookiePreferencesDialog };
