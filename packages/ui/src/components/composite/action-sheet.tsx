"use client";

/**
 * ActionSheet — Eylem listesi (iOS action sheet deseni).
 *
 * Mobilde (md alti) alttan acilan `Drawer` (variant="sheet"), masaustunde
 * merkezi bir `Dialog` olarak render edilir. Masaustunde Dialog secildi
 * (DropdownMenu degil): ActionSheet cogunlukla tetikleyicisiz, kontrollu
 * (`open`) acilir ve bir capa (anchor) ogesine baglanmaz; capali menuler
 * icin `ResponsiveMenu` kullanin.
 *
 * - `actions`: ikon + etiket + istege bagli aciklama, `tone="destructive"`,
 *   `disabled`. Secim `onSelect` / `onAction(key)` cagirir ve sayfayi kapatir.
 * - Alttaki "Vazgec" dugmesi (`showCancel`, `cancelLabel`) sayfayi kapatir.
 * - `open` + `defaultOpen` + `onOpenChange` (kontrollu / kontrolsuz).
 * - `presentation`: "auto" (useIsMobile) | "sheet" | "dialog" — elle zorlama.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { actionSheetMessages } from "@/lib/dict/actionSheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Button } from "@/components/ui/button";
import { Icon, type IconComponent } from "@/components/ui/icon";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

/** Sheet desenlerinin sunum bicimi: otomatik (cihaza gore), hep alt sayfa, hep diyalog. */
export type SheetPresentation = "auto" | "sheet" | "dialog";

/** `presentation` → mobil (Drawer) mi? */
export function useSheetPresentation(presentation: SheetPresentation = "auto"): boolean {
  const isMobile = useIsMobile();
  return presentation === "auto" ? isMobile : presentation === "sheet";
}

export interface ActionSheetAction {
  /** Benzersiz anahtar; `onAction(key)` ile doner. */
  key: string;
  label: React.ReactNode;
  /** Ikinci satir aciklama. */
  description?: React.ReactNode;
  /** Bastaki ikon (lucide vb.). */
  icon?: IconComponent;
  /** Anlam rengi. Varsayilan "neutral". */
  tone?: "neutral" | "destructive";
  disabled?: boolean;
  /** Secilince cagrilir (sayfa ardindan kapanir). */
  onSelect?: () => void;
}

export interface ActionSheetProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Acan tetikleyici (tek cocuk, asChild). */
  trigger?: React.ReactNode;
  /** Baslik; verilmezse sozlukten "Aksiyonlar" ekran okuyucu icin (sr-only). */
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions: ActionSheetAction[];
  /** Herhangi bir eylem secilince (key ile). */
  onAction?: (key: string) => void;
  /** Vazgec dugmesini goster. Varsayilan true. */
  showCancel?: boolean;
  cancelLabel?: string;
  presentation?: SheetPresentation;
  /** Icerik kapsayicisina ek sinif. */
  className?: string;
}

const ActionSheet = React.forwardRef<HTMLDivElement, ActionSheetProps>(
  (
    {
      open: openProp,
      defaultOpen,
      onOpenChange,
      trigger,
      title,
      description,
      actions,
      onAction,
      showCancel = true,
      cancelLabel,
      presentation = "auto",
      className,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ actionSheet: actionSheetMessages });
    const mobile = useSheetPresentation(presentation);
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen ?? false,
      onValueChange: onOpenChange,
    });

    const select = (action: ActionSheetAction) => {
      if (action.disabled) return;
      action.onSelect?.();
      onAction?.(action.key);
      setOpen(false);
    };

    const list = (
      <div role="group" className="flex flex-col gap-1">
        {actions.map((action) => {
          const destructive = action.tone === "destructive";
          return (
            <button
              key={action.key}
              type="button"
              disabled={action.disabled}
              onClick={() => select(action)}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium outline-none transition-colors duration-200",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
                "disabled:pointer-events-none disabled:opacity-50",
                destructive
                  ? "text-destructive hover:bg-destructive/10"
                  : "text-foreground hover:bg-muted"
              )}
            >
              {action.icon ? (
                <Icon
                  as={action.icon}
                  size="md"
                  className={destructive ? undefined : "text-muted-foreground"}
                />
              ) : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate">{action.label}</span>
                {action.description ? (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {action.description}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    );

    const cancelText = cancelLabel ?? m.actionSheet.cancel;
    const titleText = title ?? m.actionSheet.title;

    if (mobile) {
      return (
        <Drawer open={open} onOpenChange={setOpen}>
          {trigger ? <DrawerTrigger asChild>{trigger}</DrawerTrigger> : null}
          <DrawerContent
            ref={ref}
            variant="sheet"
            className={className}
            {...(description ? {} : { "aria-describedby": undefined })}
          >
            <DrawerHeader showCloseButton={false} className={cn(!title && !description && "sr-only")}>
              <DrawerTitle className={cn(!title && "sr-only")}>{titleText}</DrawerTitle>
              {description ? <DrawerDescription>{description}</DrawerDescription> : null}
            </DrawerHeader>
            <div className="px-3 pb-2">{list}</div>
            {showCancel ? (
              <DrawerFooter>
                <Button variant="outline" size="touch" className="w-full" onClick={() => setOpen(false)}>
                  {cancelText}
                </Button>
              </DrawerFooter>
            ) : null}
          </DrawerContent>
        </Drawer>
      );
    }

    return (
      <Dialog open={open} onOpenChange={setOpen}>
        {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
        <DialogContent
          ref={ref}
          className={cn("max-w-sm gap-3", className)}
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          <DialogHeader className={cn(!title && !description && "sr-only")}>
            <DialogTitle className={cn(!title && "sr-only")}>{titleText}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          {list}
          {showCancel ? (
            <Button variant="outline" className="w-full" onClick={() => setOpen(false)}>
              {cancelText}
            </Button>
          ) : null}
        </DialogContent>
      </Dialog>
    );
  }
);
ActionSheet.displayName = "ActionSheet";

export { ActionSheet };
