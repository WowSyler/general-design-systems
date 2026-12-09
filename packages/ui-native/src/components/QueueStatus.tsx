/**
 * QueueStatus — çevrimdışı eşitleme kuyruğu (RN): özet sayılar (bekliyor /
 * eşitleniyor / hatalı; kibar canlı bölge) + öğe listesi. Hatalı öğede
 * "Tekrar dene" (`onRetry(id)`), eşitlenmeyen öğelerde "Kaldır" (`onDiscard(id)`),
 * hata varsa "Tümünü tekrar dene" (`onRetryAll`). Boşsa başarı metni.
 */
import * as React from "react";
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import { ToneChip } from "../internal/ToneChip";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { Button } from "./Button";
import { TextButton } from "./TextButton";

export type QueueItemStatus = "pending" | "syncing" | "error";

export interface QueueItem {
  id: string;
  label: string;
  description?: string;
  status: QueueItemStatus;
  error?: string;
}

export interface QueueStatusProps {
  items: ReadonlyArray<QueueItem>;
  /** Başlık; `null` gizler. */
  title?: string | null;
  onRetry?: (id: string) => void;
  onDiscard?: (id: string) => void;
  onRetryAll?: () => void;
  emptyLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function queueCounts(items: ReadonlyArray<QueueItem>): Record<QueueItemStatus, number> {
  const counts: Record<QueueItemStatus, number> = { pending: 0, syncing: 0, error: 0 };
  for (const item of items) counts[item.status] += 1;
  return counts;
}

export function QueueStatus({ items, title, onRetry, onDiscard, onRetryAll, emptyLabel, style, testID }: QueueStatusProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const counts = queueCounts(items);
  const heading = title === undefined ? m.queueStatus.title : title;

  return (
    <View
      testID={testID}
      style={[
        {
          rowGap: theme.space.md,
          padding: theme.space.md,
          borderRadius: theme.radius.xl,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.card,
        },
        style,
      ]}
    >
      <View style={{ rowGap: theme.space.sm }}>
        {heading !== null ? (
          <DsText role="heading" style={{ color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "600" }}>
            {heading}
          </DsText>
        ) : null}
        <View accessibilityLiveRegion="polite" aria-live="polite" style={{ flexDirection: "row", flexWrap: "wrap", columnGap: theme.space.xs, rowGap: theme.space.xs }}>
          {counts.pending > 0 ? <ToneChip tone="warning" label={m.queueStatus.pending(counts.pending)} /> : null}
          {counts.syncing > 0 ? <ToneChip tone="info" label={m.queueStatus.syncing(counts.syncing)} /> : null}
          {counts.error > 0 ? <ToneChip tone="destructive" label={m.queueStatus.failed(counts.error)} /> : null}
          {items.length === 0 ? (
            <DsText style={{ color: theme.colors.successSubtleForeground, fontSize: theme.fontSize["xs"] ?? 12 }}>
              ✓ {emptyLabel ?? m.queueStatus.empty}
            </DsText>
          ) : null}
        </View>
      </View>

      {items.length > 0 ? (
        <View role="list" style={{ borderRadius: theme.radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border }}>
          {items.map((item, index) => (
            <View
              key={item.id}
              role="listitem"
              style={{
                flexDirection: "row",
                alignItems: "center",
                columnGap: theme.space.sm,
                paddingHorizontal: theme.space.md,
                paddingVertical: theme.space.sm,
                borderTopWidth: index === 0 ? 0 : StyleSheet.hairlineWidth,
                borderTopColor: theme.colors.border,
              }}
            >
              {item.status === "syncing" ? (
                <View aria-hidden importantForAccessibility="no-hide-descendants">
                  <ActivityIndicator size="small" color={theme.colors.info} />
                </View>
              ) : (
                <DsText
                  aria-hidden
                  style={{ width: 16, textAlign: "center", fontWeight: "800", color: item.status === "error" ? theme.colors.destructiveText : theme.colors.mutedForeground }}
                >
                  {item.status === "error" ? "!" : "•"}
                </DsText>
              )}
              <View accessible aria-label={`${item.label}, ${m.queueStatus.status[item.status]}${item.error ? `, ${item.error}` : ""}`} style={{ flex: 1, rowGap: 2 }}>
                <DsText numberOfLines={1} style={{ color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "500" }}>
                  {item.label}
                </DsText>
                {item.description ? (
                  <DsText numberOfLines={1} style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12 }}>{item.description}</DsText>
                ) : null}
                {item.status === "error" && item.error ? (
                  <DsText style={{ color: theme.colors.destructiveText, fontSize: theme.fontSize["xs"] ?? 12 }}>{item.error}</DsText>
                ) : null}
              </View>
              {item.status === "error" && onRetry ? (
                <TextButton size="sm" title={m.queueStatus.retry} accessibilityLabel={`${m.queueStatus.retry}: ${item.label}`} onPress={() => onRetry(item.id)} />
              ) : null}
              {onDiscard && item.status !== "syncing" ? (
                <TextButton size="sm" tone="muted" title={m.queueStatus.discard} accessibilityLabel={`${m.queueStatus.discard}: ${item.label}`} onPress={() => onDiscard(item.id)} />
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {counts.error > 0 && onRetryAll ? (
        <Button size="sm" variant="outline" title={m.queueStatus.retryAll} onPress={onRetryAll} style={{ alignSelf: "flex-end" }} />
      ) : null}
    </View>
  );
}
