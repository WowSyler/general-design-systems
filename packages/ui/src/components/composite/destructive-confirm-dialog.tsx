"use client";

/**
 * DestructiveConfirmDialog — geri alınamaz işlem onayı (proje, hesap, üye silme).
 *
 * `ConfirmSheet`'ten farkı: isteğe bağlı "adı yazarak onayla" alanı (`confirmText`), sonuç listesi
 * (`consequences`), hata satırı ve gövdeye serbest içerik (parola, onay kutusu). Basit
 * "Emin misiniz?" için `ConfirmSheet tone="destructive"` yeterlidir.
 *
 * - Radix `AlertDialog`: dışarı tıklama kapatmaz. Odak vazgeç düğmesinde, `confirmText` varsa
 *   yazma alanında başlar; kapanınca açan öğeye döner.
 * - Yazılan metin baştaki/sondaki boşluklar atılarak birebir karşılaştırılır; eşleşmeden ne düğme
 *   ne Enter onaylar; başka kural için `matchConfirmText`. Pencere kapanınca alan sıfırlanır.
 * - `onConfirm` Promise dönerse bitene kadar düğme yükleniyor durumunda kalır ve pencere
 *   kapatılamaz; `false` döner (ya da `false` ile çözülürse) pencere açık kalır (`error` gösterin).
 */
import * as React from "react";
import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { destructiveConfirmMessages } from "@/lib/dict/destructiveConfirm";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useReturnFocus } from "@/hooks/use-return-focus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

export interface DestructiveConfirmDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** İşlemin sonuçları; madde listesi olarak gösterilir. */
  consequences?: React.ReactNode[];
  /** Verilirse kullanıcı bu metni birebir yazmadan onaylayamaz (ör. proje adı). */
  confirmText?: string;
  /** Yazma alanının etiketi. Varsayılan sözlükten: Onaylamak için "…" yazın. */
  confirmTextLabel?: React.ReactNode;
  /** Yazma alanının yer tutucusu. Etiketin yerine geçmez. */
  confirmTextPlaceholder?: string;
  /**
   * Yazılanın kabul edilip edilmediği; varsayılan boşlukları atılmış birebir eşitlik. Büyük/küçük harf
   * önemsizse: `(typed, expected) => typed.trim().toLowerCase() === expected.toLowerCase()`.
   */
  matchConfirmText?: (typed: string, expected: string) => boolean;
  /** `onConfirm` `false` ile sonuçlanınca yazma alanını temizleyip odaklar. Varsayılan false. */
  resetOnReject?: boolean;
  /** Yazma alanından sonra gelen ek içerik (parola alanı, onay kutusu…); aynı formun içindedir. */
  children?: React.ReactNode;
  /** Ek koşullar sağlanmadıysa onayı kapatır (ör. parola boş). */
  confirmDisabled?: boolean;
  /** İşlem hatası; `role="alert"` ile duyurulur. */
  error?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /** İşlem sürerken onay düğmesinin metni. */
  pendingLabel?: React.ReactNode;
  /** Süren işlemi dışarıdan bildirir; `onConfirm`'in Promise'i ayrıca izlenir. */
  pending?: boolean;
  /** `false` dönerse (ya da `false` ile çözülürse) pencere açık kalır. */
  onConfirm: () => unknown;
  onCancel?: () => void;
  /** Odağı kendiniz yönetecekseniz `event.preventDefault()` çağırın; varsayılan: açan öğeye döner. */
  onCloseAutoFocus?: (event: Event) => void;
  className?: string;
}

