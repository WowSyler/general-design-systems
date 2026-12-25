"use client";

/**
 * ResendAction — bekleme süreli "tekrar gönder" düğmesi (doğrulama e-postası, davet, kod).
 *
 * - Başarılı gönderimden sonra `cooldownSeconds` kadar geri sayar; sunucu `retryAfter` dönerse
 *   (429 `Retry-After`) o süre kullanılır. Süre saat farkından hesaplanır: arka plan sekmesinde kaymaz.
 * - Beklerken düğme `aria-disabled`'dır, odağı düşürmez.
 * - Sonuç ("gönderildi" / hata) ayrı bir kibar canlı bölgede duyurulur; geri sayım duyurulmaz.
 */
import * as React from "react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { resendActionMessages } from "@/lib/dict/resendAction";
import { Button, type ButtonProps } from "@/components/ui/button";

/** `onResend` sonucu. Boş dönüş başarı sayılır. */
export interface ResendResult {
  /** Yeniden denemeden önce beklenecek saniye (sunucunun `Retry-After` değeri). */
  retryAfter?: number;
  /** Doluysa gönderim başarısızdır; "gönderildi" yerine bu metin gösterilir. */
  error?: React.ReactNode;
}

type ResendReturn = void | ResendResult | undefined;

export interface ResendActionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Reddedilen Promise genel hatayı gösterir (`errorMessage`, yoksa sözlük). */
  onResend: () => ResendReturn | Promise<ResendReturn>;
  /** Başarılı gönderimden sonraki bekleme (sn). Varsayılan 60. */
  cooldownSeconds?: number;
  /** İlk açılıştaki bekleme (sn): kod az önce gönderildiyse. Varsayılan 0. */
  defaultCooldown?: number;
  /** Düğme metni. */
  label?: React.ReactNode;
  /** Geri sayım sırasındaki düğme metni; `time` "0:45" biçimindedir. */
  cooldownLabel?: (time: string) => React.ReactNode;
  pendingLabel?: React.ReactNode;
  /** Başarı metni. */
  sentMessage?: React.ReactNode;
  /** `onResend` reddedilince gösterilen genel hata. Sunucunun kendi metni için `{ error }` döndürün. */
  errorMessage?: React.ReactNode;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  disabled?: boolean;
}

function formatCountdown(totalSeconds: number): string {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

const ResendAction = React.forwardRef<HTMLDivElement, ResendActionProps>(
  (
    {
      onResend,
      cooldownSeconds = 60,
      defaultCooldown = 0,
      label,
      cooldownLabel,
      pendingLabel,
      sentMessage,
      errorMessage,
      variant = "outline",
      size = "sm",
      disabled = false,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ resendAction: resendActionMessages }).resendAction;
    const [remaining, setRemaining] = React.useState(() => Math.max(0, Math.ceil(defaultCooldown)));
    const [pending, setPending] = React.useState(false);
    const [feedback, setFeedback] = React.useState<{ error: boolean; text: React.ReactNode } | null>(null);
    const endsAt = React.useRef<number | null>(null);
    const mounted = React.useRef(true);

    React.useEffect(() => {
      mounted.current = true;
      return () => {
        mounted.current = false;
      };
    }, []);

    const cooling = remaining > 0;
    React.useEffect(() => {
      if (!cooling) return undefined;
      endsAt.current ??= Date.now() + remaining * 1000;
      const timer = setInterval(() => {
        const left = Math.max(0, Math.ceil(((endsAt.current ?? 0) - Date.now()) / 1000));
        if (left === 0) endsAt.current = null;
        setRemaining(left);
      }, 1000);
      return () => clearInterval(timer);
      // Sayaç yalnız başlarken/biterken kurulur; `remaining` her saniye değişir.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cooling]);

    const startCooldown = (seconds: number) => {
      const whole = Math.max(0, Math.ceil(seconds));
      endsAt.current = whole > 0 ? Date.now() + whole * 1000 : null;
      setRemaining(whole);
    };

    const resend = async () => {
      if (cooling || pending || disabled) return;
      setFeedback(null);
      setPending(true);
      let result: ResendReturn;
      try {
        result = await onResend();
      } catch {
        result = { error: errorMessage ?? m.error };
      }
      if (!mounted.current) return;
      setPending(false);
      if (result?.error) {
        setFeedback({ error: true, text: result.error });
        startCooldown(result.retryAfter ?? 0);
        return;
      }
      setFeedback({ error: false, text: sentMessage ?? m.sent });
      startCooldown(result?.retryAfter ?? cooldownSeconds);
    };

    const time = formatCountdown(remaining);

    return (
      <div ref={ref} className={cn("flex flex-wrap items-center gap-x-3 gap-y-2", className)} {...props}>
        <Button
          type="button"
          variant={variant}
          size={size}
          disabled={disabled}
          aria-disabled={cooling || undefined}
          loading={pending}
          pendingLabel={pendingLabel ?? m.pending}
          onClick={() => void resend()}
          className="h-auto min-h-8 whitespace-normal tabular-nums aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        >
          {cooling ? (cooldownLabel ?? m.resendIn)(time) : (label ?? m.resend)}
        </Button>
        <span
          role="status"
          aria-live="polite"
          className={cn("min-w-0 text-sm empty:hidden", feedback?.error ? "text-destructive" : "text-foreground")}
        >
          {feedback?.text}
        </span>
      </div>
    );
  }
);
ResendAction.displayName = "ResendAction";

export { ResendAction };
