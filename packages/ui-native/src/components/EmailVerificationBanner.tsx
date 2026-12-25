/**
 * EmailVerificationBanner — doğrulanmamış e-posta uyarısı ve bekleme süreli "tekrar gönder"
 * (web `EmailVerificationBanner` karşılığı; `Banner` + `TextButton`).
 *
 * - `onResend` başarıyla bitince `cooldownSeconds` kadar geri sayar; `retryAfter` dönerse (sunucunun
 *   429 `Retry-After` değeri) o süre kullanılır. Süre saat farkından hesaplanır: uygulama arka
 *   plandan dönünce doğru kalır.
 * - Geri sayım ekran okuyucuya duyurulmaz; yalnız sonuç ("gönderildi" / hata) kibar canlı bölgededir.
 * - Düğme başka bir ekrana götürecekse `action` verin (`onResend` olmadan).
 */
import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { useNativeTheme } from "../theme/ThemeProvider";
import { Banner, type BannerTone } from "./Banner";
import { TextButton } from "./TextButton";

/** `onResend` sonucu. Boş dönüş başarı sayılır. */
export interface ResendResult {
  /** Yeniden denemeden önce beklenecek saniye. */
  retryAfter?: number;
  /** Doluysa gönderim başarısızdır; "gönderildi" yerine bu metin gösterilir. */
  error?: string;
}

type ResendReturn = void | ResendResult | undefined;

export interface EmailVerificationBannerProps {
  /** Doğrulanacak adres; varsayılan metinde gösterilir. */
  email?: string;
  /** Başlık. Varsayılan sözlükten; `null` kaldırır. */
  title?: string | null;
  message?: string;
  /** Varsayılan "warning". */
  tone?: BannerTone;
  variant?: "card" | "strip";
  /** Glif yerine özel ikon; `false` gizler. */
  icon?: React.ReactNode;
  /** Reddedilen Promise genel hatayı gösterir (`errorMessage`, yoksa sözlük). */
  onResend?: () => ResendReturn | Promise<ResendReturn>;
  /** Başarılı gönderimden sonraki bekleme (sn). Varsayılan 60. */
  cooldownSeconds?: number;
  /** İlk açılıştaki bekleme (sn). Varsayılan 0. */
  defaultCooldown?: number;
  resendLabel?: string;
  /** Geri sayım sırasındaki düğme metni; `time` "0:45" biçimindedir. */
  cooldownLabel?: (time: string) => string;
  pendingLabel?: string;
  sentMessage?: string;
  /** `onResend` reddedilince gösterilen genel hata. Sunucunun kendi metni için `{ error }` döndürün. */
  errorMessage?: string;
  /** Tekrar gönder düğmesinden sonra gelen ek eylem. */
  action?: React.ReactNode;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

function formatCountdown(totalSeconds: number): string {
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

export function EmailVerificationBanner({
  email,
  title,
  message,
  tone = "warning",
  variant = "card",
  icon,
  onResend,
  cooldownSeconds = 60,
  defaultCooldown = 0,
  resendLabel,
  cooldownLabel,
  pendingLabel,
  sentMessage,
  errorMessage,
  action,
  onDismiss,
  style,
  testID,
}: EmailVerificationBannerProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages().emailVerification;
  const [remaining, setRemaining] = React.useState(() => Math.max(0, Math.ceil(defaultCooldown)));
  const [pending, setPending] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ error: boolean; text: string } | null>(null);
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
    if (!onResend || cooling || pending) return;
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

  const buttonTitle = pending
    ? (pendingLabel ?? m.pending)
    : cooling
      ? (cooldownLabel ?? m.resendIn)(formatCountdown(remaining))
      : (resendLabel ?? m.resend);

  return (
    <Banner
      testID={testID}
      tone={tone}
      variant={variant}
      icon={icon}
      role="summary"
      aria-live="off"
      title={title === null ? undefined : (title ?? m.title)}
      message={message ?? (email !== undefined ? m.descriptionWithEmail(email) : m.description)}
      onDismiss={onDismiss}
      style={style}
      action={
        onResend !== undefined || action !== undefined ? (
          <View style={{ rowGap: theme.space.xs }}>
            {onResend !== undefined ? (
              <>
                <View
                  accessibilityLiveRegion="polite"
                  aria-live="polite"
                >
                  {feedback !== null ? (
                    <DsText
                      style={{
                        color: feedback.error ? theme.colors.destructiveText : theme.colors.foreground,
                        fontSize: theme.fontSize["sm"] ?? 14,
                        lineHeight: 20,
                      }}
                    >
                      {feedback.text}
                    </DsText>
                  ) : null}
                </View>
                <TextButton
                  size="sm"
                  tone="foreground"
                  underline
                  title={buttonTitle}
                  disabled={cooling || pending}
                  aria-busy={pending}
                  onPress={() => void resend()}
                />
              </>
            ) : null}
            {action}
          </View>
        ) : undefined
      }
    />
  );
}
