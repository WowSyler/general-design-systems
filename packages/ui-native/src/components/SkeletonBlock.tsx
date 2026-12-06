/**
 * SkeletonBlock — yükleme iskeleti bloğu. colors.muted zeminli bir dikdörtgen,
 * Animated.loop ile 0.4↔1 opaklık nabzı atarak içerik yüklenirken beklemeyi
 * görselleştirir. Genişlik/yükseklik serbest (DimensionValue), köşe yarıçapı
 * tema önayarı (sm/md/lg/xl/pill) ya da sayısal değer olarak verilir.
 *
 * SkeletonText, birden çok SkeletonBlock satırını ortak bir nabız değeriyle
 * (senkron) üst üste dizerek metin bloğu taklidi üretir; son satır daha kısadır.
 * İskelet dekoratiftir: varsayılan olarak ekran okuyucudan gizlenir, yalnızca
 * accessibilityLabel verildiğinde "meşgul" durumuyla seslendirilir.
 */
import * as React from "react";
import {
  Animated,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import type { NativeTheme } from "@wowsyler/ds-tokens/native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { usePulseOpacity } from "../internal/skeletonPulse";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ariaState } from "../internal/a11y";

/** Köşe yarıçapı: tema önayarı adı ya da sayısal (pt) değer. */
export type SkeletonRadius = keyof NativeTheme["radius"] | number;

export interface SkeletonBlockProps {
  /** Blok genişliği; varsayılan "100%". */
  width?: DimensionValue;
  /** Blok yüksekliği; varsayılan 16pt. */
  height?: DimensionValue;
  /** Köşe yarıçapı — tema anahtarı ya da sayı; varsayılan "md". */
  radius?: SkeletonRadius;
  /** Nabız animasyonunu aç/kapa; varsayılan true. */
  animated?: boolean;
  /** Verilirse blok "meşgul" durumuyla seslendirilir; aksi halde dekoratiftir. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export interface SkeletonTextProps {
  /** Satır sayısı; varsayılan 3. */
  lines?: number;
  /** Her satırın yüksekliği; varsayılan 12pt. */
  lineHeight?: number;
  /** Satırlar arası boşluk; varsayılan theme.space.sm. */
  gap?: number;
  /** Son satırın genişliği (daha kısa görünüm); varsayılan "60%". */
  lastLineWidth?: DimensionValue;
  /** Satır köşe yarıçapı; varsayılan "sm". */
  radius?: SkeletonRadius;
  /** Nabız animasyonunu aç/kapa; varsayılan true. */
  animated?: boolean;
  /** Bloğun tamamı için seslendirme; varsayılan "İçerik yükleniyor". */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

/** Köşe yarıçapını temadan ya da sayıdan çözer. */
function resolveSkeletonRadius(theme: NativeTheme, radius: SkeletonRadius): number {
  return typeof radius === "number" ? radius : theme.radius[radius];
}

export function SkeletonBlock({
  width = "100%",
  height = 16,
  radius = "md",
  animated = true,
  accessibilityLabel,
  style,
  testID,
}: SkeletonBlockProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const opacity = usePulseOpacity(animated);
  const decorative = accessibilityLabel === undefined;

  return (
    <Animated.View testID={testID}
      accessible={!decorative}
      role={decorative ? undefined : "progressbar"}
      aria-hidden={decorative}
      importantForAccessibility={decorative ? "no-hide-descendants" : "yes"}
      aria-label={accessibilityLabel}
      {...ariaState(decorative ? undefined : { busy: true })}
      style={[
        {
          width,
          height,
          borderRadius: resolveSkeletonRadius(theme, radius),
          backgroundColor: theme.colors.muted,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function SkeletonText({
  lines = 3,
  lineHeight = 12,
  gap,
  lastLineWidth = "60%",
  radius = "sm",
  animated = true,
  accessibilityLabel: accessibilityLabelProp,
  style,
  testID,
}: SkeletonTextProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const accessibilityLabel = accessibilityLabelProp ?? m.skeleton.loading;
  const opacity = usePulseOpacity(animated);
  const rowGap = gap ?? theme.space.sm;
  const count = Math.max(1, Math.floor(lines));
  const rowRadius = resolveSkeletonRadius(theme, radius);

  return (
    <View testID={testID}
      accessible
      role="progressbar"
      aria-label={accessibilityLabel}
      {...ariaState({ busy: true })}
      style={[{ rowGap }, style]}
    >
      {Array.from({ length: count }, (_, index) => {
        const isLast = index === count - 1 && count > 1;
        return (
          <Animated.View
            key={index}
            aria-hidden
            importantForAccessibility="no-hide-descendants"
            style={{
              width: isLast ? lastLineWidth : "100%",
              height: lineHeight,
              borderRadius: rowRadius,
              backgroundColor: theme.colors.muted,
              opacity,
            }}
          />
        );
      })}
    </View>
  );
}
