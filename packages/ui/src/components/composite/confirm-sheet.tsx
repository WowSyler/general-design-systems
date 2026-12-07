"use client";

/**
 * ConfirmSheet — Onay istemi (baslik, aciklama, onayla / vazgec).
 *
 * Mobilde (md alti) alttan acilan `Drawer` (variant="sheet"), masaustunde
 * Radix `AlertDialog` olarak render edilir (odak vazgec dugmesinde baslar,
 * disari tiklama kapatmaz). `tone="destructive"` onay dugmesini yikici
 * renkte cizer.
 *
 * - `onConfirm` Promise donerse bitene kadar dugmeler pasif kalir, sonra kapanir.
 * - `onCancel` vazgec dugmesinde cagrilir.
 * - `open` + `defaultOpen` + `onOpenChange`; `presentation` ile elle zorlama.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { confirmSheetMessages } from "@/lib/dict/confirmSheet";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useSheetPresentation, type SheetPresentation } from "./action-sheet";

export interface ConfirmSheetProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  /** Baslik. Varsayilan sozlukten "Emin misiniz?". */
  title?: React.ReactNode;
  description?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /** Onay dugmesinin anlam rengi. Varsayilan "primary". */
  tone?: "primary" | "destructive";
  /** Onaylaninca; Promise donerse tamamlaninca kapanir. */
  onConfirm?: () => void | Promise<unknown>;
  onCancel?: () => void;
  presentation?: SheetPresentation;
  className?: string;
}

const ConfirmSheet = React.forwardRef<HTMLDivElement, ConfirmSheetProps>(
  (
    {
      open: openProp,
      defaultOpen,
      onOpenChange,
      trigger,
      title,
      description,
      confirmLabel,
      cancelLabel,
      tone = "primary",
      onConfirm,
      onCancel,
      presentation = "auto",
      className,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ confirmSheet: confirmSheetMessages });
    const mobile = useSheetPresentation(presentation);
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen ?? false,
      onValueChange: onOpenChange,
    });
    const [pending, setPending] = React.useState(false);

    const confirm = async (event?: React.MouseEvent) => {
      // AlertDialogAction varsayilan olarak hemen kapatir; Promise beklemek icin engelle.
      event?.preventDefault();
      try {
        const result = onConfirm?.();
        if (result && typeof (result as Promise<unknown>).then === "function") {
          setPending(true);
          await result;
        }
        setOpen(false);
      } finally {
        setPending(false);
      }
    };
    const cancel = () => {
      onCancel?.();
      setOpen(false);
    };

    const titleText = title ?? m.confirmSheet.title;
    const confirmText = confirmLabel ?? m.confirmSheet.confirm;
    const cancelText = cancelLabel ?? m.confirmSheet.cancel;
    const confirmVariant = tone === "destructive" ? "destructive" : "default";

    if (mobile) {
      return (
        <Drawer open={open} onOpenChange={(next) => (next ? setOpen(true) : cancel())}>
          {trigger ? <DrawerTrigger asChild>{trigger}</DrawerTrigger> : null}
          <DrawerContent
            ref={ref}
            variant="sheet"
            className={className}
            {...(description ? {} : { "aria-describedby": undefined })}
          >
            <DrawerHeader showCloseButton={false}>
              <DrawerTitle className="whitespace-normal">{titleText}</DrawerTitle>
              {description ? <DrawerDescription>{description}</DrawerDescription> : null}
            </DrawerHeader>
            <DrawerFooter className="flex flex-col gap-2">
              <Button
                variant={confirmVariant}
                size="touch"
                className="w-full"
                disabled={pending}
                onClick={() => void confirm()}
              >
                {confirmText}
              </Button>
              <Button
                variant="outline"
                size="touch"
                className="w-full"
                disabled={pending}
                onClick={cancel}
              >
                {cancelText}
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      );
    }

    return (
      <AlertDialog open={open} onOpenChange={(next) => (next ? setOpen(true) : cancel())}>
        {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
        <AlertDialogContent
          ref={ref}
          className={className}
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{titleText}</AlertDialogTitle>
            {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{cancelText}</AlertDialogCancel>
            {/* AlertDialogAction yerine duz dugme: Promise tamamlanana kadar acik kalir. */}
            <button
              type="button"
              disabled={pending}
              onClick={(event) => void confirm(event)}
              className={cn(buttonVariants({ variant: confirmVariant }))}
            >
              {confirmText}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }
);
ConfirmSheet.displayName = "ConfirmSheet";

export { ConfirmSheet };
