/**
 * FloatingTabBar — içeriğin üstünde yüzen, kaydırınca küçülen alt menü. Yalnız ikonlu, tam yuvarlak
 * uçlu bir haptır; aşağı kaydırınca başlangıç kenarında etkin sekmenin ikonunu taşıyan tek yuvarlak
 * düğmeye döner, düğmeye dokununca (sekme değişmeden) yeniden açılır. Gezinme kitaplığından bağımsızdır:
 * `value` + `onValueChange` ile denetlenir (React Navigation / expo-router bağı:
 * docs/kullanim-kurallari.md §1.12).
 *
 * - `TabBarScrollProvider` içinde küçülme, klavyede gizlenme ve `value` değişince açılma kendiliğindendir.
 *   Sağlayıcısız kullanımda `collapsed` + `onExpand` ile siz yönetirsiniz.
 * - Kendini ekranın altına mutlak konumla yerleştirir (güvenli alan duyarlı); ekranı kaplayan kabın
 *   doğrudan çocuğu yapın. İçeriğin alt boşluğu: `useTabBarSpace()`.
 * - Zemin neredeyse opak `card`'dır; bulanık cam için `renderBackground` (ona daha saydam bir renk verilir).
 *   İkisinde de ikonların karşıtlığı altından ne geçerse geçsin en az 3:1 kalır.
 * - Küçükken sekmeler dokunmaya ve ekran okuyucuya kapalıdır. Etiket ekranda görünmez, erişilebilir addır.
 */
import * as React from "react";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ariaState } from "../internal/a11y";
import { ABSOLUTE_FILL } from "../internal/absoluteFill";
import { PLAIN_SURFACE_ALPHA, translucentSurface, withAlpha } from "../internal/color";
import { DsText } from "../internal/DsText";
import type { ViewRef } from "../internal/rnTypes";
import {
  TAB_BAR_COLLAPSED_SIZE,
  TAB_BAR_HEIGHT,
  TAB_BAR_MARGIN,
  TAB_BAR_MAX_WIDTH,
  tabBarBottom,
} from "../internal/tabBarScroll";
import { useTabBarValue } from "../internal/tabBarStore";
import { USE_NATIVE_DRIVER, useReducedMotion } from "../internal/useReducedMotion";
import { useSafeInsets } from "../internal/useSafeInsets";
import { useIsRTL, useNativeTheme } from "../theme/ThemeProvider";
import type { BottomNavItem } from "./BottomNav";
import { useTabBarExpand } from "./TabBarScroll";

/** `BottomNavItem` ile aynı öğe; ek olarak nokta rozeti, uzun basma ve test kimliği. */
export interface FloatingTabBarItem extends Omit<BottomNavItem, "badge"> {
  /** Sayı (99'dan büyükse "99+"), kısa metin ya da `true` → nokta. 0 / boş / false gizler. */
  badge?: number | string | boolean;
  onLongPress?: () => void;
  testID?: string;
}

export interface FloatingTabBarBackgroundState {
  /** Karşıtlığı güvenli yarı saydam zemin rengi; bulanıklığın üstüne tint olarak serin. */
  color: string;
  collapsed: boolean;
}

export interface FloatingTabBarProps {
  /** 3–5 sekme önerilir (eşit genişlikte dağıtılır). */
  items: readonly FloatingTabBarItem[];
  /** Etkin sekmenin değeri. */
  value: string;
  /** Sekmeye dokununca çağrılır (etkin sekmeye yeniden dokununca da). */
  onValueChange: (value: string) => void;
  /** Küçük hâli zorlar; verilmezse sağlayıcıdan okunur (sağlayıcı yoksa açık). */
  collapsed?: boolean;
  /** Küçük düğmeye dokununca çağrılır; sağlayıcı varsa menü zaten açılır. */
  onExpand?: () => void;
  /** Menüyü gizler; verilmezse klavye açıkken gizlenir (sağlayıcı gerekir). */
  hidden?: boolean;
  /** Zemini uygulama çizer (BlurView, cam). Kap, hapın biçiminde kırpılır. */
  renderBackground?: (state: FloatingTabBarBackgroundState) => React.ReactNode;
  /** Sekme listesinin erişilebilir adı; varsayılan sözlükten. */
  accessibilityLabel?: string;
  /** Hapın stili (gölge, kenarlık ezmeleri). */
  style?: StyleProp<ViewStyle>;
  /** Kök kabın test kimliği; küçük düğme `<testID>-expand` olur. */
  testID?: string;
}

