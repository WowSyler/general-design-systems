/**
 * Screen — ekran iskeleti. colors.background zeminli tam ekran kap; güvenli alan
 * (safe area) kenarlarını uygular. `scroll` verilirse içerik ScrollView'a alınır
 * (klavye dostu); aksi halde düz View kullanılır.
 *
 * Tablet: içerik varsayılan olarak `maxContentWidth` (720pt) ile sınırlanıp
 * yatayda ortalanır — geniş ekranda satırlar okunmaz derecede uzamaz.
 * Güvenli alan: SafeAreaProvider varsa boşluklar ondan okunur; yoksa native'de
 * yerel SafeAreaView'a düşülür (web/testte boşluk 0). JS yığın başlığı (stack header) altında
 * üst boşluk iki kez uygulanmasın diye `edges={["bottom"]}` (hiçbiri için `edges={[]}`) verin.
 *
 * 0.7 (Dolap):
 *  - `scrollRef` — `scroll` kipindeki ScrollView'ın ref'i (ör. kaydettikten sonra `scrollTo({ y: 0 })`).
 *  - `scrollViewProps.style` — ScrollView'ın kendi stili (esneme stilinden sonra uygulanır).
 *  - `contentProps` — `scroll` olmayan kipte iç içerik View'ına ek prop'lar (testID, onLayout,
 *    erişilebilirlik…). İçerik stili için `contentContainerStyle`.
 *  - NativeWind: sınıfları stile çevirmek için uygulamada
 *    `cssInterop(Screen, { contentContainerClassName: "contentContainerStyle" })` (KeyboardAwareScreen
 *    için de aynı) kaydedin; DS paketi önceden derlendiği için `className` prop'larını kendisi çevirmez.
 *
 * Yüzen alt menü (`TabBarScrollProvider` içinde): `scroll` kipinde kaydırma menüye bağlanır, içeriğin altına
 * menü kadar boşluk eklenir (`contentContainerStyle` alt boşluğunun üstüne) ve alt güvenli alan ayrıca
 * uygulanmaz — içerik menünün altından akar. `scroll` olmayan kipte de boşluk eklenir; içinde kendi listesi
 * varsa `tabBarSpace={false}` verip listeye `useTabBarScroll()` / `useTabBarSpace()` uygulayın. Sağlayıcı
 * yoksa davranış değişmez.
 */
import * as React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { useBreakpoint } from "../hooks/useBreakpoint";
import type { ScrollViewRef } from "../internal/rnTypes";
import { bottomPaddingOf } from "../internal/bottomPadding";
import { useHasTabBar } from "../internal/tabBarStore";
import { useHasSafeAreaProvider, useSafeInsets } from "../internal/useSafeInsets";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useTabBarScroll, useTabBarSpace, type TabBarSpaceOptions } from "./TabBarScroll";

const DEFAULT_EDGES: readonly Edge[] = ["top", "bottom"];

/** Tablette içeriğin varsayılan azami genişliği (pt). */
export const SCREEN_MAX_CONTENT_WIDTH = 720;

export interface ScreenProps {
  /** İçerik ScrollView içinde mi sunulsun. */
  scroll?: boolean;
  /** İç boşluk uygulansın mı; varsayılan true. */
  padded?: boolean;
  /** Güvenli alan kenarları; varsayılan ["top", "bottom"]. */
  edges?: readonly Edge[];
  /**
   * İçeriğin azami genişliği. Varsayılan: tablette 720, telefonda sınırsız.
   * "none" her cihazda sınırı kaldırır.
   */
  maxContentWidth?: number | "none";
  /** ScrollView'a ek prop'lar (refreshControl vb.; 0.7'den beri `style` dahil). */
  scrollViewProps?: Omit<ScrollViewProps, "contentContainerStyle">;
  /** `scroll` kipindeki ScrollView'ın ref'i (0.7). */
  scrollRef?: React.Ref<ScrollViewRef>;
  /** `scroll` olmayan kipte iç içerik View'ına ek prop'lar (0.7). Stil için `contentContainerStyle`. */
  contentProps?: Omit<ViewProps, "style" | "children">;
  /**
   * Yüzen alt menü (`TabBarScrollProvider`) varken içeriğin altına menü boşluğu eklensin mi; varsayılan
   * true. İçerik boşluğu kendisi veriyorsa (kendi FlatList'i) `false`. Sekme ekranları bağlı kaldığı için
   * başka sekmedeki `position="tab-bar"` Fab'ın payı burada da sayılır; Fab'ı olmayan sekmede
   * `{ fab: false }` verin. Sağlayıcı yoksa etkisizdir.
   */
  tabBarSpace?: boolean | TabBarSpaceOptions;
  /** Dış kap stili. */
  style?: StyleProp<ViewStyle>;
  /** İçerik kabı stili (ScrollView contentContainer ya da iç View). */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** Kök kabın test kimliği. */
  testID?: string;
  children?: React.ReactNode;
}