const DestructiveConfirmDialog = React.forwardRef<HTMLDivElement, DestructiveConfirmDialogProps>(
  (
    {
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      trigger,
      title,
      description,
      consequences,
      confirmText,
      confirmTextLabel,
      confirmTextPlaceholder,
      matchConfirmText,
      resetOnReject = false,
      children,
      confirmDisabled = false,
      error,
      confirmLabel,
      cancelLabel,
      pendingLabel,
      pending: pendingProp = false,
      onConfirm,
      onCancel,
      onCloseAutoFocus,
      className,
    },
    ref
  ) => {
    const m = useDsMessagesFor({ destructiveConfirm: destructiveConfirmMessages }).destructiveConfirm;
    const reactId = React.useId();
    const inputId = `${reactId}-confirm`;
    const errorId = `${reactId}-error`;
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [open, setOpen] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen,
      onValueChange: onOpenChange,
    });
    const [typed, setTyped] = React.useState("");
    const [running, setRunning] = React.useState(false);
    const { rememberOpener, handleCloseAutoFocus } = useReturnFocus(onCloseAutoFocus);

    React.useEffect(() => {
      if (!open) setTyped("");
    }, [open]);

    const pending = pendingProp || running;
    const needsText = confirmText !== undefined && confirmText.trim() !== "";
    const matches =
      !needsText ||
      (matchConfirmText ? matchConfirmText(typed, confirmText) : typed.trim() === confirmText.trim());
    const canConfirm = matches && !confirmDisabled;

    const submit = async (event: React.FormEvent) => {
      event.preventDefault();
      // Portal içindeki submit React ağacında yukarı çıkar: dıştaki formu göndermesin.
      event.stopPropagation();
      if (!canConfirm || pending) return;
      let result = onConfirm();
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setRunning(true);
        try {
          result = await result;
        } finally {
          setRunning(false);
        }
      }
      if (result !== false) {
        setOpen(false);
      } else if (resetOnReject) {
        setTyped("");
        inputRef.current?.focus();
      }
    };

    const handleOpenChange = (next: boolean) => {
      if (next) {
        setOpen(true);
        return;
      }
      if (pending) return;
      onCancel?.();
      setOpen(false);
    };

    return (
      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
        <AlertDialogContent
          ref={ref}
          // Portal body'ye çizilir: metin rengi uygulamanın body kuralına bağlı kalmasın.
          className={cn("max-h-dvh overflow-y-auto text-foreground", className)}
          onOpenAutoFocus={(event) => {
            rememberOpener();
            if (!needsText) return;
            event.preventDefault();
            inputRef.current?.focus();
          }}
          onCloseAutoFocus={handleCloseAutoFocus}
          {...(description ? {} : { "aria-describedby": undefined })}
        >
          <form noValidate onSubmit={(event) => void submit(event)} className="grid min-w-0 gap-4">
            <AlertDialogHeader>
              <AlertDialogTitle className="break-words">{title}</AlertDialogTitle>
              {description ? <AlertDialogDescription>{description}</AlertDialogDescription> : null}
            </AlertDialogHeader>
            {consequences && consequences.length > 0 ? (
              <ul className="list-disc space-y-1 rounded-lg border border-destructive/30 bg-destructive/5 py-3 pe-4 ps-8 text-sm text-foreground marker:text-destructive">
                {consequences.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : null}
            {needsText ? (
              <div className="grid gap-2">
                <label htmlFor={inputId} className="break-words text-sm font-medium text-foreground">
                  {confirmTextLabel ?? m.typeToConfirm(confirmText)}
                </label>
                <Input
                  ref={inputRef}
                  id={inputId}
                  value={typed}
                  placeholder={confirmTextPlaceholder}
                  onChange={(event) => setTyped(event.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  readOnly={pending}
                  aria-describedby={error ? errorId : undefined}
                />
              </div>
            ) : null}
            {children}
            {error ? (
              <p id={errorId} role="alert" className="flex items-start gap-1.5 text-sm font-medium text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0">{error}</span>
              </p>
            ) : null}
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pending} className="mt-0">
                {cancelLabel ?? m.cancel}
              </AlertDialogCancel>
              <Button
                type="submit"
                variant="destructive"
                disabled={!canConfirm}
                loading={pending}
                pendingLabel={pendingLabel ?? m.pending}
              >
                {confirmLabel ?? m.confirm}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    );
  }
);
DestructiveConfirmDialog.displayName = "DestructiveConfirmDialog";

export { DestructiveConfirmDialog };
