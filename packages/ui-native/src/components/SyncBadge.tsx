/**
 * SyncBadge — eşitleme durumu rozeti (RN): `synced` · `syncing` · `pending`
 * (`pendingCount`) · `error` (+ `onRetry` → "Tekrar dene"). Durum alan
 * değeridir (tone değil); glif + metin + renk birlikte. Durum değişimi kibar
 * canlı bölge ile duyurulur.
 */
import * as React from "react";
import { ActivityIndicator, View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import { tonePalette, type DsTone } from "../internal/levels";
import { ToneChip } from "../internal/ToneChip";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { TextButton } from "./TextButton";

export type SyncStatus = "synced" | "syncing" | "pending" | "error";

export interface SyncBadgeProps {
  status: SyncStatus;
  pendingCount?: number;
  onRetry?: () => void;
  retryLabel?: string;
  label?: string;
  size?: "sm" | "md";
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const STATUS_TONE: Record<SyncStatus, DsTone> = { synced: "success", syncing: "info", pending: "warning", error: "destructive" };
const GLYPH: Record<Exclude<SyncStatus, "syncing">, string> = { synced: "✓", pending: "•", error: "!" };

export function SyncBadge({ status, pendingCount, onRetry, retryLabel, label, size = "sm", style, testID }: SyncBadgeProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const p = tonePalette(theme, STATUS_TONE[status]);
  const text =
    label ??
    (status === "pending" && pendingCount !== undefined
      ? m.syncBadge.pending(pendingCount)
      : status === "pending"
        ? m.queueStatus.status.pending
        : m.syncBadge[status]);
  const leading =
    status === "syncing" ? (
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        <ActivityIndicator size="small" color={p.subtleForeground} style={{ transform: [{ scale: 0.6 }], width: 12, height: 12 }} />
      </View>
    ) : (
      <DsText aria-hidden allowFontScaling={false} style={{ color: p.subtleForeground, fontSize: 11, fontWeight: "800" }}>
        {GLYPH[status]}
      </DsText>
    );
  return (
    <View testID={testID} accessibilityLiveRegion="polite" aria-live="polite" style={[{ flexDirection: "row", alignItems: "center", columnGap: theme.space.sm }, style]}>
      <ToneChip tone={STATUS_TONE[status]} label={text} leading={leading} size={size} />
      {status === "error" && onRetry ? (
        <TextButton size="sm" tone="destructive" title={retryLabel ?? m.syncBadge.retry} onPress={onRetry} />
      ) : null}
    </View>
  );
}
