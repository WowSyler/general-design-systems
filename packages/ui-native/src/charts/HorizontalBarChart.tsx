/**
 * HorizontalBarChart — kategori dağılımı (Fisly harcama kategorileri, Dolap
 * satış kanalları). Her satır: opsiyonel ikon, etiket, değer + yüzde ve altında
 * yatay çubuk (ray: muted, dolgu: chart1..chart8 ya da veri `color`'ı).
 * View tabanlıdır (SVG gerekmez). `sort="desc"` büyükten küçüğe sıralar,
 * `maxItems` fazlasını "Diğer" satırında toplar.
 *
 * Etkileşim (opt-in: `onSelect` / `selectedIndex` / `interactive`): satıra
 * dokunmak seçer (diğerleri soluklaşır); satırlar etiketli düğmedir. Seçim
 * indeksi görüntülenen (sıralanmış/toplanmış) listeye göredir; `onSelect`
 * ikinci argümanda ilgili satırın verisini verir.
 */
import * as React from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";

import { useDsIntlLocale, useDsMessages } from "../i18n/DsLocaleProvider";
import { intlLocale } from "../i18n/locale";
import { tr } from "../i18n/messages";
import { formatPercent } from "../internal/format";
import { pressedState } from "../internal/a11y";
import { DsText } from "../internal/DsText";
import { touchOverhang, touchSize } from "../internal/touch";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useChartSelection, type ChartSelectionProps } from "./interaction";
import { colorAt } from "./palette";

export interface HorizontalBarDatum {
  label: string;
  value: number;
  color?: string;
  /** Etiketin solunda ikon düğümü. */
  icon?: React.ReactNode;
}

export interface HorizontalBarChartProps extends Omit<ChartSelectionProps<HorizontalBarDatum>, "showTooltip"> {
  data: ReadonlyArray<HorizontalBarDatum>;
  formatValue?: (value: number) => string;
  /** Yüzde sütunu; varsayılan true. */
  showPercent?: boolean;
  /** "desc": büyükten küçüğe; varsayılan "none" (verilen sıra). */
  sort?: "none" | "desc";
  /** Bu sayıdan fazla satır "Diğer"de toplanır. */
  maxItems?: number;
  /** Toplam satırının etiketi; varsayılan sözlükten ("Diğer"). */
  otherLabel?: string;
  /** Çubuk kalınlığı; varsayılan 8. */
  barHeight?: number;
  /** Çubuk ölçeği: "max" (en büyük = tam) ya da "total" (pay). Varsayılan "max". */
  scale?: "max" | "total";
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

/** Sıralama + "Diğer" toplaması (saf; testlenebilir). */
export function prepareBreakdown(
  data: ReadonlyArray<HorizontalBarDatum>,
  { sort = "none", maxItems, otherLabel = tr.chart.other }: { sort?: "none" | "desc"; maxItems?: number; otherLabel?: string } = {},
): HorizontalBarDatum[] {
  const rows = sort === "desc" ? [...data].sort((a, b) => b.value - a.value) : [...data];
  if (maxItems === undefined || maxItems < 1 || rows.length <= maxItems) return rows;
  const head = rows.slice(0, maxItems - 1);
  const rest = rows.slice(maxItems - 1);
  return [...head, { label: otherLabel, value: rest.reduce((s, d) => s + Math.max(0, d.value), 0) }];
}

export function HorizontalBarChart({
  data,
  formatValue = (v) => String(v),
  showPercent = true,
  sort = "none",
  maxItems,
  otherLabel,
  barHeight = 8,
  scale = "max",
  accessibilityLabel,
  style,
  accessibilityHint,
  testID,
  ...selection
}: HorizontalBarChartProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const locale = useDsIntlLocale();
  const percentText = (v: number) => formatPercent(Math.round(v), intlLocale(locale));
  const rows = React.useMemo(
    () => prepareBreakdown(data, { sort, maxItems, otherLabel: otherLabel ?? m.chart.other }),
    [data, sort, maxItems, otherLabel, m.chart.other],
  );
  const { active: interactive, index: selected, toggle } = useChartSelection(rows, selection);
  const total = rows.reduce((s, d) => s + Math.max(0, d.value), 0);
  const max = Math.max(1, ...rows.map((d) => d.value));
  const pct = (v: number) => (total > 0 ? (Math.max(0, v) / total) * 100 : 0);
  const describe = (d: HorizontalBarDatum) => `${d.label} ${formatValue(d.value)}${showPercent ? `, ${percentText(pct(d.value))}` : ""}`;
  const summary = `${accessibilityLabel ?? m.chart.breakdown}: ${rows.map(describe).join("; ")}`;

  return (
    <View testID={testID}
      {...(interactive
        ? { role: "group" as const, "aria-label": summary, accessibilityHint: accessibilityHint ?? m.chart.selectHint }
        : { accessible: true, role: "img" as const, "aria-label": summary })}
      style={[{ rowGap: theme.space.md }, style]}
    >
      {rows.map((d, i) => {
        const color = colorAt(theme, i, d.color);
        const fill = scale === "total" ? pct(d.value) : (Math.max(0, d.value) / max) * 100;
        const rowStyle: ViewStyle = { rowGap: theme.space.xs, opacity: selected !== null && selected !== i ? 0.4 : 1 };
        const body = (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", columnGap: theme.space.sm }}>
              {d.icon !== undefined ? <View aria-hidden>{d.icon}</View> : null}
              <DsText
                numberOfLines={1}
                style={{ flex: 1, color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: selected === i ? "700" : "500" }}
              >
                {d.label}
              </DsText>
              <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "600", fontVariant: ["tabular-nums"] }}>
                {formatValue(d.value)}
              </DsText>
              {showPercent ? (
                <DsText style={{ minWidth: 40, textAlign: "right", color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, fontVariant: ["tabular-nums"] }}>
                  {percentText(pct(d.value))}
                </DsText>
              ) : null}
            </View>
            <View style={{ height: barHeight, borderRadius: theme.radius.pill, backgroundColor: theme.colors.muted, overflow: "hidden" }}>
              <View style={{ width: `${Math.max(fill > 0 ? 2 : 0, fill)}%`, height: "100%", borderRadius: theme.radius.pill, backgroundColor: color }} />
            </View>
          </>
        );
        return interactive ? (
          <Pressable
            key={`${d.label}-${i}`}
            role="button"
            aria-label={describe(d)}
            {...pressedState(selected === i)}
            onPress={() => toggle(i)}
            // Görsel satır 36pt; dokunma kutusu 44pt (negatif dikey margin → yerleşim değişmez)
            style={[rowStyle, { minHeight: touchSize(36), marginVertical: -touchOverhang(36), justifyContent: "center" }]}
          >
            {body}
          </Pressable>
        ) : (
          <View key={`${d.label}-${i}`} style={rowStyle}>
            {body}
          </View>
        );
      })}
    </View>
  );
}
