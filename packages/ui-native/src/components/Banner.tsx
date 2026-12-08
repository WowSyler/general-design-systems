/**
 * Banner — sayfa içi uyarı/bilgi şeridi (web Alert karşılığı). Tonlar: info,
 * success, warning, destructive, neutral. Her tonun kendi glifi vardır (renk tek
 * başına sinyal değildir). Opsiyonel başlık, aksiyon ve kapatma butonu.
 * `OfflineBanner` çevrimdışı durum için hazır ön ayardır (Dolap/Fisly); Faz 5c ile
 * `status` (offline / reconnecting / online + otomatik gizlenen geri-çevrimiçi) kazandı.
 * (RN'in `Alert` API'siyle çakışmaması için adı Banner'dır.)
 */
import * as React from "react";
import { StyleSheet, View, type Role, type StyleProp, type ViewStyle } from "react-native";

import type { NativeTheme } from "@wowsyler/ds-tokens/native";

import { withAlpha } from "../internal/color";
import { DsText } from "../internal/DsText";
import { CloseGlyph } from "../internal/Glyphs";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { IconButton } from "./IconButton";
import { TextButton } from "./TextButton";

export type BannerTone = "info" | "success" | "warning" | "destructive" | "neutral";

export interface BannerProps {
  tone?: BannerTone;
  title?: string;
  message: string;
  /**
   * Glif yerine gösterilecek özel ikon. `false` (0.6'da belgelendi) ton çipini tamamen gizler —
   * metin kenara yaslanır; ton yine zemin/kenarlık renginde ve ekran okuyucu rolünde kalır.
   */
  icon?: React.ReactNode;
  /** Mesajın altında gösterilecek aksiyon (TextButton vb.). */
  action?: React.ReactNode;
  /** Verilirse kapatma (✕) butonu gösterilir. */
  onDismiss?: () => void;
  /**
   * `strip`: tam genişlik, köşesiz şerit (ekran üstü uyarılar için). `slim` (0.5.2): şerit gibi
   * ama tek satır — başlık gösterilmez, mesaj tek satıra kırpılır, aksiyon satırın sonundadır.
   * `compact` (0.6): zeminsiz ve kenarlıksız, ortalı küçük (xs) soluk metin — liste başı /
   * sekme çubuğu üstü sakin durum notu (ör. "Çevrimdışı · değişiklikler eşitlenecek"). Başlık
   * gösterilmez; metin sarar. Soluk metin sayfa/kart zemininde ≥ 4,5:1'dir (ton zemini yok).
   */
  variant?: "card" | "strip" | "slim" | "compact";
  /**
   * Kenarlık (0.6); varsayılan true. `false`: card/strip/slim kenarlığı çizilmez (ton zemini kalır).
   * `compact` her zaman kenarlıksızdır.
   */
  bordered?: boolean;
  /**
   * Ekran okuyucu rolünü ezer (0.6). Varsayılan tondan: warning/destructive `alert`, diğerleri
   * `summary`. Ör. acil olmayan bir uyarıyı `role="alert"` + `aria-live="polite"` ile duyurmak.
   */
  role?: Role;
  /**
   * Canlı bölge önceliğini ezer (0.6). Varsayılan tondan: warning/destructive `assertive`,
   * diğerleri `polite`. `"off"` duyurmayı kapatır.
   */
  "aria-live"?: "polite" | "assertive" | "off";
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

const GLYPH: Record<BannerTone, string> = {
  info: "i",
  success: "✓",
  warning: "!",
  destructive: "!",
  neutral: "•",
};

function toneColor(theme: NativeTheme, tone: BannerTone): string {
  switch (tone) {
    case "success":
      return theme.colors.success;
    case "warning":
      return theme.colors.warning;
    case "destructive":
      return theme.colors.destructive;
    case "neutral":
      return theme.colors.mutedForeground;
    case "info":
    default:
      return theme.colors.info;
  }
}

export function Banner({
  tone = "info",
  title,
  message,
  icon,
  action,
  onDismiss,
  variant = "card",
  bordered = true,
  role,
  "aria-live": ariaLive,
  style,
  testID,
}: BannerProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const accent = toneColor(theme, tone);
  const urgent = tone === "destructive" || tone === "warning";
  const compact = variant === "compact";
  const slim = variant === "slim" || compact;
  const showBorder = bordered && !compact;

  return (
    <View testID={testID}
      role={role ?? (urgent ? "alert" : "summary")}
      aria-live={ariaLive ?? (urgent ? "assertive" : "polite")}
      style={[
        styles.base,
        {
          backgroundColor: compact ? "transparent" : withAlpha(accent, 0.1),
          borderColor: withAlpha(accent, 0.35),
          padding: theme.space.md,
          columnGap: theme.space.md,
        },
        !showBorder
          ? variant === "card"
            ? { borderRadius: theme.radius.lg }
            : null
          : variant === "card"
            ? { borderRadius: theme.radius.lg, borderWidth: StyleSheet.hairlineWidth }
            : { borderBottomWidth: StyleSheet.hairlineWidth },
        slim ? { alignItems: "center", paddingVertical: theme.space.xs, columnGap: theme.space.sm } : null,
        compact ? { justifyContent: "center", columnGap: theme.space.xs } : null,
        style,
      ]}
    >
      {icon ?? (
        <View
          aria-hidden
          importantForAccessibility="no"
          style={[styles.chip, slim ? styles.chipSlim : null, { backgroundColor: accent, borderRadius: theme.radius.pill }]}
        >
          <DsText
            allowFontScaling={false}
            style={{ color: theme.colors.background, fontSize: 13, lineHeight: 16, fontWeight: "800" }}
          >
            {GLYPH[tone]}
          </DsText>
        </View>
      )}
      {compact ? (
        <>
          <DsText
            style={{
              flexShrink: 1,
              textAlign: "center",
              color: theme.colors.mutedForeground,
              fontSize: theme.fontSize["xs"] ?? 12,
              lineHeight: 16,
            }}
          >
            {message}
          </DsText>
          {action !== undefined ? <View>{action}</View> : null}
        </>
      ) : slim ? (
        <>
          <DsText
            numberOfLines={1}
            style={{ flex: 1, color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20 }}
          >
            {message}
          </DsText>
          {action !== undefined ? <View>{action}</View> : null}
        </>
      ) : (
      <View style={{ flex: 1, rowGap: 2 }}>
        {title !== undefined ? (
          <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "600", lineHeight: 20 }}>
            {title}
          </DsText>
        ) : null}
        {/* 0.5.3: başlık olsa da mesaj foreground — mutedForeground ton zemininde (%10) AA'nın altına iniyordu
            (web Alert callout ile aynı düzeltme; hiyerarşi başlığın kalın yazısında). */}
        <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20 }}>
          {message}
        </DsText>
        {action !== undefined ? <View style={{ marginTop: theme.space.xs }}>{action}</View> : null}
      </View>
      )}
      {onDismiss !== undefined ? (
        <IconButton
          size="sm"
          bleed
          accessibilityLabel={m.banner.close}
          onPress={onDismiss}
          icon={<CloseGlyph color={theme.colors.mutedForeground} size={14} />}
        />
      ) : null}
    </View>
  );
}