export function Screen({
  scroll = false,
  padded = true,
  edges = DEFAULT_EDGES,
  maxContentWidth,
  scrollViewProps,
  scrollRef,
  contentProps,
  tabBarSpace = true,
  style,
  contentContainerStyle,
  testID,
  children,
}: ScreenProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const { isTablet } = useBreakpoint();
  const insets = useSafeInsets();
  const hasProvider = useHasSafeAreaProvider();

  const padding = isTablet ? theme.space.xxl : theme.space.xl;
  const paddedStyle: ViewStyle | null = padded
    ? { padding, rowGap: theme.space.lg }
    : null;

  const limit =
    maxContentWidth === "none"
      ? undefined
      : (maxContentWidth ?? (isTablet ? SCREEN_MAX_CONTENT_WIDTH : undefined));
  const widthStyle: ViewStyle | null =
    limit !== undefined
      ? { width: "100%", maxWidth: limit, alignSelf: "center" }
      : null;

  // Yüzen alt menü: kaydırma menüye bağlanır; menü boşluğu içeriğin kendi alt boşluğuna eklenir.
  const hasTabBar = useHasTabBar();
  const tabBarScroll = useTabBarScroll({
    onScroll: scrollViewProps?.onScroll,
    onContentSizeChange: scrollViewProps?.onContentSizeChange,
    scrollEventThrottle: scrollViewProps?.scrollEventThrottle,
  });
  const menuSpace = useTabBarSpace(typeof tabBarSpace === "object" ? tabBarSpace : undefined);
  const tabBarStyle: ViewStyle | null =
    hasTabBar && tabBarSpace !== false
      ? { paddingBottom: bottomPaddingOf([paddedStyle, contentContainerStyle]) + menuSpace }
      : null;

  const body = scroll ? (
    <ScrollView
      ref={scrollRef}
      keyboardShouldPersistTaps="handled"
      {...scrollViewProps}
      {...(hasTabBar ? tabBarScroll : null)}
      style={scrollViewProps?.style !== undefined ? [styles.flex, scrollViewProps.style] : styles.flex}
      contentContainerStyle={[paddedStyle, widthStyle, contentContainerStyle, tabBarStyle]}
    >
      {children}
    </ScrollView>
  ) : (
    <View {...contentProps} style={[styles.flex, paddedStyle, widthStyle, contentContainerStyle, tabBarStyle]}>
      {children}
    </View>
  );

  const surface: StyleProp<ViewStyle> = [
    styles.flex,
    { backgroundColor: theme.colors.background },
    style,
  ];

  // Menü boşluğu alt güvenli alanı içerir; dış kaba ikinci kez uygulanmaz.
  const safeEdges = hasTabBar ? edges.filter((edge) => edge !== "bottom") : edges;

  // Provider yoksa native'de yerel SafeAreaView kendi boşluklarını ölçer.
  if (!hasProvider && Platform.OS !== "web") {
    return (
      <SafeAreaView testID={testID} edges={safeEdges as Edge[]} style={surface}>
        {body}
      </SafeAreaView>
    );
  }

  const edgeSet = new Set(safeEdges);
  return (
    <View
      testID={testID}
      style={[
        surface,
        {
          paddingTop: edgeSet.has("top") ? insets.top : 0,
          paddingBottom: edgeSet.has("bottom") ? insets.bottom : 0,
          paddingLeft: edgeSet.has("left") ? insets.left : 0,
          paddingRight: edgeSet.has("right") ? insets.right : 0,
        },
      ]}
    >
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
