/**
 * QuotaBadge — kompakt kullanım çipi ("3/5"). Ton web Meter eşik mantığıyla
 * yükselir (`quotaLevel`: oran > 0.8 warning, >= 1 destructive). Ekran okuyucu
 * tam cümleyi okur ("5 hakkın 3 tanesi kullanıldı", doluysa "Kota doldu").
 */
import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { quotaLevel, USAGE_THRESHOLDS, type DsTone, type UsageThresholds } from "../internal/levels";
import { ToneChip } from "../internal/ToneChip";
import { useDsMessages } from "../i18n/DsLocaleProvider";

export { quotaLevel, USAGE_THRESHOLDS, type UsageLevel, type UsageThresholds } from "../internal/levels";

export interface QuotaBadgeProps {
  used: number;
  limit: number;
  thresholds?: UsageThresholds;
  /** Eşik geçilmediğinde ton; varsayılan "neutral". */
  tone?: DsTone;
  /** Kısa ad (ör. "AI"). */
  label?: string;
  size?: "sm" | "md";
  format?: (value: number) => string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function QuotaBadge({
  used,
  limit,
  thresholds = USAGE_THRESHOLDS,
  tone = "neutral",
  label,
  size = "sm",
  format = (v) => String(Math.round(v)),
  style,
  testID,
}: QuotaBadgeProps): React.JSX.Element {
  const m = useDsMessages();
  const level = quotaLevel(used, limit, thresholds);
  const activeTone: DsTone = level === "over" ? "destructive" : level === "warning" ? "warning" : tone;
  const a11y = `${label ? `${label}: ` : ""}${m.quotaBadge.usage(format(used), format(limit))}${level === "over" ? `, ${m.quotaBadge.exhausted}` : ""}`;
  return (
    <ToneChip
      testID={testID}
      tone={activeTone}
      size={size}
      label={`${label ? `${label} ` : ""}${format(used)}/${format(limit)}`}
      accessibilityLabel={a11y}
      style={style}
    />
  );
}
