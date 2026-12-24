/**
 * Fab (native) — yüzen aksiyon butonu. Web `Fab` ile aynı ad ve temel API
 * (`icon`, `label` → genişleyen/extended form, `position`). Native ekleri:
 * - `position="bottom-right"`: web'deki gibi MANTIKSAL uç (`end`) köşe — RTL'de
 *   sol alta geçer; güvenli alan (safe area) boşlukları eklenir. Fab'ı ekran
 *   kapsayıcısının doğrudan çocuğu olarak yerleştirin.
 * - `position="tab-bar"`: `FloatingTabBar` ile hizalı uç köşe — menü açıkken 12pt üstünde, küçükken aynı
 *   satırda; klavye açıkken gizlenir. `size="md"` bu kipte 52pt'dir. Payı `useTabBarSpace()`'e kendisi
 *   ekler. `scroll` kipli Screen'in içine değil, onunla aynı kaba yerleştirin.
 * - `visible`: kaydırırken gizle/göster (kayarak + solarak; hareketi azalt
 *   tercihinde anında). Gizliyken dokunma ve ekran okuyucu dışıdır.
 * - `tone` (sözleşme tonları, varsayılan primary), `size` sm 40 · md 56 · lg 72
 *   (dokunma kutusu en az 44pt), basınca haptik "selection".
 * - `actions`: hız menüsü (speed dial). Ana düğme menüyü açar/kapar (`open` /
 *   `defaultOpen` / `onOpenChange`, `aria-expanded`); açıkken arkada perde (scrim)
 *   belirir, perdeye dokunmak menüyü kapatır. Eylem seçilince menü kapanır.
 */
import * as React from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ariaState } from "../internal/a11y";
import { DsText } from "../internal/DsText";
import { tonePalette, type DsTone } from "../internal/levels";
import { shadowStyle } from "../internal/shadow";
import {
  TAB_BAR_COLLAPSED_SIZE,
  TAB_BAR_FAB_GAP,
  TAB_BAR_FAB_SIZE,
  TAB_BAR_HEIGHT,
  TAB_BAR_MARGIN,
  tabBarBottom,
} from "../internal/tabBarScroll";
import { TabBarStoreContext, useTabBarValue } from "../internal/tabBarStore";
import { touchSize } from "../internal/touch";
import { useControllableState } from "../internal/useControllableState";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useSafeInsets } from "../internal/useSafeInsets";
import { useIsRTL, useNativeTheme } from "../theme/ThemeProvider";
import { useHaptics } from "./Haptics";
import { Icon } from "./Icon";

export type FabTone = DsTone;
export type FabSize = "sm" | "md" | "lg";
export type FabPosition = "static" | "bottom-right" | "tab-bar";

export interface FabAction {
  /** Anahtar; verilmezse etiket kullanılır. */
  key?: string;
  label: string;
  /** İkon düğümü ya da kayıtlı ikon adı (IconProvider). */
  icon?: React.ReactNode | string;
  disabled?: boolean;
  onPress: () => void;
}