const ICON_SIZE = 24;
const DOT_SIZE = 8;
const DOT_RING = 2;
/** Hap uçlarında ilk/son sekmenin yanındaki boşluk. */
const ROW_PADDING = 8;

type Badge = { kind: "dot" } | { kind: "text"; text: string; count: number | null };

function resolveBadge(badge: FloatingTabBarItem["badge"]): Badge | null {
  if (badge === true) return { kind: "dot" };
  if (typeof badge === "number") {
    return badge > 0 ? { kind: "text", text: badge > 99 ? "99+" : String(badge), count: badge } : null;
  }
  const text = typeof badge === "string" ? badge.trim() : "";
  return text.length > 0 ? { kind: "text", text, count: null } : null;
}

/** Sekme bulunamadığında (gizli rota) küçük düğmenin ikonu: üç çizgi. */
function MenuGlyph({ color }: { color: string }): React.JSX.Element {
  return (
    <View style={styles.menuGlyph}>
      {[0, 1, 2].map((line) => (
        <View key={line} style={[styles.menuLine, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

export function FloatingTabBar({
  items,
  value,
  onValueChange,
  collapsed: collapsedProp,
  onExpand,
  hidden: hiddenProp,
  renderBackground,
  accessibilityLabel,
  style,
  testID,
}: FloatingTabBarProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages().floatingTabBar;
  const isRTL = useIsRTL();
  const insets = useSafeInsets();
  const reducedMotion = useReducedMotion();
  const window = useWindowDimensions();
  const expand = useTabBarExpand();
  const scrollCollapsed = useTabBarValue((store) => store.isCollapsed(), false);
  const keyboardVisible = useTabBarValue((store) => store.isKeyboardVisible(), false);
  const collapsed = collapsedProp ?? scrollCollapsed;
  const hidden = hiddenProp ?? keyboardVisible;
  const [layoutWidth, setLayoutWidth] = React.useState<number | null>(null);

  // Sekme değişince menü açılır.
  React.useEffect(() => {
    expand();
  }, [value, expand]);

  // Genişlik ve yükseklik yerel sürücüyle canlandırılamaz: bu değer yalnız JS sürücüsü kullanır.
  const shrink = React.useRef(new Animated.Value(collapsed ? 1 : 0)).current;
  React.useEffect(() => {
    const toValue = collapsed ? 1 : 0;
    if (reducedMotion) {
      shrink.setValue(toValue);
      return undefined;
    }
    const anim = Animated.timing(shrink, {
      toValue,
      duration: theme.motion.duration.base,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [collapsed, reducedMotion, shrink, theme.motion.duration.base]);

  // Gizlenme ayrı değer ve ayrı görünümdedir (yalnız transform + opacity).
  const away = React.useRef(new Animated.Value(hidden ? 1 : 0)).current;
  React.useEffect(() => {
    const toValue = hidden ? 1 : 0;
    if (reducedMotion) {
      away.setValue(toValue);
      return undefined;
    }
    const anim = Animated.timing(away, {
      toValue,
      duration: theme.motion.duration.base,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [hidden, reducedMotion, away, theme.motion.duration.base]);

  const bottom = tabBarBottom(insets.bottom, Platform.OS);
  const startEdge = TAB_BAR_MARGIN + (isRTL ? insets.right : insets.left);
  const endEdge = TAB_BAR_MARGIN + (isRTL ? insets.left : insets.right);
  const available = Math.max(TAB_BAR_COLLAPSED_SIZE, (layoutWidth ?? window.width) - startEdge - endEdge);
  const openWidth = Math.min(available, TAB_BAR_MAX_WIDTH);
  const openStart = startEdge + (available - openWidth) / 2;

  const colors = { active: theme.colors.foreground, inactive: theme.colors.mutedForeground };
  const blurred = renderBackground !== undefined;
  const surface = React.useMemo(
    () =>
      translucentSurface(
        theme.colors.card,
        [theme.colors.foreground, theme.colors.mutedForeground],
        blurred ? undefined : PLAIN_SURFACE_ALPHA,
      ),
    [blurred, theme.colors.card, theme.colors.foreground, theme.colors.mutedForeground],
  );

  const activeIndex = items.findIndex((item) => item.value === value);
  const activeItem = items[activeIndex];
  const slot = (openWidth - 2 * ROW_PADDING) / Math.max(1, items.length);
  /** Etkin ikonun kendi yerinden küçük düğmenin ortasına yolu. */
  const travel = (TAB_BAR_COLLAPSED_SIZE / 2 - (ROW_PADDING + slot * (activeIndex + 0.5))) * (isRTL ? -1 : 1);
  const fadeOut = shrink.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 0, 0] });
  const fadeIn = shrink.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0, 1] });

  // Düğme açılınca kaldırılır; web'de klavye odağı sayfa başına düşmesin diye etkin sekmeye geçer.
  const activeTab = React.useRef<ViewRef>(null);
  const returnFocus = React.useRef(false);
  React.useEffect(() => {
    if (collapsed || !returnFocus.current) return;
    returnFocus.current = false;
    activeTab.current?.focus();
  }, [collapsed]);

  const handleExpand = () => {
    returnFocus.current = Platform.OS === "web";
    expand();
    onExpand?.();
  };

  return (
    <Animated.View
      testID={testID}
      aria-hidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      onLayout={(event) => {
        const { width } = event.nativeEvent.layout;
        if (width > 0) setLayoutWidth(width);
      }}
      style={[
        styles.root,
        hidden ? styles.noPointer : styles.boxNone,
        {
          height: bottom + TAB_BAR_HEIGHT,
          zIndex: theme.zIndex.sticky,
          opacity: away.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          transform: [
            { translateY: away.interpolate({ inputRange: [0, 1], outputRange: [0, bottom + TAB_BAR_HEIGHT] }) },
          ],
        },
      ]}
    >
      <Animated.View
        style={[
          styles.pill,
          {
            bottom,
            start: shrink.interpolate({ inputRange: [0, 1], outputRange: [openStart, startEdge] }),
            width: shrink.interpolate({ inputRange: [0, 1], outputRange: [openWidth, TAB_BAR_COLLAPSED_SIZE] }),
            height: shrink.interpolate({ inputRange: [0, 1], outputRange: [TAB_BAR_HEIGHT, TAB_BAR_COLLAPSED_SIZE] }),
            // Kutunun dışına çizilir: yarı saydam zeminin altını karartmaz (elevation karartır).
            boxShadow: `0px 4px 16px ${withAlpha(theme.colors.shadowColor, 0.14)}`,
          },
          style,
        ]}
      >
        <View style={styles.clip}>
          <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.background}>
            {renderBackground !== undefined ? (
              renderBackground({ color: surface, collapsed })
            ) : (
              <View style={[ABSOLUTE_FILL, { backgroundColor: surface }]} />
            )}
          </View>
          <View
            role="tablist"
            aria-label={accessibilityLabel ?? m.label}
            aria-hidden={collapsed}
            importantForAccessibility={collapsed ? "no-hide-descendants" : "auto"}
            style={[styles.row, { width: openWidth }, collapsed ? styles.noPointer : null]}
          >
            {items.map((item, index) => {
              const active = index === activeIndex;
              const disabled = item.disabled === true;
              const badge = resolveBadge(item.badge);
              const badgeName =
                badge === null ? null : badge.kind === "dot" ? m.dot : badge.count === null ? badge.text : m.badge(badge.count);
              const name = item.accessibilityLabel ?? item.label;
              return (
                <Pressable
                  key={item.value}
                  ref={active ? activeTab : undefined}
                  testID={item.testID}
                  role="tab"
                  aria-label={badgeName === null ? name : `${name}, ${badgeName}`}
                  {...ariaState({ selected: active, disabled })}
                  disabled={disabled}
                  // Küçükken klavye odağı da almaz.
                  tabIndex={collapsed || disabled ? -1 : 0}
                  onPress={() => onValueChange(item.value)}
                  onLongPress={item.onLongPress}
                  style={({ pressed }) => [
                    styles.tab,
                    { opacity: disabled ? theme.opacity.disabled : pressed ? theme.opacity.muted : 1 },
                  ]}
                >
                  <Animated.View
                    style={
                      active
                        ? { transform: [{ translateX: shrink.interpolate({ inputRange: [0, 1], outputRange: [0, travel] }) }] }
                        : { opacity: fadeOut }
                    }
                  >
                    {item.icon?.({ active, color: active ? colors.active : colors.inactive, size: ICON_SIZE })}
                    {badge !== null ? (
                      <Animated.View style={[badge.kind === "dot" ? styles.dotAnchor : styles.countAnchor, { opacity: fadeOut }]}>
                        {badge.kind === "dot" ? (
                          // Opak halka, noktanın karşıtlığını alttan geçen içerikten bağımsız kılar.
                          <View style={[styles.dot, { backgroundColor: theme.colors.primary, borderColor: theme.colors.card }]} />
                        ) : (
                          <View style={[styles.count, { backgroundColor: theme.colors.destructive }]}>
                            <DsText
                              numberOfLines={1}
                              allowFontScaling={false}
                              style={[styles.countText, { color: theme.colors.destructiveForeground }]}
                            >
                              {badge.text}
                            </DsText>
                          </View>
                        )}
                      </Animated.View>
                    ) : null}
                  </Animated.View>
                </Pressable>
              );
            })}
          </View>
          {activeItem === undefined ? (
            <Animated.View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.fallback, { opacity: fadeIn }]}>
              <MenuGlyph color={colors.active} />
            </Animated.View>
          ) : null}
          <View style={[styles.border, { borderColor: theme.colors.border }]} />
          {collapsed ? (
            <Pressable
              testID={testID !== undefined ? `${testID}-expand` : undefined}
              role="button"
              aria-label={m.open(activeItem === undefined ? undefined : (activeItem.accessibilityLabel ?? activeItem.label))}
              {...ariaState({ expanded: false })}
              onPress={handleExpand}
              style={({ pressed }) => [
                ABSOLUTE_FILL,
                pressed ? { backgroundColor: withAlpha(theme.colors.foreground, theme.opacity.pressed) } : null,
              ]}
            />
          ) : null}
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const RADIUS = TAB_BAR_HEIGHT / 2;

const styles = StyleSheet.create({
  root: { position: "absolute", start: 0, end: 0, bottom: 0 },
  pill: { position: "absolute", borderRadius: RADIUS },
  clip: { ...ABSOLUTE_FILL, borderRadius: RADIUS, overflow: "hidden" },
  background: { ...ABSOLUTE_FILL, pointerEvents: "none" },
  border: { ...ABSOLUTE_FILL, borderRadius: RADIUS, borderWidth: StyleSheet.hairlineWidth, pointerEvents: "none" },
  // Satır açık genişliğinde kalır, hap daralırken yalnız kırpılır: ikonlar yeniden dizilmez.
  row: { position: "absolute", top: 0, bottom: 0, start: 0, flexDirection: "row", paddingHorizontal: ROW_PADDING },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
  dotAnchor: { position: "absolute", top: -4, end: -3 },
  // Bitiş kenarı sabit: uzun rozet ("99+") ikona doğru büyür, dar ekranda hapın köşesinde kırpılmaz.
  countAnchor: { position: "absolute", top: -8, end: -14 },
  dot: {
    width: DOT_SIZE + 2 * DOT_RING,
    height: DOT_SIZE + 2 * DOT_RING,
    borderRadius: DOT_SIZE,
    borderWidth: DOT_RING,
  },
  count: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: { fontSize: 11, lineHeight: 14, fontWeight: "600", fontVariant: ["tabular-nums"] },
  fallback: { ...ABSOLUTE_FILL, alignItems: "center", justifyContent: "center", pointerEvents: "none" },
  menuGlyph: { width: ICON_SIZE, rowGap: 5 },
  menuLine: { height: 2, borderRadius: 1 },
  // react-native-web: pointerEvents yalnızca StyleSheet sınıfıyla güvenilir uygulanır.
  boxNone: { pointerEvents: "box-none" },
  noPointer: { pointerEvents: "none" },
});
