/**
 * QuotaBadge — kompakt kullanım çipi ("3/5"). Ton web Meter eşik mantığıyla
 * yükselir (`quotaLevel`: oran > 0.8 warning, >= 1 destructive). Ekran okuyucu
 * tam cümleyi okur ("5 hakkın 3 tanesi kullanıldı", doluysa "Kota doldu").
 *
 * 0.5.1 (hepsi isteğe bağlı, varsayılan görünüm değişmez):
 * - `mode="remaining"`: kalan hakkı sözlükten gösterir ("2 kaldı"; okunan:
 *   "5 hakkın 2 tanesi kaldı"). Kalan 0'ın altına inmez; ton yine kullanıma göre.
 * - `valueLabel`: görünen değer metnini ("3/5" ya da "2 kaldı") doğrudan verir;
 *   `label` öneki korunur. Erişilebilir cümle sözlükten gelmeye devam eder.
 * - `onPress`: kök `role="button"` Pressable olur; dokunma kutusu ≥ 44pt
 *   (dikeyde negatif margin, yerleşim çip yüksekliğinde kalır).
 * - `accessibilityLabel` / `aria-label` sözlük cümlesini ezer.
 */
import * as React from "react";
import { Pressable, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { consumerLabel } from "../internal/a11y";
import { quotaLevel, USAGE_THRESHOLDS, type DsTone, type UsageThresholds } from "../internal/levels";
import { ToneChip } from "../internal/ToneChip";
import { touchOverhang } from "../internal/touch";
import { useDsMessages } from "../i18n/DsLocaleProvider";

export { quotaLevel, USAGE_THRESHOLDS, type UsageLevel, type UsageThresholds } from "../internal/levels";

export type QuotaBadgeMode = "used" | "remaining";

export interface QuotaBadgeProps {
  used: number;
  limit: number;
  thresholds?: UsageThresholds;
  /** Eşik geçilmediğinde (ya da `escalate={false}` iken her zaman) ton; varsayılan "neutral". */
  tone?: DsTone;
  /**
   * Kullanıma göre ton yükseltme (0.5.3); varsayılan `true` (oran > 0,8 → warning, ≥ 1 → destructive).
   * `false`: ton her zaman `tone` olur — kotanın uyarı değil bilgi olduğu yerler (ör. ücretsiz plan sayacı, nötr
   * "3/5" etiketi). Seviye yine hesaplanır: doluysa ekran okuyucu "kota doldu" eki korunur.
   */
  escalate?: boolean;
  /** Kısa ad (ör. "AI"); görünen metnin önüne eklenir. */
  label?: string;
  size?: "sm" | "md";
  format?: (value: number) => string;
  /** "used" (varsayılan, "3/5") ya da "remaining" (kalan, sözlükten: "2 kaldı"). */
  mode?: QuotaBadgeMode;
  /** Görünen değer metnini ezer ("3/5" yerine); `label` öneki korunur. */
  valueLabel?: string;
  /** Verilirse çip basılabilir olur (`role="button"`, ≥ 44pt dokunma kutusu). */
  onPress?: (event: GestureResponderEvent) => void;
  /**
   * İkinci satır (0.6), ör. yenilenme tarihi "1 Ocak'ta yenilenir". Çip iki satır olur
   * (sabit yükseklik yerine `minHeight`); erişilebilir cümlenin sonuna eklenir.
   */
  detail?: string;
  /**
   * Satır sınırı (0.6); varsayılan 1 (tek satır, kırpılır — önceki görünüm). 0 sınırsız:
   * uzun çevirilerde ("Noch 2 KI-Analysen übrig") metin kesilmeden sarar.
   */
  numberOfLines?: number;
  /**
   * Kibar canlı bölge (0.6); varsayılan false. `true`: kullanım değişince ekran okuyucu yeni
   * cümleyi duyurur (`aria-live="polite"`). Basılabilir çipte kap üzerindedir.
   */
  live?: boolean;
  /** Basılabilir çipte ek ipucu (ör. "Planları gösterir"). */
  accessibilityHint?: string;
  disabled?: boolean;
  /** Erişilebilir adı ezer (sözlük cümlesinin yerine). `aria-label` önceliklidir. */
  accessibilityLabel?: string;
  "aria-label"?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const CHIP_HEIGHT = { sm: 24, md: 28 } as const;

export function QuotaBadge({
  used,
  limit,
  thresholds = USAGE_THRESHOLDS,
  tone = "neutral",
  escalate = true,
  label,
  size = "sm",
  format = (v) => String(Math.round(v)),
  mode = "used",
  valueLabel,
  detail,
  numberOfLines = 1,
  live = false,
  onPress,
  accessibilityHint,
  disabled,
  accessibilityLabel,
  "aria-label": ariaLabel,
  style,
  testID,
}: QuotaBadgeProps): React.JSX.Element {
  const m = useDsMessages();
  const level = quotaLevel(used, limit, thresholds);
  const activeTone: DsTone = !escalate
    ? tone
    : level === "over" ? "destructive" : level === "warning" ? "warning" : tone;
  const remaining = Math.max(0, limit - used);
  const sentence =
    mode === "remaining"
      ? m.quotaBadge.remainingUsage(format(remaining), format(limit))
      : m.quotaBadge.usage(format(used), format(limit));
  const a11y = consumerLabel(
    ariaLabel,
    accessibilityLabel,
    `${label ? `${label}: ` : ""}${sentence}${level === "over" ? `, ${m.quotaBadge.exhausted}` : ""}${detail ? `, ${detail}` : ""}`,
  );
  const value =
    valueLabel ?? (mode === "remaining" ? m.quotaBadge.remaining(format(remaining)) : `${format(used)}/${format(limit)}`);
  const text = `${label ? `${label} ` : ""}${value}`;

  if (onPress === undefined) {
    return (
      <ToneChip
        testID={testID}
        tone={activeTone}
        size={size}
        label={text}
        detail={detail}
        numberOfLines={numberOfLines}
        live={live}
        accessibilityLabel={a11y}
        style={style}
      />
    );
  }

  // Çok satırlı çipin yüksekliği sabit değil: dokunma kutusu taşması yalnız tek satırda.
  const multiline = detail !== undefined || numberOfLines !== 1;
  const overhang = multiline ? 0 : touchOverhang(CHIP_HEIGHT[size]);
  return (
    <Pressable
      testID={testID}
      role="button"
      aria-label={a11y}
      aria-disabled={disabled === true ? true : undefined}
      accessibilityHint={accessibilityHint}
      {...(live ? { "aria-live": "polite" as const, accessibilityLiveRegion: "polite" as const } : null)}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          alignSelf: "flex-start",
          justifyContent: "center",
          alignItems: "center",
          minHeight: MIN_TOUCH_TARGET,
          minWidth: MIN_TOUCH_TARGET,
          marginVertical: -overhang,
          opacity: disabled === true ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <ToneChip
        tone={activeTone}
        size={size}
        label={text}
        detail={detail}
        numberOfLines={numberOfLines}
        accessible={false}
      />
    </Pressable>
  );
}
