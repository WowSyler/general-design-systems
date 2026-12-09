/**
 * BulkActionBar (native) — çoklu seçim sonrası alttan kayarak beliren eylem
 * çubuğu. Web `BulkActionBar` ile aynı ad ve API (`count`, `actions[].id`,
 * `onClearSelection`, `countLabel`, `clearLabel`, `forceVisible`, `tone`);
 * native'de eylem `onPress` alır ve rengi sözleşmeye uygun `tone` ile verilir
 * (`"destructive"` tehlike rengi).
 *
 * - `count > 0` iken görünür; kayarak + solarak girer/çıkar (hareketi azalt
 *   tercihinde anında). Çıkışta son sayı korunur ("0 seçildi" görünmez).
 * - Sayı metni canlı bölgedir (aria-live/accessibilityLiveRegion; iOS'ta ayrıca
 *   announceForAccessibility).
 * - Eylemler: ikonu olan eylem dar ekranda ikon-düğme (ad erişilebilir etiket),
 *   tablette ikon + metin. `maxVisibleActions`'tan (3) fazla eylem varsa ilk
 *   `max - 1` eylem görünür, kalanı "Diğer işlemler" → ActionSheet.
 * - `position="fixed"`: ekranın altına (güvenli alan + `offset`) sabitlenir;
 *   `"static"`: akış içinde.
 */
import * as React from "react";
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { useBreakpoint } from "../hooks/useBreakpoint";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ariaState } from "../internal/a11y";
import { DsText } from "../internal/DsText";
import { CloseGlyph } from "../internal/Glyphs";
import { shadowStyle } from "../internal/shadow";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useSafeInsets } from "../internal/useSafeInsets";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ActionSheet } from "./ActionSheet";
import { useHaptics } from "./Haptics";
import { Icon } from "./Icon";

export interface BulkActionBarAction {
  /** Benzersiz anahtar. */
  id: string;
  label: string;
  /** İkon düğümü ya da kayıtlı ikon adı (IconProvider). */
  icon?: React.ReactNode | string;
  /** "destructive" → tehlike rengi (sil vb.). Varsayılan "neutral". */
  tone?: "neutral" | "destructive";
  disabled?: boolean;
  onPress: () => void;
}

