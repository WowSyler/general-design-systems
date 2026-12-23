/**
 * PhotoStrip — yatay küçük resim şeridi (Faz 5b, RN; FlatList horizontal).
 *
 * - `value` + `defaultValue` + `onValueChange` (ilk öğe birincil / kapak).
 * - Kaldır, öne / arkaya taşı düğmeleri (sürükleme gerektirmez) + aynı işler
 *   ekran okuyucu eylemleri olarak (accessibilityActions).
 * - `onAdd` ile ekle kutusu; `max` dolunca gizlenir. Kamera / galeri uygulamadadır.
 * - Değişiklikler canlı bölge + iOS duyurusu ile bildirilir.
 */
import * as React from "react";
import {
  AccessibilityInfo,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { withAlpha } from "../internal/color";
import { DsText } from "../internal/DsText";
import { Chevron, CloseGlyph } from "../internal/Glyphs";
import { MediaIcon } from "../internal/MediaIcon";
import { useNativeTheme } from "../theme/ThemeProvider";
import { IconButton } from "./IconButton";
import { Image } from "./Image";

export interface PhotoStripItem {
  id: string;
  source?: ImageSourcePropType | null;
  alt: string;
}

export interface PhotoStripProps {
  value?: PhotoStripItem[];
  defaultValue?: PhotoStripItem[];
  onValueChange?: (items: PhotoStripItem[]) => void;
  max?: number;
  onAdd?: () => void;
  onRemove?: (item: PhotoStripItem, index: number) => void;
  onItemPress?: (item: PhotoStripItem, index: number) => void;
  /** Varsayılan true. */
  showPrimaryBadge?: boolean;
  primaryLabel?: string;
  addLabel?: string;
  reorderable?: boolean;
  removable?: boolean;
  /** Küçük resim kenarı (pt). Varsayılan 88. */
  itemSize?: number;
  disabled?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  if (item === undefined) return list;
  next.splice(to, 0, item);
  return next;
}

export function PhotoStrip({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  max,
  onAdd,
  onRemove,
  onItemPress,
  showPrimaryBadge = true,
  primaryLabel,
  addLabel,
  reorderable = true,
  removable = true,
  itemSize = 88,
  disabled = false,
  label,
  style,
  testID,
}: PhotoStripProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const t = m.photoStrip;
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = valueProp !== undefined;
  const items = controlled ? valueProp : inner;
  const [announcement, setAnnouncement] = React.useState("");

  const full = max !== undefined && items.length >= max;

  const commit = (next: PhotoStripItem[], message: string) => {
    if (!controlled) setInner(next);
    onValueChange?.(next);
    setAnnouncement(message);
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility?.(message);
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    commit(move(items, index, to), t.moved(index + 1, to + 1));
  };

  const removeItem = (index: number) => {
    const item = items[index];
    if (!item) return;
    commit(
      items.filter((_, i) => i !== index),
      t.removed(index + 1),
    );
    onRemove?.(item, index);
  };

  const smallButton = { backgroundColor: withAlpha(theme.colors.background, 0.92), borderColor: theme.colors.border };

  const renderItem = ({ item, index }: { item: PhotoStripItem; index: number }) => {
    const n = index + 1;
    const actions = [
      ...(onItemPress ? [{ name: "activate", label: t.open(n) }] : []),
      ...(reorderable && index > 0 ? [{ name: "moveBackward", label: t.moveBackward(n) }] : []),
      ...(reorderable && index < items.length - 1 ? [{ name: "moveForward", label: t.moveForward(n) }] : []),
      ...(removable ? [{ name: "remove", label: t.remove(n) }] : []),
    ];
    const onAction = (e: AccessibilityActionEvent) => {
      if (disabled) return;
      switch (e.nativeEvent.actionName) {
        case "activate":
          return onItemPress?.(item, index);
        case "moveBackward":
          return moveItem(index, -1);
        case "moveForward":
          return moveItem(index, 1);
        case "remove":
          return removeItem(index);
      }
    };
    return (
      <View style={{ width: itemSize, gap: 4 }} testID={testID ? `${testID}-item-${item.id}` : undefined}>
        <Pressable
          accessible
          role={onItemPress ? "button" : "img"}
          aria-label={item.alt}
          accessibilityActions={actions}
          onAccessibilityAction={onAction}
          disabled={disabled || !onItemPress}
          onPress={() => onItemPress?.(item, index)}
          style={{ width: itemSize, height: itemSize }}
        >
          <Image source={item.source} alt="" aspectRatio={1} radius="lg" style={StyleSheet.absoluteFill} />
          {showPrimaryBadge && index === 0 ? (
            <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
              <DsText style={{ color: theme.colors.primaryForeground, fontSize: 11, fontWeight: "700" }}>
                ★ {primaryLabel ?? t.primary}
              </DsText>
            </View>
          ) : null}
        </Pressable>
        {removable ? (
          <IconButton
            accessibilityLabel={t.remove(n)}
            size="sm"
            bleed
            disabled={disabled}
            onPress={() => removeItem(index)}
            style={styles.remove}
            contentStyle={[styles.smallButton, smallButton]}
            icon={({ color }) => <CloseGlyph color={color} size={12} />}
          />
        ) : null}
        {reorderable && items.length > 1 ? (
          <View style={styles.moveRow}>
            <IconButton
              accessibilityLabel={t.moveBackward(n)}
              size="sm"
              disabled={disabled || index === 0}
              onPress={() => moveItem(index, -1)}
              contentStyle={[styles.smallButton, smallButton]}
              icon={({ color }) => <Chevron direction="back" color={color} size={14} />}
            />
            <IconButton
              accessibilityLabel={t.moveForward(n)}
              size="sm"
              disabled={disabled || index === items.length - 1}
              onPress={() => moveItem(index, 1)}
              contentStyle={[styles.smallButton, smallButton]}
              icon={({ color }) => <Chevron direction="forward" color={color} size={14} />}
            />
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View testID={testID} role="group" aria-label={label ?? t.label} style={[styles.root, style]}>
      <FlatList
        horizontal
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ width: 8 }} />}
        ListFooterComponent={
          onAdd && !full ? (
            <Pressable
              role="button"
              aria-label={addLabel ?? t.add}
              disabled={disabled}
              onPress={onAdd}
              style={({ pressed }) => [
                styles.add,
                {
                  width: itemSize,
                  height: itemSize,
                  marginStart: items.length > 0 ? 8 : 0,
                  borderColor: theme.colors.input,
                  backgroundColor: pressed ? theme.colors.accent : withAlpha(theme.colors.muted, 0.6),
                  borderRadius: theme.radius.lg,
                  opacity: disabled ? 0.5 : 1,
                },
              ]}
            >
              <MediaIcon name="image-plus" glyph="+" color={theme.colors.mutedForeground} size={24} />
            </Pressable>
          ) : undefined
        }
      />
      {max !== undefined ? (
        <DsText style={{ color: theme.colors.mutedForeground, fontSize: 12 }}>
          {full ? t.full(max) : t.count(items.length, max)}
        </DsText>
      ) : null}
      <DsText role="status" aria-live="polite" accessibilityLiveRegion="polite" style={styles.srOnly}>
        {announcement}
      </DsText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: "100%", gap: 6 },
  list: { paddingVertical: 4, alignItems: "flex-start" },
  badge: {
    position: "absolute",
    top: 4,
    start: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  remove: { position: "absolute", top: 4, end: 4 },
  smallButton: { width: 24, height: 24, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  moveRow: { flexDirection: "row", justifyContent: "space-between" },
  add: { borderWidth: 2, borderStyle: "dashed", alignItems: "center", justifyContent: "center" },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
});
