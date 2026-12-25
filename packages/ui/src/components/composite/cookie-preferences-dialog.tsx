"use client";

/**
 * CookiePreferencesDialog — çerez kategorilerinin tek tek seçildiği pencere (`CookieConsentBanner`'ın "Tercihleri yönet"i).
 *
 * Yalnız arayüzdür: tercihin saklanması uygulamadadır. Her açılışta kayıtlı `value`'dan başlar; `required` kategori
 * kapatılamaz. Banttan ayrı modüldür: `import()` ile yüklenirse Dialog/Drawer kodu ilk yüke girmez.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { cookieConsentMessages } from "@/lib/dict/cookieConsent";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useReturnFocus } from "@/hooks/use-return-focus";
import { Button } from "@/components/ui/button";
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
                <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => commit(all(false))}>
                  {rejectAllLabel ?? m.rejectAll}
                </Button>
                <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => commit(all(true))}>
                  {acceptAllLabel ?? m.acceptAll}
                </Button>
              </div>
            ) : null}
          </ResponsiveDialogBody>
          <ResponsiveDialogFooter>
            <Button type="button" variant="outline" className="min-h-11 min-[640px]:min-h-9" onClick={() => setOpen(false)}>
              {cancelLabel ?? m.cancel}
            </Button>
            <Button
              type="button"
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

export { CookiePreferencesDialog };
