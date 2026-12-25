"use client";

/**
 * EmailVerificationBanner — doğrulanmamış e-posta uyarısı ve bekleme süreli "tekrar gönder".
 *
 * `Alert` (callout / tam genişlik bant) + `ResendAction`. Bant bir `region`'dır, canlı bölge
 * değildir: geri sayım ekran okuyucuya her saniye okunmaz; yalnız gönderim sonucu duyurulur.
 * Ne zaman gösterileceği ve isteğin kendisi uygulamadadır.
 */
import * as React from "react";
import { MailWarning } from "lucide-react";

import { useDsMessagesFor } from "@/lib/i18n-core";
import { emailVerificationMessages } from "@/lib/dict/emailVerification";
import { Alert, type AlertTone } from "@/components/ui/alert";
import { ResendAction, type ResendActionProps } from "./resend-action";

export interface EmailVerificationBannerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children" | "role"> {
  /** Doğrulanacak adres; varsayılan metinde gösterilir. */
  email?: string;
  /** Başlık. Varsayılan sözlükten; `null` kaldırır (bölgenin erişilebilir adı kalır, `aria-label` ile değişir). */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** `card`: köşeli kart. `strip`: sayfa üstünde tam genişlik şerit. */
  variant?: "card" | "strip";
  /** Varsayılan "warning". */
  tone?: Exclude<AlertTone, "primary">;
  /** Verilirse tekrar gönder düğmesi gösterilir. */
  onResend?: ResendActionProps["onResend"];
  /** Başarılı gönderimden sonraki bekleme (sn). Varsayılan 60. */
  cooldownSeconds?: number;
  /** İlk açılıştaki bekleme (sn). */
  defaultCooldown?: number;
  resendLabel?: React.ReactNode;
  /** Geri sayım sırasındaki düğme metni; `time` "0:45" biçimindedir. */
  cooldownLabel?: ResendActionProps["cooldownLabel"];
  pendingLabel?: React.ReactNode;
  sentMessage?: React.ReactNode;
  /** `onResend` reddedilince gösterilen genel hata. */
  errorMessage?: React.ReactNode;
  /** Tekrar gönder düğmesinin yanındaki ek eylem (ör. "Adresi değiştir"). */
  action?: React.ReactNode;
  /** Verilirse ✕ düğmesi gösterilir. */
  onDismiss?: () => void;
  dismissLabel?: string;
}

const EmailVerificationBanner = React.forwardRef<HTMLDivElement, EmailVerificationBannerProps>(
  (
    {
      email,
      title,
      description,
      variant = "card",
      tone = "warning",
      onResend,
      cooldownSeconds,
      defaultCooldown,
      resendLabel,
      cooldownLabel,
      pendingLabel,
      sentMessage,
      errorMessage,
      action,
      onDismiss,
      dismissLabel,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ emailVerification: emailVerificationMessages }).emailVerification;
    return (
      <Alert
        ref={ref}
        appearance={variant === "strip" ? "banner" : "callout"}
        tone={tone}
        role="region"
        aria-label={m.label}
        icon={<MailWarning className="size-5" aria-hidden="true" />}
        title={title === undefined ? m.title : title}
        description={description ?? (email ? m.descriptionWithEmail(email) : m.description)}
        action={
          onResend || action ? (
            <>
              {onResend ? (
                <ResendAction
                  onResend={onResend}
                  cooldownSeconds={cooldownSeconds}
                  defaultCooldown={defaultCooldown}
                  label={resendLabel}
                  cooldownLabel={cooldownLabel}
                  pendingLabel={pendingLabel}
                  sentMessage={sentMessage}
                  errorMessage={errorMessage}
                />
              ) : null}
              {action}
            </>
          ) : undefined
        }
        dismissible={onDismiss !== undefined}
        onDismiss={onDismiss}
        dismissLabel={dismissLabel}
        {...props}
      />
    );
  }
);
EmailVerificationBanner.displayName = "EmailVerificationBanner";

export { EmailVerificationBanner };
