/**
 * ScoreBadge — 0-max arası puanı hap (pill) rozet içinde gösterir (ör. 8.4/10).
 * Zemin colors.secondary; değer colors.primary, 700 ağırlık ve tabular rakamlarla
 * hizalı; "/max" bölümü daha küçük ve soluk. Ekran okuyucu için
 * "Skor: X / max" etiketi verilir. Değer etkin dile göre biçimlenir (tr "8,4",
 * en "8.4"); `value` null/undefined ise "skor yok" durumu (— ve sözlük etiketi).
 *
 * 0.5.1: `size` (sm · md · lg; varsayılan md = önceki görünüm) ve `shape="circle"`
 * (hero skorlar için daire: sm 40 · md 56 · lg 72 pt; "/max" değerin altında).
 * Tüketicinin `aria-label` / `accessibilityLabel`'ı sözlük etiketini ezer.
 */
import * as React from "react";
import {
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";

import { useDsIntlLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { intlLocale } from "../i18n/locale";
import { consumerLabel } from "../internal/a11y";
import { formatNumber } from "../internal/format";
import { DsText as RNText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";

export interface ScoreBadgeProps extends ViewProps {
  /** Gösterilecek puan (varsayılan: bir ondalık, etkin dile göre). null/undefined → "skor yok". */
  value: number | null | undefined;
  /** Üst sınır; varsayılan 10. */
  max?: number;
  /** Özel sayı biçimlendirici (görünen metin ve erişilebilirlik etiketi için). */
  format?: (value: number) => string;
  /** "Skor yok" durumunun erişilebilir etiketi; varsayılan sözlükten. */
  emptyLabel?: string;
  /** Boyut; varsayılan "md" (önceki görünüm). */
  size?: ScoreBadgeSize;
  /** "pill" (varsayılan) ya da "circle" (hero skor; sm 40 · md 56 · lg 72 pt). */
  shape?: ScoreBadgeShape;
}

export type ScoreBadgeSize = "sm" | "md" | "lg";
export type ScoreBadgeShape = "pill" | "circle";

/** Daire çapları (pt). */
export const SCORE_BADGE_CIRCLE_SIZE: Record<ScoreBadgeSize, number> = { sm: 40, md: 56, lg: 72 };

type FontKey = "2xs" | "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl";
type SpaceKey = "xs" | "sm" | "md" | "lg";

/** Hap ölçüleri: md önceki sabit değerlerdir. */
const PILL: Record<ScoreBadgeSize, { value: FontKey; max: FontKey; padH: SpaceKey; padV: SpaceKey }> = {
  sm: { value: "sm", max: "2xs", padH: "sm", padV: "xs" },
  md: { value: "lg", max: "xs", padH: "md", padV: "xs" },
  lg: { value: "2xl", max: "sm", padH: "lg", padV: "sm" },
};

const CIRCLE: Record<ScoreBadgeSize, { value: FontKey; max: FontKey }> = {
  sm: { value: "sm", max: "2xs" },
  md: { value: "xl", max: "xs" },
  lg: { value: "3xl", max: "sm" },
};

function ScoreBadgeImpl({
  value,
  max = 10,
  format,
  emptyLabel,
  size = "md",
  shape = "pill",
  style,
  accessibilityLabel,
  "aria-label": ariaLabel,
  ...rest
}: ScoreBadgeProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const locale = useDsIntlLocale();
  const empty = value === null || value === undefined || !Number.isFinite(value);
  const display = empty ? "—" : format ? format(value) : formatNumber(value, 1, intlLocale(locale));
  const circle = shape === "circle";
  const fonts = circle ? CIRCLE[size] : PILL[size];
  const valueSize = theme.fontSize[fonts.value] ?? 18;
  const maxSize = theme.fontSize[fonts.max] ?? 12;
  const diameter = SCORE_BADGE_CIRCLE_SIZE[size];
  const pill = PILL[size];

  return (
    <View
      accessible
      aria-label={consumerLabel(
        ariaLabel,
        accessibilityLabel,
        empty ? (emptyLabel ?? m.scoreBadge.empty) : m.scoreBadge.label(display, max),
      )}
      {...rest}
      style={[
        circle ? styles.circle : styles.base,
        circle
          ? {
              backgroundColor: theme.colors.secondary,
              width: diameter,
              height: diameter,
              borderRadius: diameter / 2,
            }
          : {
              backgroundColor: theme.colors.secondary,
              borderRadius: theme.radius.pill,
              paddingHorizontal: theme.space[pill.padH],
              paddingVertical: theme.space[pill.padV],
            },
        style,
      ]}
    >
      <RNText
        style={{
          color: empty ? theme.colors.mutedForeground : theme.colors.primary,
          fontSize: valueSize,
          fontWeight: "700",
          fontVariant: ["tabular-nums"],
          ...(circle ? { lineHeight: Math.round(valueSize * 1.15) } : null),
        }}
      >
        {display}
      </RNText>
      {empty ? null : (
        <RNText
          style={{
            color: theme.colors.mutedForeground,
            fontSize: maxSize,
            fontWeight: "500",
            fontVariant: ["tabular-nums"],
            ...(circle ? { lineHeight: Math.round(maxSize * 1.2) } : null),
          }}
        >
          {`/${max}`}
        </RNText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "baseline",
    alignSelf: "flex-start",
  },
  circle: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
});

/** Saf sunum bileşeni: aynı prop'larla yeniden render edilmez (Faz 5f performans). */
export const ScoreBadge = React.memo(ScoreBadgeImpl);
