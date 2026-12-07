/**
 * DonutChart — halka grafik (Fisly kategori dağılımı, GlowScan metrik payları).
 * Dilim renkleri temanın chart1..chart5 paletinden (ya da veri `color`'ından).
 * Ortada toplam/başlık; altta (telefon) ya da yanda (`legendPosition="side"`)
 * yüzdelerle lejant. Ekran okuyucu tüm dağılımı tek cümlede okur.
 *
 * Etkileşim (opt-in: `onSelect` / `selectedIndex` / `interactive`): halkaya
 * (açıdan dilim bulunur) ya da lejant satırına dokunmak dilimi seçer; diğer
 * dilimler soluklaşır ve ortadaki metin seçili dilimin değer/etiketine döner
 * (donut'ta ipucu balonu yerine merkez okuma). Lejant satırları etiketli düğmedir.
 */
import * as React from "react";
import { Pressable, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

import { useDsIntlLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { intlLocale } from "../i18n/locale";
import { formatPercent } from "../internal/format";
import { pressedState } from "../internal/a11y";
import { DsText } from "../internal/DsText";
import { touchOverhang, touchSize } from "../internal/touch";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useChartSelection, type ChartSelectionProps } from "./interaction";
import { colorAt } from "./palette";

/** Halka üzerindeki noktadan dilim indeksi (saat 12'den saat yönünde). */
export function sliceAt(x: number, y: number, size: number, fractions: ReadonlyArray<number>): number | null {
  const dx = x - size / 2;
  const dy = y - size / 2;
  if (Math.hypot(dx, dy) > size / 2) return null;
  let angle = Math.atan2(dx, -dy) / (2 * Math.PI);
  if (angle < 0) angle += 1;
  let acc = 0;
  for (let i = 0; i < fractions.length; i += 1) {
    acc += fractions[i] ?? 0;
    if (angle < acc) return i;
  }
  return null;
}

export interface DonutDatum {
  label: string;
  value: number;
  color?: string;
}

export interface DonutChartProps extends Omit<ChartSelectionProps<DonutDatum>, "showTooltip"> {
  data: DonutDatum[];
  size?: number;
  /** Halka kalınlığı; varsayılan size * 0.14. */
  thickness?: number;
  centerValue?: string;
  centerLabel?: string;
  showLegend?: boolean;
  legendPosition?: "bottom" | "side";
  /** Lejantta değer biçimlendirici (varsayılan: yüzde). */
  formatValue?: (value: number, percent: number) => string;
  /** Erişilebilirlik başlığı (ör. "Harcama dağılımı"). */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function DonutChart({
  data,
  size = 180,
  thickness,
  centerValue,
  centerLabel,
  showLegend = true,
  legendPosition = "bottom",
  formatValue: formatValueProp,
  accessibilityLabel,
  style,
  accessibilityHint,
  testID,
  ...selection
}: DonutChartProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const locale = useDsIntlLocale();
  const formatValue = formatValueProp ?? ((_v: number, p: number) => formatPercent(Math.round(p), intlLocale(locale)));
  const { active: interactive, index: selected, toggle } = useChartSelection(data, selection);
  const stroke = thickness ?? Math.round(size * 0.14);
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + Math.max(0, d.value), 0);
  const gap = data.length > 1 ? Math.min(4, circumference * 0.01) : 0;

  let offset = 0;
  const arcs = data.map((d, i) => {
    const pct = total > 0 ? Math.max(0, d.value) / total : 0;
    const len = Math.max(0, pct * circumference - gap);
    const arc = { color: colorAt(theme, i, d.color), len, offset, pct: pct * 100, datum: d };
    offset += pct * circumference;
    return arc;
  });

  const summary = `${accessibilityLabel ?? m.chart.donut}: ${arcs.map((a) => `${a.datum.label} ${formatValue(a.datum.value, a.pct)}`).join(", ")}`;
  const side = legendPosition === "side";
  const sel = selected !== null ? arcs[selected] : undefined;
  const shownValue = sel !== undefined ? formatValue(sel.datum.value, sel.pct) : centerValue;
  const shownLabel = sel !== undefined ? sel.datum.label : centerLabel;
  const dim = (i: number) => (selected !== null && selected !== i ? 0.35 : 1);
  const onRingRelease = (e: GestureResponderEvent) => {
    const i = sliceAt(e.nativeEvent.locationX, e.nativeEvent.locationY, size, arcs.map((a) => a.pct / 100));
    if (i !== null) toggle(i);
  };

  return (
    <View testID={testID}
      {...(interactive
        ? { role: "group" as const, "aria-label": summary, accessibilityHint: accessibilityHint ?? m.chart.selectHint }
        : { accessible: true, role: "img" as const, "aria-label": summary })}
      style={[{ flexDirection: side ? "row" : "column", alignItems: "center", columnGap: theme.space.xl, rowGap: theme.space.lg }, style]}
    >
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <G transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <Circle cx={size / 2} cy={size / 2} r={r} stroke={theme.colors.muted} strokeWidth={stroke} fill="none" />
            {arcs.map((a, i) =>
              a.len > 0 ? (
                <Circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  stroke={a.color}
                  strokeWidth={stroke}
                  fill="none"
                  strokeDasharray={`${a.len} ${circumference}`}
                  strokeDashoffset={-a.offset}
                  strokeLinecap={data.length === 1 ? "round" : "butt"}
                  opacity={dim(i)}
                />
              ) : null,
            )}
          </G>
        </Svg>
        {interactive ? (
          <View
            style={{ position: "absolute", top: 0, start: 0, width: size, height: size }}
            onStartShouldSetResponder={() => true}
            onResponderRelease={onRingRelease}
          />
        ) : null}
        {shownValue !== undefined || shownLabel !== undefined ? (
          <View style={{ pointerEvents: interactive ? "none" : "auto", position: "absolute", top: 0, bottom: 0, start: 0, end: 0, alignItems: "center", justifyContent: "center", paddingHorizontal: stroke + 4 }}>
            {shownValue !== undefined ? (
              <DsText fontRole="heading" numberOfLines={1} adjustsFontSizeToFit style={{ color: theme.colors.foreground, fontSize: Math.round(size * 0.14), fontWeight: "700", fontVariant: ["tabular-nums"] }}>
                {shownValue}
              </DsText>
            ) : null}
            {shownLabel !== undefined ? (
              <DsText numberOfLines={1} style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12 }}>{shownLabel}</DsText>
            ) : null}
          </View>
        ) : null}
      </View>
      {showLegend ? (
        <View style={{ rowGap: theme.space.sm, alignSelf: side ? "center" : "stretch", flexShrink: 1 }}>
          {arcs.map((a, i) => {
            const rowStyle: ViewStyle = { flexDirection: "row", alignItems: "center", columnGap: theme.space.sm, opacity: dim(i) };
            const row = (
              <>
              <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: a.color }} />
              <DsText numberOfLines={1} style={{ flexShrink: 1, flexGrow: side ? 0 : 1, color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14 }}>
                {a.datum.label}
              </DsText>
              <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "600", fontVariant: ["tabular-nums"], marginStart: side ? theme.space.md : 0 }}>
                {formatValue(a.datum.value, a.pct)}
              </DsText>
              </>
            );
            return interactive ? (
              <Pressable
                key={i}
                role="button"
                aria-label={`${a.datum.label}: ${formatValue(a.datum.value, a.pct)}`}
                {...pressedState(selected === i)}
                onPress={() => toggle(i)}
                // Görsel satır 32pt; dokunma kutusu 44pt (negatif dikey margin → yerleşim değişmez)
                style={[rowStyle, { minHeight: touchSize(32), marginVertical: -touchOverhang(32) }]}
              >
                {row}
              </Pressable>
            ) : (
              <View key={i} style={rowStyle}>
                {row}
              </View>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
