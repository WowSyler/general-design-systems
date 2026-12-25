"use client";

/**
 * TwoFactorSetup — doğrulama uygulaması (TOTP) kurulumu: QR kodu, elle girilecek anahtar, kod.
 *
 * Yalnız arayüzdür: gizli anahtar ve `otpauth://` adresi prop olarak gelir, doğrulama
 * `onVerify`'dadır. Bileşen hiçbir değeri saklamaz, ağa göndermez, günlüğe yazmaz.
 * Başarıdan sonra `RecoveryCodes` gösterin. Giriş ekranındaki kod sorma için `OtpVerification`.
 */
import * as React from "react";
import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { twoFactorSetupMessages } from "@/lib/dict/twoFactorSetup";
import { useControllableState } from "@/hooks/use-controllable-state";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { CopyField } from "@/components/ui-extras/copy-button";
import { QrCode } from "@/components/ui-extras/qr-code";

export interface TwoFactorSetupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "defaultValue" | "onChange"> {
  /** QR'a yazılan `otpauth://totp/…` adresi. */
  otpauthUri: string;
  /** Elle girilecek gizli anahtar (Base32). */
  secret: string;
  /** Başlık; verilmezse gösterilmez (sayfanın kendi başlığı vardır). */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** QR kenarı (px). Varsayılan 176. */
  qrSize?: number;
  /** Kod hane sayısı. Varsayılan 6. */
  codeLength?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (code: string) => void;
  /** Kod tamamlanıp gönderilince; Promise dönerse bitene kadar yükleniyor durumundadır. */
  onVerify: (code: string) => unknown;
  onCancel?: () => void;
  /** Süren işlemi dışarıdan bildirir. */
  pending?: boolean;
  error?: React.ReactNode;
  /** QR kodunun erişilebilir adı. */
  qrLabel?: string;
  /** Kurulum adımları; varsayılan üç adım sözlükten. `null` listeyi kaldırır. */
  steps?: React.ReactNode[] | null;
  /** Elle girilecek anahtarın üstündeki açıklama. */
  manualLabel?: React.ReactNode;
  /** Anahtarın erişilebilir adı. */
  secretLabel?: string;
  /** Anahtar kopyalandıktan sonra duyurulan metin. */
  copiedLabel?: string;
  /** Kod alanının etiketi. */
  codeLabel?: React.ReactNode;
  verifyLabel?: React.ReactNode;
  /** Doğrulama sürerken düğmenin metni. */
  pendingLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /** Kod alanından sonra gelen ek içerik (ör. parola alanı); aynı formun içindedir. */
  children?: React.ReactNode;
}

const TwoFactorSetup = React.forwardRef<HTMLDivElement, TwoFactorSetupProps>(
  (
    {
      otpauthUri,
      secret,
      title,
      description,
      qrSize = 176,
      codeLength = 6,
      value,
      defaultValue = "",
      onValueChange,
      onVerify,
      onCancel,
      pending: pendingProp = false,
      error,
      qrLabel,
      steps,
      manualLabel,
      secretLabel,
      copiedLabel,
      codeLabel,
      verifyLabel,
      pendingLabel,
      cancelLabel,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ twoFactorSetup: twoFactorSetupMessages }).twoFactorSetup;
    const reactId = React.useId();
    const codeId = `${reactId}-code`;
    const errorId = `${reactId}-error`;
    const [code, setCode] = useControllableState({ value, defaultValue, onValueChange });
    const [running, setRunning] = React.useState(false);
    const pending = pendingProp || running;
    const stepItems = steps === undefined ? [m.stepApp, m.stepScan, m.stepCode(codeLength)] : (steps ?? []);
    const complete = code.length === codeLength;

    // Dolu alanda tarayıcı yalnız seçili (son) haneyi değiştirir; tam kod yapıştırılınca eskisinin yerine geçer.
    // Yakalama evresinde: input-otp'nin kendi yapıştırma işleyicisi (iOS) aynı olayı ikinci kez işlemesin.
    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      const pasted = event.clipboardData.getData("text/plain").replace(/[\s-]/g, "");
      if (!pending && pasted.length !== codeLength) return;
      event.preventDefault();
      event.stopPropagation();
      if (!pending) setCode(pasted);
    };

    const submit = async (event: React.FormEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (!complete || pending) return;
      const result = onVerify(code);
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setRunning(true);
        try {
          await result;
        } finally {
          setRunning(false);
        }
      }
    };

    return (
      <div ref={ref} className={cn("flex w-full min-w-0 flex-col gap-6", className)} {...props}>
        {title || description ? (
          <div className="space-y-1">
            {title ? <h2 className="text-lg font-semibold text-foreground">{title}</h2> : null}
            {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
          </div>
        ) : null}

        <div className="grid gap-6 min-[640px]:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
          <QrCode
            value={otpauthUri}
            scannable
            size={qrSize}
            showActions={false}
            aria-label={qrLabel ?? m.qrLabel}
            // Koyu temada da beyaz zemine siyah: ters renkli QR'ı bazı doğrulama uygulamaları okuyamaz.
            style={{ "--card": "0 0% 100%" } as React.CSSProperties}
            className="mx-auto min-[640px]:mx-0 [&_svg]:text-black"
          />
          <div className="min-w-0 space-y-4">
            {stepItems.length > 0 ? (
              <ol className="list-decimal space-y-2 ps-5 text-sm leading-relaxed text-foreground">
                {stepItems.map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            ) : null}
            <div className="space-y-1.5">
              <p className="text-sm text-muted-foreground">{manualLabel ?? m.manual}</p>
              <CopyField value={secret} label={secretLabel ?? m.secret} copiedLabel={copiedLabel} truncate={false} dir="ltr" className="[&_code]:break-all" />
            </div>
          </div>
        </div>

        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
          <div className="space-y-2">
            <label htmlFor={codeId} className="block text-sm font-medium text-foreground">
              {codeLabel ?? m.codeLabel}
            </label>
            <InputOTP
              id={codeId}
              maxLength={codeLength}
              value={code}
              onChange={setCode}
              onPasteCapture={handlePaste}
              // `disabled` değil: doğrulama sürerken odak alandan düşmez, hata dönünce kullanıcı kaldığı yerdedir.
              readOnly={pending}
              aria-disabled={pending || undefined}
              containerClassName={pending ? "opacity-50" : undefined}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              dir="ltr"
            >
              <InputOTPGroup>
                {Array.from({ length: codeLength }).map((_, index) => (
                  <InputOTPSlot key={index} index={index} className="h-11 w-10 text-base pointer-coarse:w-10" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          {children}
          {error ? (
            <p id={errorId} role="alert" className="flex items-start gap-1.5 text-sm font-medium text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{error}</span>
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={!complete} loading={pending} pendingLabel={pendingLabel ?? m.verifying}>
              {verifyLabel ?? m.verify}
            </Button>
            {onCancel ? (
              <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
                {cancelLabel ?? m.cancel}
              </Button>
            ) : null}
          </div>
        </form>
      </div>
    );
  }
);
TwoFactorSetup.displayName = "TwoFactorSetup";

export { TwoFactorSetup };
