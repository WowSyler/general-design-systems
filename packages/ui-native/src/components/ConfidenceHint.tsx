/**
 * ConfidenceHint — alan düzeyinde düşük güven vurgusu (Fisly fiş alanları vb.).
 * Alanı sarar; seviye `level` ya da `confidence` (0–1) + `thresholds`'tan
 * (varsayılan high ≥ 0.85, medium ≥ 0.6, aksi low). `medium`/`low` tonlu
 * çerçeve + açıklama + "Doğrula" (`onVerify`). `high` vurgusuz (`showWhenHigh`
 * ile başarı ipucu). `verified` → vurgu kalkar, "Doğrulandı".
 * Çerçeve her zaman 2pt yer tutar (seviye değişince yerleşim kaymaz).
 */
import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import {
  confidenceLevel,
  confidenceTone,
  tonePalette,
  type ConfidenceLevel,
  type ConfidenceThresholds,
} from "../internal/levels";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { TextButton } from "./TextButton";

export {
  confidenceLevel,
  CONFIDENCE_THRESHOLDS,
  type ConfidenceLevel,
  type ConfidenceThresholds,
} from "../internal/levels";

export interface ConfidenceHintProps {
  confidence?: number;
  level?: ConfidenceLevel;
  thresholds?: ConfidenceThresholds;
  description?: string;
  /** Yüzdeyi açıklamada göster (yalnız `confidence` verildiğinde). Varsayılan true. */
  showValue?: boolean;
  showWhenHigh?: boolean;
  verified?: boolean;
  onVerify?: () => void;
  verifyLabel?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const GLYPH: Record<ConfidenceLevel, string> = { high: "✓", medium: "i", low: "!" };

export function ConfidenceHint({
  confidence,
  level: levelProp,
  thresholds,
  description,
  showValue = true,
  showWhenHigh = false,
  verified = false,
  onVerify,
  verifyLabel,
  children,
  style,
  testID,
}: ConfidenceHintProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const level: ConfidenceLevel =
    levelProp ?? (confidence !== undefined ? confidenceLevel(confidence, thresholds) : "high");
  const tone = verified ? "success" : confidenceTone(level);
  const p = tonePalette(theme, tone);
  const highlighted = !verified && level !== "high";
  const showHint = verified || highlighted || showWhenHigh;
  const percent = confidence !== undefined ? Math.round(confidence * 100) : undefined;
  const text = verified ? m.confidenceHint.verified : (description ?? m.confidenceHint[level]);
  const valueText = !verified && showValue && percent !== undefined ? ` (${m.confidenceHint.value(percent)})` : "";

  return (
    <View testID={testID} style={[{ rowGap: theme.space.xs }, style]}>
      <View
        testID={testID ? `${testID}-field` : undefined}
        style={{
          borderWidth: 2,
          borderRadius: theme.radius.md + 2,
          borderColor: highlighted ? p.solid : "transparent",
        }}
      >
        {children}
      </View>
      {showHint ? (
        <View
          accessibilityLiveRegion="polite"
          style={{
            flexDirection: "row",
            alignItems: "center",
            columnGap: theme.space.sm,
            paddingHorizontal: theme.space.sm,
            paddingVertical: theme.space.xs,
            borderRadius: theme.radius.md,
            borderWidth: 1,
            borderColor: p.border,
            backgroundColor: p.subtle,
          }}
        >
          <DsText aria-hidden importantForAccessibility="no" style={{ color: p.subtleForeground, fontSize: 12, fontWeight: "800" }}>
            {verified ? "✓" : GLYPH[level]}
          </DsText>
          <DsText style={{ flex: 1, color: p.subtleForeground, fontSize: theme.fontSize["xs"] ?? 12, lineHeight: 16 }}>
            {text}
            {valueText}
          </DsText>
          {!verified && onVerify ? (
            <TextButton size="sm" tone="foreground" title={verifyLabel ?? m.confidenceHint.verify} onPress={onVerify} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