export type NetworkStatus = "online" | "offline" | "reconnecting";

export interface OfflineBannerProps extends Omit<BannerProps, "tone" | "message" | "title"> {
  /**
   * Çevrimdışı durumunun tonu (0.5.3); varsayılan `warning`. Sakin, nötr bir çevrimdışı şeridi için
   * `tone="neutral"` (ör. `variant="slim"` ile sekme çubuğu üstünde). `reconnecting` (info) ve geri-çevrimiçi
   * (success) durumlarının tonu değişmez. Ekran okuyucu rolü tondan gelir: warning/destructive `alert`, diğerleri
   * `summary` (kibar canlı bölge).
   */
  tone?: BannerTone;
  /**
   * Çevrimdışı başlığı (0.5.2): verilmezse sözlükteki "Çevrimdışısınız"; `null` başlığı gizler
   * (yalnız mesaj). `variant="slim"` her zaman başlıksızdır.
   */
  title?: string | null;
  /**
   * Görünürlük (ör. NetInfo'dan `!isConnected`). false iken hiçbir şey render etmez.
   * Yalnız `status` verilmediğinde kullanılır (eski API).
   */
  visible?: boolean;
  message?: string;
  /**
   * Bağlantı durumu (Faz 5c). `offline` → uyarı şeridi, `reconnecting` → bilgi,
   * offline/reconnecting'den `online`'a geçişte "Tekrar çevrimiçisiniz" (başarı)
   * `autoHideDelay` ms gösterilip gizlenir. Kibar canlı bölge her zaman bağlıdır.
   */
  status?: NetworkStatus;
  /** Geri-çevrimiçi bildiriminin süresi (ms); varsayılan 3000, 0 → gizlenmez. */
  autoHideDelay?: number;
  onHide?: () => void;
  /** Çevrimdışıyken "Tekrar dene" aksiyonu (`action` verilmemişse). */
  onRetry?: () => void;
  retryLabel?: string;
}

