/**
 * BarChart — dikey çubuk grafik (Fisly aylık harcama, Randevu doluluk).
 * View tabanlıdır (SVG gerekmez); 3 yatay kılavuz çizgisi, çubuk üstünde
 * opsiyonel değer, altta etiketler. `highlightIndex` çubuğu primary, diğerleri
 * soluk primary (ya da tek renk). Dar ekranda çubuklar esner; çok veri varsa
 * `minBarWidth` ile yatay kaydırma. Sıra yazı yönünü izler.
 *
 * Etkileşim (opt-in: `onSelect` / `selectedIndex` / `interactive`): çubuğa
 * dokunmak ya da yatay sürüklemek seçer, seçili çubuğun üstünde `ChartTooltip`
 * çıkar. Etkileşimli grafikte kap `group`, her çubuk etiketli bir düğmedir
 * (ekran okuyucu tek tek gezer); etkileşimsizken eskisi gibi tek `img` özeti.
 */
import * as React from "react";
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { pressedState } from "../internal/a11y";
import { withAlpha } from "../internal/color";
import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ChartTooltip } from "./ChartTooltip";
import { bandIndex, useChartSelection, useDragSelect, type ChartSelectionProps } from "./interaction";

export interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

export interface BarChartProps extends ChartSelectionProps<BarDatum> {
  data: BarDatum[];
  height?: number;
  /** Vurgulanacak çubuk (ör. içinde bulunulan ay). */
  highlightIndex?: number;
  showValues?: boolean;
  formatValue?: (value: number) => string;
  /** Çubuk başına asgari genişlik; toplam sığmazsa yatay kaydırılır. */
  minBarWidth?: number;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

const LABEL_AREA = 24;
const VALUE_AREA = 18;

export function BarChart({
  data,
  height = 180,
  highlightIndex,
  showValues = false,
  formatValue = (v) => String(v),
  minBarWidth = 28,
  accessibilityLabel,
  style,
  showTooltip = true,
  accessibilityHint,
  testID,
  ...selection
}: BarChartProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const label = accessibilityLabel ?? m.chart.bar;
  const [width, setWidth] = React.useState(0);
  const { active: interactive, index: selected, select, toggle } = useChartSelection(data, selection);
  const max = Math.max(1, ...data.map((d) => d.value));
  const gap = theme.space.sm;
  const needed = data.length * (minBarWidth + gap);
  const scroll = width > 0 && needed > width;
  const plotH = height - LABEL_AREA - (showValues ? VALUE_AREA : 0);
  const contentW = scroll ? needed : width;
  const drag = useDragSelect(interactive && !scroll, (x) => bandIndex(x, contentW, data.length), select);
  // Seçim varken vurgu seçimi izler.
  const focus = selected ?? highlightIndex;

  const columnWidth = data.length > 0 ? (contentW - gap * (data.length - 1)) / data.length : 0;
  const barHeight = (d: BarDatum) => Math.max(2, (d.value / max) * plotH);

  // Etkileşimli grafikte her sütun, komşu boşluğun yarısını iki yanında dolgu olarak
  // içeren bir BANT olarak dokunulur (aradaki ölü boşluk kalkar; dokunma hedefi
  // büyür). Satır -gap/2 taşırılır: görsel çubuk konumu ve genişliği birebir aynı kalır.
  const banded = interactive && !scroll;
  const bars = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        height,
        columnGap: banded ? 0 : gap,
        width: scroll ? needed : banded ? undefined : "100%",
        marginHorizontal: banded ? -gap / 2 : 0,
      }}
    >
      {data.map((d, i) => {
        const h = barHeight(d);
        const active = focus === undefined || focus === i;
        const color = d.color ?? theme.colors.primary;
        const body = (
          <>
            {showValues ? (
              <DsText numberOfLines={1} style={{ color: active ? theme.colors.foreground : theme.colors.mutedForeground, fontSize: 10, fontWeight: "600", fontVariant: ["tabular-nums"], marginBottom: 4 }}>
                {formatValue(d.value)}
              </DsText>
            ) : null}
            <View
              style={{
                width: "70%",
                maxWidth: 40,
                height: h,
                borderTopStartRadius: theme.radius.sm,
                borderTopEndRadius: theme.radius.sm,
                backgroundColor: active ? color : withAlpha(color, 0.3),
              }}
            />
            <DsText numberOfLines={1} style={{ color: focus === i ? theme.colors.foreground : theme.colors.mutedForeground, fontSize: 11, marginTop: 6, fontWeight: focus === i ? "700" : "400", height: 18 }}>
              {d.label}
            </DsText>
          </>
        );
        const columnStyle: ViewStyle = {
          flex: 1,
          alignItems: "center",
          justifyContent: "flex-end",
          height,
          paddingHorizontal: banded ? gap / 2 : 0,
        };
        return interactive ? (
          <Pressable
            key={`${d.label}-${i}`}
            role="button"
            aria-label={`${d.label}: ${formatValue(d.value)}`}
            {...pressedState(selected === i)}
            onPress={() => toggle(i)}
            style={columnStyle}
          >
            {body}
          </Pressable>
        ) : (
          <View key={`${d.label}-${i}`} style={columnStyle}>
            {body}
          </View>
        );
      })}
      {interactive && showTooltip && selected !== null && data[selected] !== undefined ? (
        <ChartTooltip
          label={data[selected].label}
          value={formatValue(data[selected].value)}
          color={data[selected].color ?? theme.colors.primary}
          x={selected * (columnWidth + gap) + columnWidth / 2}
          y={height - LABEL_AREA - barHeight(data[selected]) - (showValues ? VALUE_AREA : 0)}
          containerWidth={contentW}
        />
      ) : null}
    </View>
  );

  const summary = `${label}: ${data.map((d) => `${d.label} ${formatValue(d.value)}`).join(", ")}`;
  const a11y = interactive
    ? { role: "group" as const, "aria-label": summary, accessibilityHint: accessibilityHint ?? m.chart.selectHint }
    : { accessible: true, role: "img" as const, "aria-label": summary };

  return (
    <View testID={testID}
      {...a11y}
      ref={drag.ref}
      {...drag.handlers}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ height }, style]}
    >
      <View style={{ pointerEvents: "none", position: "absolute", top: showValues ? VALUE_AREA : 0, start: 0, end: 0, height: plotH, justifyContent: "space-between" }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ height: 1, backgroundColor: theme.colors.border, opacity: 0.6 }} />
        ))}
      </View>
      {scroll ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {bars}
        </ScrollView>
      ) : (
        bars
      )}
    </View>
  );
}
