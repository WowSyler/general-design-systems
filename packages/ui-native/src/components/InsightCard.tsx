/**
 * InsightCard — AI sonuç kartı (InspectRelease kararı, Dolap stilist önerisi,
 * NovaDermIQ cilt analizi). Özet, karar çipi (`verdict`), güven çubuğu
 * (`confidence` 0–1, ton seviyeye göre), risk skoru (`riskScore` 0–100, eşik
 * `riskThresholds`), gerekçe maddeleri, aksiyonlar (`actions` ya da
 * `onAccept`/`onReject`), "AI ile oluşturuldu" açıklaması (`disclosure={false}`
 * gizler), `loading` iskeleti ve `streaming` (imleç + meşgul, aksiyonlar pasif).
 */
import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import {
  RISK_THRESHOLDS,
  confidenceLevel,
  confidenceTone,
  usageLevel,
  type ConfidenceThresholds,
  type DsTone,
  type UsageThresholds,
} from "../internal/levels";
import { ToneChip } from "../internal/ToneChip";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { AiBadge } from "./AiBadge";
import { Button } from "./Button";
import { ProgressBar } from "./ProgressBar";
import { SkeletonText } from "./SkeletonBlock";

export type InsightTone = DsTone;

export interface InsightVerdict {
  label: string;
  tone?: InsightTone;
}

export interface InsightCardProps {
  title?: string;
  summary?: string;
  verdict?: InsightVerdict;
  confidence?: number;
  confidenceThresholds?: ConfidenceThresholds;
  riskScore?: number;
  riskThresholds?: UsageThresholds;
  reasons?: ReadonlyArray<string>;
  actions?: React.ReactNode;
  onAccept?: () => void;
  onReject?: () => void;
  acceptLabel?: string;
  rejectLabel?: string;
  /** AI açıklaması; `false` gizler. */
  disclosure?: string | false;
  loading?: boolean;
  streaming?: boolean;
  hideAiBadge?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const PROGRESS_TONE = { success: "success", warning: "warning", destructive: "destructive" } as const;

function InsightCardImpl({
  title,
  summary,
  verdict,
  confidence,
  confidenceThresholds,
  riskScore,
  riskThresholds = RISK_THRESHOLDS,
  reasons,
  actions,
  onAccept,
  onReject,
  acceptLabel,
  rejectLabel,
  disclosure,
  loading = false,
  streaming = false,
  hideAiBadge = false,
  style,
  testID,
}: InsightCardProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const busy = loading || streaming;
  const fg = theme.colors.foreground;
  const muted = theme.colors.mutedForeground;

  const confPercent = confidence !== undefined ? Math.round(Math.min(1, Math.max(0, confidence)) * 100) : 0;
  const confTone = confidence !== undefined ? confidenceTone(confidenceLevel(confidence, confidenceThresholds)) : "success";
  const riskLevel = riskScore !== undefined ? usageLevel(Math.max(0, riskScore) / 100, riskThresholds) : undefined;
  const riskTone: DsTone = riskLevel === "over" ? "destructive" : riskLevel === "warning" ? "warning" : "success";
  const riskText =
    riskLevel === "over" ? m.insightCard.riskLevels.high : riskLevel === "warning" ? m.insightCard.riskLevels.medium : m.insightCard.riskLevels.low;

  const actionContent =
    actions ??
    (onAccept || onReject ? (
      <View style={{ flexDirection: "row", columnGap: theme.space.sm }}>
        {onAccept ? <Button size="sm" title={acceptLabel ?? m.insightCard.accept} onPress={onAccept} disabled={busy} /> : null}
        {onReject ? (
          <Button size="sm" variant="outline" title={rejectLabel ?? m.insightCard.reject} onPress={onReject} disabled={busy} />
        ) : null}
      </View>
    ) : null);

  return (
    <View
      testID={testID}
      aria-label={title ?? m.insightCard.region}
      aria-busy={busy}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.xl,
          padding: theme.space.lg,
          rowGap: theme.space.md,
        },
        style,
      ]}
    >
      <View style={[styles.row, { columnGap: theme.space.sm }]}>
        <View style={[styles.row, { flex: 1, columnGap: theme.space.sm }]}>
          {!hideAiBadge ? <AiBadge /> : null}
          {title !== undefined ? (
            <DsText numberOfLines={1} role="heading" style={{ flexShrink: 1, color: fg, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "600" }}>
              {title}
            </DsText>
          ) : null}
        </View>
        {verdict && !loading ? <ToneChip tone={verdict.tone ?? "neutral"} label={verdict.label} /> : null}
      </View>

      {loading ? (
        <SkeletonText lines={3} accessibilityLabel={m.insightCard.loading} />
      ) : (
        <>
          {summary !== undefined || streaming ? (
            <DsText style={{ color: fg, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20 }}>
              {summary}
              {streaming ? <DsText aria-hidden style={{ color: theme.colors.primary }}> ▍</DsText> : null}
            </DsText>
          ) : null}
          {streaming ? <DsText style={styles.srOnly}>{m.insightCard.streaming}</DsText> : null}

          {confidence !== undefined ? (
            <ProgressBar
              value={confPercent}
              tone={PROGRESS_TONE[confTone as keyof typeof PROGRESS_TONE]}
              size="sm"
              label={m.insightCard.confidence}
              showValue
              accessibilityLabel={m.confidenceHint.value(confPercent)}
            />
          ) : null}

          {riskScore !== undefined ? (
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <DsText style={{ color: muted, fontSize: theme.fontSize["sm"] ?? 14 }}>{m.insightCard.risk}</DsText>
              <ToneChip tone={riskTone} label={`${Math.round(riskScore)}/100 · ${riskText}`} />
            </View>
          ) : null}

          {reasons && reasons.length > 0 ? (
            <View style={{ rowGap: theme.space.xs }}>
              <DsText style={{ color: muted, fontSize: theme.fontSize["xs"] ?? 12, fontWeight: "600", letterSpacing: 0.5 }}>
                {m.insightCard.reasons}
              </DsText>
              {reasons.map((reason, i) => (
                <View key={i} style={[styles.row, { alignItems: "flex-start", columnGap: theme.space.sm }]}>
                  <View aria-hidden style={[styles.bullet, { backgroundColor: theme.colors.primary }]} />
                  <DsText style={{ flex: 1, color: fg, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20 }}>{reason}</DsText>
                </View>
              ))}
            </View>
          ) : null}
        </>
      )}

      {actionContent || disclosure !== false ? (
        <View
          style={{
            rowGap: theme.space.sm,
            paddingTop: theme.space.md,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: theme.colors.border,
          }}
        >
          {disclosure !== false ? (
            <DsText style={{ color: muted, fontSize: theme.fontSize["xs"] ?? 12, lineHeight: 16 }}>
              ✦ {disclosure ?? m.insightCard.disclosure}
            </DsText>
          ) : null}
          {actionContent}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: "row", alignItems: "center" },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
});

/** Saf sunum bileşeni: aynı prop'larla yeniden render edilmez (Faz 5f performans). */
export const InsightCard = React.memo(InsightCardImpl);