/**
 * Çevrimdışı uyarısı — uyarı tonunda (ya da `tone`) şerit; bağlantı gelince gizlenir.
 * `variant="slim"` (0.5.2): tek satırlık, başlıksız ince şerit (aksiyon satır sonunda).
 */
export function OfflineBanner({
  visible = true,
  tone = "warning",
  title,
  message,
  variant = "strip",
  status,
  autoHideDelay = 3000,
  onHide,
  onRetry,
  retryLabel,
  action,
  "aria-live": ariaLive,
  ...rest
}: OfflineBannerProps): React.JSX.Element | null {
  const m = useDsMessages();
  const [prevStatus, setPrevStatus] = React.useState<NetworkStatus | undefined>(status);
  const [backOnline, setBackOnline] = React.useState(false);
  const onHideRef = React.useRef(onHide);
  onHideRef.current = onHide;

  // Geçiş render sırasında algılanır (boş kare / titreme olmaz).
  if (status !== prevStatus) {
    setPrevStatus(status);
    setBackOnline(status === "online" && prevStatus !== undefined && prevStatus !== "online");
  }

  React.useEffect(() => {
    if (!backOnline || autoHideDelay <= 0) return undefined;
    const timer = setTimeout(() => {
      setBackOnline(false);
      onHideRef.current?.();
    }, autoHideDelay);
    return () => clearTimeout(timer);
  }, [backOnline, autoHideDelay]);

  // Tüketici canlı bölge ezmesi (0.6) hem iç Banner'a hem status kabına uygulanır.
  const bannerRest = ariaLive === undefined ? rest : { ...rest, "aria-live": ariaLive };
  const offlineTitle = variant === "slim" || variant === "compact" || title === null ? undefined : (title ?? m.offlineBanner.offlineTitle);
  const retryAction =
    action ?? (onRetry ? <TextButton size="sm" title={retryLabel ?? m.offlineBanner.retry} onPress={onRetry} /> : undefined);

  // Eski API: status yok → görünürlük `visible` ile (birebir önceki davranış).
  if (status === undefined) {
    if (!visible) return null;
    return (
      <Banner
        tone={tone}
        title={offlineTitle}
        message={message ?? m.offlineBanner.offlineMessage}
        variant={variant}
        action={retryAction}
        {...bannerRest}
      />
    );
  }

  let content: React.ReactNode = null;
  if (status === "offline") {
    content = (
      <Banner
        tone={tone}
        title={offlineTitle}
        message={message ?? m.offlineBanner.offlineMessage}
        variant={variant}
        action={retryAction}
        {...bannerRest}
      />
    );
  } else if (status === "reconnecting") {
    content = <Banner tone="info" message={m.offlineBanner.reconnecting} variant={variant} {...bannerRest} />;
  } else if (backOnline) {
    content = <Banner tone="success" message={m.offlineBanner.online} variant={variant} {...bannerRest} />;
  }
  return (
    <View
      accessibilityLiveRegion={ariaLive === "off" ? "none" : (ariaLive ?? "polite")}
      aria-live={ariaLive ?? "polite"}
    >
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  chip: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  chipSlim: {
    width: 18,
    height: 18,
    marginTop: 0,
  },
});
