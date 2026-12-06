/**
 * ScoreBadge — 0-max arası puanı hap (pill) rozet içinde gösterir (ör. 8.4/10).
 * Zemin colors.secondary; değer colors.primary, 700 ağırlık ve tabular rakamlarla
 * hizalı; "/max" bölümü daha küçük ve soluk. Ekran okuyucu için
 * "Skor: X / max" etiketi verilir. Değer etkin dile göre biçimlenir (tr "8,4",
 * en "8.4"); `value` null/undefined ise "skor yok" durumu (— ve sözlük etiketi).
 */
import * as React from "react";
import {
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";

import { useDsLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { intlLocale } from "../i18n/locale";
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
}

function ScoreBadgeImpl({
  value,
  max = 10,
  format,
  emptyLabel,
  style,
  ...rest
}: ScoreBadgeProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const locale = useDsLocale();
  const empty = value === null || value === undefined || !Number.isFinite(value);
  const display = empty ? "—" : format ? format(value) : formatNumber(value, 1, intlLocale(locale));

  return (
    <View
      accessible
      
      aria-label={empty ? (emptyLabel ?? m.scoreBadge.empty) : m.scoreBadge.label(display, max)}
      {...rest}
      style={[
        styles.base,
        {
          backgroundColor: theme.colors.secondary,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.space.md,
          paddingVertical: theme.space.xs,
        },
        style,
      ]}
    >
      <RNText
        style={{
          color: empty ? theme.colors.mutedForeground : theme.colors.primary,
          fontSize: theme.fontSize["lg"] ?? 18,
          fontWeight: "700",
          fontVariant: ["tabular-nums"],
        }}
      >
        {display}
      </RNText>
      {empty ? null : (
        <RNText
          style={{
            color: theme.colors.mutedForeground,
            fontSize: theme.fontSize["xs"] ?? 12,
            fontWeight: "500",
            fontVariant: ["tabular-nums"],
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
});

/** Saf sunum bileşeni: aynı prop'larla yeniden render edilmez (Faz 5f performans). */
export const ScoreBadge = React.memo(ScoreBadgeImpl);
