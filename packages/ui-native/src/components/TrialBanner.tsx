/**
 * TrialBanner — deneme süresi uyarısı (Banner üzerine). Ton kalan güne göre
 * yükselir (`trialTone`): > 3 gün info, <= 3 warning, <= 1 ya da bitti
 * destructive (`thresholds` ile değişir, `tone` ile ezilir). Metin sözlükten
 * ("… gün kaldı" / "bugün bitiyor" / "sona erdi"); CTA `onCtaPress` (+ `ctaLabel`).
 */
import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { trialTone, type TrialThresholds } from "../internal/levels";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { Banner } from "./Banner";
import { TextButton } from "./TextButton";

export { trialTone, TRIAL_THRESHOLDS, type TrialThresholds } from "../internal/levels";

export interface TrialBannerProps {
  daysLeft: number;
  thresholds?: TrialThresholds;
  tone?: "info" | "warning" | "destructive";
  /** Başlık (ör. plan adı); verilmezse yalnız gün metni. */
  title?: string;
  /** Gün metnini ezer. */
  message?: string;
  action?: React.ReactNode;
  ctaLabel?: string;
  onCtaPress?: () => void;
  onDismiss?: () => void;
  variant?: "card" | "strip";
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function TrialBanner({
  daysLeft,
  thresholds,
  tone: toneProp,
  title,
  message,
  action,
  ctaLabel,
  onCtaPress,
  onDismiss,
  variant = "card",
  style,
  testID,
}: TrialBannerProps): React.JSX.Element {
  const m = useDsMessages();
  const tone = toneProp ?? trialTone(daysLeft, thresholds);
  const days = Math.max(0, Math.ceil(daysLeft));
  const text =
    message ??
    (daysLeft <= 0 ? m.trialBanner.ended : daysLeft < 1 ? m.trialBanner.endsToday : m.trialBanner.daysLeft(days));
  const cta =
    action ??
    (onCtaPress ? (
      <TextButton
        title={ctaLabel ?? m.trialBanner.upgrade}
        tone={tone === "destructive" ? "destructive" : "primary"}
        onPress={onCtaPress}
      />
    ) : undefined);
  return <Banner tone={tone} title={title} message={text} action={cta} onDismiss={onDismiss} variant={variant} style={style} testID={testID} />;
}