export interface BulkActionBarProps {
  /** Seçili öğe sayısı. 0 ise çubuk gizlenir. */
  count: number;
  actions?: ReadonlyArray<BulkActionBarAction>;
  /** Seçimi temizle (✕) düğmesi. */
  onClearSelection?: () => void;
  /** Sayaç metnini özelleştir: (n) => "n seçildi". */
  countLabel?: (count: number) => string;
  /** Seçimi temizle düğmesinin erişilebilir adı. */
  clearLabel?: string;
  /** "Diğer işlemler" düğmesinin erişilebilir adı. */
  moreLabel?: string;
  /** Satırda gösterilecek en fazla düğme (taşma düğmesi dahil). Varsayılan 3. */
  maxVisibleActions?: number;
  /** count 0 olsa bile görünür kalır (statik önizleme/story için). */
  forceVisible?: boolean;
  position?: "fixed" | "static";
  /** Alt kenardan uzaklık (fixed; güvenli alana eklenir). Varsayılan `space.lg`. */
  offset?: number;
  tone?: "default" | "primary";
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const ENTER_OFFSET = 24;

export function BulkActionBar({
  count,
  actions = [],
  onClearSelection,
  countLabel,
  clearLabel,
  moreLabel,
  maxVisibleActions = 3,
  forceVisible = false,
  position = "fixed",
  offset,
  tone = "default",
  style,
  testID,
}: BulkActionBarProps): React.JSX.Element | null {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const insets = useSafeInsets();
  const haptic = useHaptics();
  const reducedMotion = useReducedMotion();
  const { isTablet } = useBreakpoint();
  const visible = forceVisible || count > 0;

  // Çıkış animasyonu sürerken bileşen ağaçta kalır; son sayı korunur.
  const [mounted, setMounted] = React.useState(visible);
  const lastCount = React.useRef(count);
  if (count > 0) lastCount.current = count;
  const shownCount = visible ? count : lastCount.current;
  const [moreOpen, setMoreOpen] = React.useState(false);

  const progress = React.useRef(new Animated.Value(visible ? 1 : 0)).current;
  React.useEffect(() => {
    if (visible) setMounted(true);
    if (reducedMotion) {
      progress.setValue(visible ? 1 : 0);
      if (!visible) setMounted(false);
      return undefined;
    }
    const anim = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: visible ? theme.motion.duration.base : theme.motion.duration.fast,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => anim.stop();
  }, [visible, reducedMotion, progress, theme.motion.duration.base, theme.motion.duration.fast]);

  const countText = (countLabel ?? m.bulkActionBar.count)(shownCount);

  // iOS VoiceOver aria-live'ı duyurmaz; sayı değişince açıkça duyur.
  React.useEffect(() => {
    if (Platform.OS === "ios" && visible && count > 0) AccessibilityInfo.announceForAccessibility?.(countText);
  }, [count, visible, countText]);

  if (!mounted && !visible) return null;

  const max = Math.max(1, maxVisibleActions);
  const overflow = actions.length > max;
  const inline = overflow ? actions.slice(0, max - 1) : actions;
  const rest = overflow ? actions.slice(max - 1) : [];

  const primaryTone = tone === "primary";
  const fixed = position === "fixed";
  const edge = offset ?? theme.space.lg;

  const run = (action: BulkActionBarAction) => {
    if (action.disabled) return;
    haptic("selection");
    action.onPress();
  };

  const animated = {
    opacity: progress,
    transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [ENTER_OFFSET, 0] }) }],
  };

  return (
    <Animated.View
      testID={testID}
      role="region"
      aria-label={m.bulkActionBar.label}
      style={[
        fixed
          ? {
              position: "absolute",
              start: theme.space.lg + insets.left,
              end: theme.space.lg + insets.right,
              bottom: edge + insets.bottom,
              zIndex: theme.zIndex.sticky,
            }
          : null,
        styles.bar,
        {
          minHeight: MIN_TOUCH_TARGET + theme.space.sm * 2,
          paddingStart: theme.space.md,
          paddingEnd: theme.space.xs,
          paddingVertical: theme.space.xs,
          columnGap: theme.space.xs,
          borderRadius: theme.radius.xl,
          backgroundColor: primaryTone ? theme.colors.primarySubtle : theme.colors.card,
          borderColor: primaryTone ? theme.colors.primaryBorder : theme.colors.border,
        },
        visible ? null : styles.noPointer,
        shadowStyle({ color: theme.colors.shadowColor, ...theme.elevation["4"].native }),
        animated,
        style,
      ]}
    >
      <DsText
        aria-live="polite"
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={[
          styles.count,
          {
            color: primaryTone ? theme.colors.primarySubtleForeground : theme.colors.cardForeground,
            fontSize: theme.fontSize["sm"] ?? 14,
            fontVariant: ["tabular-nums"],
          },
        ]}
      >
        {countText}
      </DsText>

      {inline.map((action) => (
        <ActionButton key={action.id} action={action} showLabel={isTablet || action.icon === undefined} onPress={() => run(action)} />
      ))}

      {overflow ? (
        <BarButton
          label={moreLabel ?? m.bulkActionBar.more}
          onPress={() => {
            haptic("selection");
            setMoreOpen(true);
          }}
        >
          <DsText aria-hidden style={{ color: theme.colors.foreground, fontSize: 20, lineHeight: 22, fontWeight: "700" }}>
            ⋯
          </DsText>
        </BarButton>
      ) : null}

      {onClearSelection !== undefined ? (
        <BarButton label={clearLabel ?? m.bulkActionBar.clear} onPress={onClearSelection}>
          <CloseGlyph color={theme.colors.mutedForeground} size={14} />
        </BarButton>
      ) : null}

      {overflow ? (
        <ActionSheet
          visible={moreOpen}
          onClose={() => setMoreOpen(false)}
          title={countText}
          actions={rest.map((a) => ({
            key: a.id,
            label: a.label,
            icon: a.icon,
            destructive: a.tone === "destructive",
            disabled: a.disabled,
            onPress: a.onPress,
          }))}
        />
      ) : null}
    </Animated.View>
  );
}

function BarButton({
  label,
  onPress,
  disabled = false,
  children,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}): React.JSX.Element {
  const { theme } = useNativeTheme();
  return (
    <Pressable
      role="button"
      aria-label={label}
      {...ariaState({ disabled })}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        { borderRadius: theme.radius.md },
        pressed && !disabled ? { backgroundColor: theme.colors.muted } : null,
        disabled ? { opacity: theme.opacity.disabled } : null,
      ]}
    >
      {children}
    </Pressable>
  );
}

function ActionButton({
  action,
  showLabel,
  onPress,
}: {
  action: BulkActionBarAction;
  showLabel: boolean;
  onPress: () => void;
}): React.JSX.Element {
  const { theme } = useNativeTheme();
  const color = action.tone === "destructive" ? theme.colors.destructiveText : theme.colors.foreground;
  const icon =
    typeof action.icon === "string" ? <Icon name={action.icon} size="md" color={color} /> : action.icon;
  const disabled = action.disabled === true;
  if (!showLabel) {
    return (
      <BarButton label={action.label} onPress={onPress} disabled={disabled}>
        <View aria-hidden>{icon}</View>
      </BarButton>
    );
  }
  return (
    <Pressable
      role="button"
      aria-label={action.label}
      {...ariaState({ disabled })}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.labelButton,
        { borderRadius: theme.radius.md, paddingHorizontal: theme.space.sm, columnGap: theme.space.xs },
        pressed && !disabled ? { backgroundColor: theme.colors.muted } : null,
        disabled ? { opacity: theme.opacity.disabled } : null,
      ]}
    >
      {icon !== undefined && icon !== null ? <View aria-hidden>{icon}</View> : null}
      <DsText numberOfLines={1} style={{ color, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "600" }}>
        {action.label}
      </DsText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // react-native-web: pointerEvents yalnızca StyleSheet sınıfıyla güvenilir uygulanır.
  noPointer: { pointerEvents: "none" },
  bar: { flexDirection: "row", alignItems: "center", borderWidth: StyleSheet.hairlineWidth },
  count: { flex: 1, fontWeight: "600" },
  iconButton: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: "center",
    justifyContent: "center",
  },
  labelButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
  },
});
