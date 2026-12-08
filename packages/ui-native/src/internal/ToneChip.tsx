/** Faz 5c dahili tonlu çip (yumuşak zemin + kenarlık + metin). */
import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { useNativeTheme } from "../theme/ThemeProvider";
import { DsText } from "./DsText";
import { tonePalette, type DsTone } from "./levels";

export interface ToneChipProps {
  tone: DsTone;
  label: string;
  /** Metin öncesi düğüm (glif, spinner). */
  leading?: React.ReactNode;
  size?: "sm" | "md";
  /** Erişilebilir ad (görünen metinden farklıysa). */
  accessibilityLabel?: string;
  /**
   * Çip kendi erişilebilir öğesi mi; varsayılan true. Basılabilir bir kabın
   * içindeyken (QuotaBadge `onPress`) false verilir: ad kapta olur, çift durak oluşmaz.
   */
  accessible?: boolean;
  /** İkinci satır (0.6, QuotaBadge `detail`): etiketin altında, aynı tonda normal ağırlıkta. */
  detail?: string;
  /** Satır sınırı (0.6); varsayılan 1. 0 sınırsız. 1 dışında ya da `detail` varken çip sabit yükseklik yerine `minHeight` kullanır. */
  numberOfLines?: number;
  /** Kibar canlı bölge (0.6): metin değişince ekran okuyucu duyurur. */
  live?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ToneChip({
  tone,
  label,
  leading,
  size = "sm",
  accessibilityLabel,
  accessible = true,
  detail,
  numberOfLines = 1,
  live = false,
  style,
  testID,
}: ToneChipProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const p = tonePalette(theme, tone);
  const height = size === "sm" ? 24 : 28;
  const fontSize = size === "sm" ? (theme.fontSize["xs"] ?? 12) : (theme.fontSize["sm"] ?? 14);
  const lineHeight = size === "sm" ? 16 : 18;
  // Çok satır (0.6): sabit yükseklik ve hap köşe yerine minHeight + dikey boşluk; metin sarar.
  const multiline = detail !== undefined || numberOfLines !== 1;
  const text = (
    <DsText
      numberOfLines={numberOfLines === 0 ? undefined : numberOfLines}
      style={{ color: p.subtleForeground, fontSize, fontWeight: "600", lineHeight, flexShrink: multiline ? 1 : undefined }}
    >
      {label}
    </DsText>
  );
  return (
    <View
      testID={testID}
      accessible={accessible}
      aria-label={accessible ? (accessibilityLabel ?? label) : undefined}
      {...(live ? { "aria-live": "polite" as const, accessibilityLiveRegion: "polite" as const } : null)}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          alignSelf: "flex-start",
          columnGap: theme.space.xs,
          paddingHorizontal: size === "sm" ? theme.space.sm : theme.space.sm + 2,
          borderRadius: theme.radius.pill,
          borderWidth: 1,
          borderColor: p.border,
          backgroundColor: p.subtle,
        },
        multiline
          ? { minHeight: height, paddingVertical: 2, borderRadius: theme.radius.md, maxWidth: "100%" }
          : { height },
        style,
      ]}
    >
      {leading}
      {detail !== undefined ? (
        <View style={{ flexShrink: 1 }}>
          {text}
          <DsText
            numberOfLines={numberOfLines === 0 ? undefined : numberOfLines}
            style={{ color: p.subtleForeground, fontSize: theme.fontSize["xs"] ?? 12, lineHeight: 16 }}
          >
            {detail}
          </DsText>
        </View>
      ) : (
        text
      )}
    </View>
  );
}