export interface FabProps {
  /** İkon düğümü ya da kayıtlı ikon adı; varsayılan "+" glifi. */
  icon?: React.ReactNode | string;
  /** Verilirse buton genişler ve metin gösterir (extended fab). */
  label?: string;
  /**
   * "bottom-right": mantıksal uç-alt köşe (RTL'de sol alt), güvenli alan duyarlı.
   * "tab-bar": aynı köşe, yüzen alt menüyle (`FloatingTabBar`) hizalı.
   */
  position?: FabPosition;
  /**
   * Köşeden uzaklık (güvenli alana eklenir). Varsayılan `space.lg` (16). "tab-bar" kipinde yalnız yan
   * kenara uygulanır, varsayılan 20 (menünün kenarı).
   */
  offset?: number;
  /** "tab-bar" kipinde menünün küçük hâli; verilmezse `TabBarScrollProvider`'dan okunur. */
  tabBarCollapsed?: boolean;
  tone?: FabTone;
  size?: FabSize;
  /** false → kayarak gizlenir (ör. aşağı kaydırırken). Varsayılan true. */
  visible?: boolean;
  onPress?: () => void;
  /** Hız menüsü eylemleri; verilirse ana düğme menüyü açar/kapar. */
  actions?: ReadonlyArray<FabAction>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** Erişilebilir ad; varsayılan `label` ya da sözlük. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const BOX: Record<FabSize, number> = { sm: 40, md: 56, lg: 72 };
const ICON: Record<FabSize, number> = { sm: 20, md: 24, lg: 32 };
const MINI = 40;

function solidColors(theme: ReturnType<typeof useNativeTheme>["theme"], tone: DsTone): { bg: string; fg: string } {
  const c = theme.colors;
  switch (tone) {
    case "neutral":
      return { bg: c.foreground, fg: c.background };
    case "success":
      return { bg: c.success, fg: c.successForeground };
    case "warning":
      return { bg: c.warning, fg: c.warningForeground };
    case "destructive":
      return { bg: c.destructive, fg: c.destructiveForeground };
    case "info":
      return { bg: c.info, fg: c.infoForeground };
    case "primary":
    default:
      return { bg: tonePalette(theme, "primary").solid, fg: c.primaryForeground };
  }
}

function renderIcon(icon: React.ReactNode | string | undefined, size: number, color: string): React.ReactNode {
  if (typeof icon === "string") return <Icon name={icon} size={size} color={color} />;
  if (icon !== undefined && icon !== null) return icon;
  return (
    <DsText
      accessible={false}
      aria-hidden
      importantForAccessibility="no"
      allowFontScaling={false}
      style={{ color, fontSize: size * 1.25, lineHeight: size * 1.3, fontWeight: "400", textAlign: "center" }}
    >
      +
    </DsText>
  );
}

export function Fab({
  icon,
  label,
  position = "static",
  offset,
  tabBarCollapsed,
  tone = "primary",
  size = "md",
  visible: visibleProp = true,
  onPress,
  actions,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  accessibilityLabel,
  style,
  testID,
}: FabProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const isRTL = useIsRTL();
  const insets = useSafeInsets();
  const haptic = useHaptics();
  const reducedMotion = useReducedMotion();
  // Yüzen alt menüyle hizalama ("tab-bar"); diğer kiplerde menünün durumu okunmaz.
  const attached = position === "tab-bar";
  const tabBar = React.useContext(TabBarStoreContext);
  const scrollCollapsed = useTabBarValue((store) => attached && store.isCollapsed(), false);
  const keyboardVisible = useTabBarValue((store) => attached && store.isKeyboardVisible(), false);
  const raised = attached && !(tabBarCollapsed ?? scrollCollapsed);
  const visible = visibleProp && !keyboardVisible;
  const hasDial = actions !== undefined && actions.length > 0;
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onValueChange: onOpenChange });
  const dialOpen = hasDial && open && visible;

  const box = attached && size === "md" ? TAB_BAR_FAB_SIZE : BOX[size];
  const target = touchSize(box);
  const colors = solidColors(theme, tone);
  const extended = label !== undefined && label !== "";

  // Gizle / göster animasyonu (kaydırma ile).
  const hidden = React.useRef(new Animated.Value(visible ? 0 : 1)).current;
  React.useEffect(() => {
    if (reducedMotion) {
      hidden.setValue(visible ? 0 : 1);
      return undefined;
    }
    const anim = Animated.timing(hidden, {
      toValue: visible ? 0 : 1,
      duration: theme.motion.duration.base,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [visible, reducedMotion, hidden, theme.motion.duration.base]);

  // Menü açıkken yukarıda, küçükken menü düğmesiyle aynı satırda.
  const lift = React.useRef(new Animated.Value(raised ? 1 : 0)).current;
  React.useEffect(() => {
    if (!attached) return undefined;
    if (reducedMotion) {
      lift.setValue(raised ? 1 : 0);
      return undefined;
    }
    const anim = Animated.timing(lift, {
      toValue: raised ? 1 : 0,
      duration: theme.motion.duration.base,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [attached, raised, reducedMotion, lift, theme.motion.duration.base]);

  // Yüksekliği menü boşluğuna (useTabBarSpace) eklenir.
  React.useEffect(
    () => (attached && tabBar !== null ? tabBar.registerFab(target) : undefined),
    [attached, tabBar, target],
  );

  // Hız menüsü: ana ikon 45° döner ("+" → "×").
  const turn = React.useRef(new Animated.Value(dialOpen ? 1 : 0)).current;
  React.useEffect(() => {
    if (reducedMotion) {
      turn.setValue(dialOpen ? 1 : 0);
      return undefined;
    }
    const anim = Animated.timing(turn, {
      toValue: dialOpen ? 1 : 0,
      duration: theme.motion.duration.fast,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [dialOpen, reducedMotion, turn, theme.motion.duration.fast]);

  // Gizlenince açık menü kapanır.
  React.useEffect(() => {
    if (!visible && open) setOpen(false);
  }, [visible, open, setOpen]);

  // iOS VoiceOver görünürlük değişimini duyurmaz; menü açılınca ilk eylem adı okunur.
  React.useEffect(() => {
    if (dialOpen && Platform.OS === "ios" && actions !== undefined && actions[0] !== undefined) {
      AccessibilityInfo.announceForAccessibility?.(actions.map((a) => a.label).join(", "));
    }
  }, [dialOpen, actions]);

  const name = accessibilityLabel ?? (extended ? label : hasDial ? m.fab.actions : m.fab.label);

  const handleMainPress = () => {
    if (disabled) return;
    haptic("selection");
    if (hasDial) {
      setOpen(!open);
      return;
    }
    onPress?.();
  };

  const runAction = (action: FabAction) => {
    if (action.disabled) return;
    haptic("selection");
    setOpen(false);
    action.onPress();
  };

  const edge = offset ?? (attached ? TAB_BAR_MARGIN : theme.space.lg);
  const floating = position === "bottom-right" || attached;
  // Küçük hâlde menü düğmesiyle ortalanır.
  const attachedBottom = tabBarBottom(insets.bottom, Platform.OS) + (TAB_BAR_COLLAPSED_SIZE - target) / 2;
  const liftBy = TAB_BAR_HEIGHT + TAB_BAR_FAB_GAP - (TAB_BAR_COLLAPSED_SIZE - target) / 2;
  const placement: ViewStyle | null = floating
    ? {
        position: "absolute",
        bottom: attached ? attachedBottom : edge + insets.bottom,
        end: edge + (isRTL ? insets.left : insets.right),
        zIndex: theme.zIndex.sticky,
      }
    : null;

  const travel = box + edge + (floating ? insets.bottom : 0);
  const slide = hidden.interpolate({ inputRange: [0, 1], outputRange: [0, travel] });
  const hideStyle = {
    opacity: hidden.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [
      {
        translateY: attached
          ? Animated.add(slide, lift.interpolate({ inputRange: [0, 1], outputRange: [0, -liftBy] }))
          : slide,
      },
    ],
  };
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "45deg"] });
  const elevation = theme.elevation["3"].native;
  const shadow = shadowStyle({ color: theme.colors.shadowColor, ...elevation });

  return (
    <>
      {dialOpen ? (
        // Perde dokunmayı yakalar ama odaklanmaz (ekran okuyucu ana düğmeyle kapatır).
        <View
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          onStartShouldSetResponder={() => true}
          onResponderRelease={() => setOpen(false)}
          testID={testID !== undefined ? `${testID}-scrim` : undefined}
          style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.scrim, opacity: theme.opacity.scrim, zIndex: theme.zIndex.sticky }]}
        />
      ) : null}
      <Animated.View
        testID={testID}
        aria-hidden={!visible}
        importantForAccessibility={visible ? "auto" : "no-hide-descendants"}
        style={[styles.wrap, visible ? styles.boxNone : styles.noPointer, floating ? placement : styles.inline, hideStyle, style]}
      >
        {dialOpen && actions !== undefined ? (
          <View style={[styles.dial, { rowGap: theme.space.sm, marginBottom: theme.space.sm, paddingEnd: (target - MINI) / 2 }]}>
            {actions.map((action) => (
              <Pressable
                key={action.key ?? action.label}
                role="button"
                aria-label={action.label}
                {...ariaState({ disabled: action.disabled === true })}
                disabled={action.disabled === true}
                onPress={() => runAction(action)}
                style={({ pressed }) => [
                  styles.dialRow,
                  { columnGap: theme.space.sm, opacity: action.disabled ? theme.opacity.disabled : pressed ? 0.85 : 1 },
                ]}
              >
                <View
                  style={[
                    styles.dialLabel,
                    {
                      backgroundColor: theme.colors.card,
                      borderRadius: theme.radius.md,
                      paddingHorizontal: theme.space.md,
                      paddingVertical: theme.space.xs,
                    },
                    shadow,
                  ]}
                >
                  <DsText numberOfLines={1} style={{ color: theme.colors.cardForeground, fontSize: theme.fontSize["sm"] ?? 14, fontWeight: "500" }}>
                    {action.label}
                  </DsText>
                </View>
                <View
                  aria-hidden
                  style={[
                    styles.center,
                    { width: MINI, height: MINI, borderRadius: MINI / 2, backgroundColor: theme.colors.card },
                    shadow,
                  ]}
                >
                  {renderIcon(action.icon, ICON.sm, theme.colors.cardForeground)}
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}
        <Pressable
          role="button"
          aria-label={name}
          {...ariaState({ disabled, expanded: hasDial ? dialOpen : undefined })}
          disabled={disabled || !visible}
          onPress={handleMainPress}
          style={[styles.target, { minWidth: target, minHeight: target }]}
        >
          {({ pressed }) => (
            <View
              style={[
                styles.face,
                {
                  height: box,
                  minWidth: box,
                  borderRadius: extended ? theme.radius.pill : box / 2,
                  paddingHorizontal: extended ? theme.space.lg + theme.space.xs : 0,
                  columnGap: theme.space.sm,
                  backgroundColor: colors.bg,
                  opacity: disabled ? theme.opacity.disabled : pressed ? 0.9 : 1,
                  transform: pressed && !disabled ? [{ scale: 0.96 }] : undefined,
                },
                shadow,
              ]}
            >
              <Animated.View aria-hidden style={[styles.center, { width: ICON[size], height: ICON[size], transform: [{ rotate }] }]}>
                {renderIcon(icon, ICON[size], colors.fg)}
              </Animated.View>
              {extended ? (
                <DsText numberOfLines={1} style={{ color: colors.fg, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "600" }}>
                  {label}
                </DsText>
              ) : null}
            </View>
          )}
        </Pressable>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "flex-end" },
  inline: { alignSelf: "flex-start" },
  dial: { alignItems: "flex-end" },
  dialRow: { flexDirection: "row", alignItems: "center", minHeight: MIN_TOUCH_TARGET },
  dialLabel: { maxWidth: 240 },
  target: { alignItems: "center", justifyContent: "center" },
  face: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  center: { alignItems: "center", justifyContent: "center" },
  // react-native-web: pointerEvents yalnızca StyleSheet sınıfıyla güvenilir uygulanır.
  boxNone: { pointerEvents: "box-none" },
  noPointer: { pointerEvents: "none" },
});
