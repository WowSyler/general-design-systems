/**
 * KeyboardAwareScreen — form ekranları için Screen + KeyboardAvoidingView.
 * iOS'ta "padding", Android'de "height" davranışı; içerik kaydırılabilir ve
 * dokunulan alanlar klavyeyi kapatmadan çalışır (keyboardShouldPersistTaps).
 * `footer` klavyenin hemen üstünde sabit kalır (ör. "Devam" butonu).
 * iOS'ta üst çubuk (JS başlığı, güvenli alan, uyarı şeridi) payı kendiliğinden ölçülür (0.12);
 * `keyboardVerticalOffset` yalnız ölçümü ezmek içindir ve verilirse (0 dahil) aynen kullanılır.
 *
 * `scroll={false}`: kendi ScrollView/FlatList'i olan ekranlar için yalnızca
 * KeyboardAvoidingView (flex: 1) çizilir — iç içe kaydırma olmaz; Screen'e özgü
 * prop'lar (padded, edges, maxContentWidth, scrollViewProps…) bu kipte yok sayılır.
 * Bu kipte kap tema zeminini (`colors.background`) uygular; altındaki zemin
 * (gradyan, görsel) görünsün isteniyorsa `transparent` verin (0.5.1).
 *
 * 0.6: `behavior` ile klavye davranışı ezilebilir (varsayılan iOS "padding", Android "height";
 * Android edge-to-edge / `adjustResize` kullanan uygulamada çift kaydırmayı önlemek için
 * `"none"`). `scroll={false}` kipinde `padded` ve `maxContentWidth` yalnız açıkça verilirse
 * uygulanır (Screen ile aynı boşluk ve ortalı azami genişlik); verilmezse önceki gibi çıplak kap.
 *
 * 0.7: `scrollRef`, `contentProps` ve `scrollViewProps.style` Screen'e iletilir (bkz. Screen).
 * JS yığın başlığı altında üst güvenli alan iki kez uygulanmasın diye `edges={["bottom"]}`
 * (hiçbiri: `edges={[]}`). `scroll={false}` kipinde `edges` yalnız açıkça verilirse uygulanır
 * (içerik + `footer` kabına); verilmezse önceki gibi güvenli alan boşluğu yok. Bu kipte
 * `contentProps`, `padded` / `maxContentWidth` ile oluşan iç View'a gider.
 *
 * Yüzen alt menü (`TabBarScrollProvider` içinde): `scroll` kipinde Screen ile aynı. `footer` varsa menü
 * boşluğu içeriğe değil footer'ın altına eklenir ve klavye açıkken (menü gizliyken) kalkar. `scroll={false}`
 * kipinde boşluk yalnız `tabBarSpace` açıkça verilirse (ya da `footer` varsa) uygulanır; listenizi
 * `useTabBarScroll()` / `useTabBarSpace()` ile bağlayın. Alt güvenli alan ayrıca uygulanmaz.
 */
import * as React from "react";
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { useBreakpoint } from "../hooks/useBreakpoint";
import { bottomPaddingOf } from "../internal/bottomPadding";
import type { ViewRef } from "../internal/rnTypes";
import { useHasTabBar, useTabBarValue } from "../internal/tabBarStore";
import { useHasSafeAreaProvider, useSafeInsets } from "../internal/useSafeInsets";
import { useNativeTheme } from "../theme/ThemeProvider";
import { Screen, type ScreenProps } from "./Screen";
import { useTabBarSpace } from "./TabBarScroll";

export interface KeyboardAwareScreenProps extends ScreenProps {
  /**
   * İçerik Screen'in ScrollView'ına alınsın mı; varsayılan true. `false` iken
   * çıplak KeyboardAvoidingView çizilir (kendi listesi olan ekranlar).
   */
  scroll?: boolean;
  /** Klavye üstünde sabit alt alan. */
  footer?: React.ReactNode;
  /**
   * Klavye hesabına eklenen üst pay. Verilmezse iOS'ta kabın pencere içindeki konumundan ölçülür (0.12),
   * diğer platformlarda 0'dır. Verilen değer (0 dahil) aynen kullanılır.
   */
  keyboardVerticalOffset?: number;
  /**
   * `scroll={false}` kipinde kabın tema zeminini (`colors.background`) kaldırır;
   * varsayılan false. `scroll` kipinde etkisizdir (zemin Screen'den gelir).
   */
  transparent?: boolean;
  /**
   * Klavye kaçınma davranışı (0.6). Varsayılan platformdan: iOS "padding", Android "height",
   * diğerleri yok. `"none"` kaçınmayı kapatır (ör. Android `softwareKeyboardLayoutMode: "resize"`).
   */
  behavior?: "padding" | "height" | "position" | "none";
}

/**
 * `KeyboardAvoidingView` klavyeyle örtüşmeyi kendi `onLayout` konumundan hesaplar; o konum pencereye değil üst
 * görünüme göredir. Aradaki fark (üst çubuk) her yerleşimde (ilk çizim, döndürme, açılan şerit) ölçülür. Modal ve
 * sayfa geçişinde ilk ölçüm animasyonun ortasına denk gelebileceği için klavye çerçevesi değişirken bir kez daha denenir.
 */
function useMeasuredKeyboardOffset(enabled: boolean) {
  const ref = React.useRef<React.ElementRef<typeof KeyboardAvoidingView>>(null);
  const layoutY = React.useRef<number | null>(null);
  const [offset, setOffset] = React.useState(0);

  const measure = React.useCallback(() => {
    // Kök görünüm sınıfın `viewRef` alanındadır (RN 0.76–0.88; testle korunur). Bulunamazsa pay 0 kalır.
    const root = (ref.current as unknown as { viewRef?: { current: ViewRef | null } } | null)?.viewRef?.current;
    root?.measureInWindow((_x, windowY) => {
      if (layoutY.current === null || !Number.isFinite(windowY)) return;
      setOffset(Math.max(0, windowY - layoutY.current));
    });
  }, []);

  const onLayout = React.useCallback(
    (event: LayoutChangeEvent) => {
      layoutY.current = event.nativeEvent.layout.y;
      measure();
    },
    [measure],
  );

  React.useEffect(() => {
    if (!enabled) return undefined;
    // `keyboardWillShow`'dan önce gelir (RN kaynağındaki not). KeyboardAvoidingView payı yalnız o olayda okur: ölçüm
    // yetişmezse yeni pay bir sonraki klavye olayında geçerli olur.
    const subscription = Keyboard.addListener("keyboardWillChangeFrame", measure);
    return () => subscription.remove();
  }, [enabled, measure]);

  return enabled ? { ref, onLayout, keyboardVerticalOffset: offset } : null;
}

export function KeyboardAwareScreen({
  scroll = true,
  footer,
  keyboardVerticalOffset,
  transparent = false,
  behavior,
  children,
  testID,
  ...screenProps
}: KeyboardAwareScreenProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const { isTablet } = useBreakpoint();
  const insets = useSafeInsets();
  const hasSafeAreaProvider = useHasSafeAreaProvider();
  const platformBehavior =
    Platform.OS === "ios" ? "padding" : Platform.OS === "android" ? "height" : undefined;
  const resolvedBehavior = behavior === "none" ? undefined : (behavior ?? platformBehavior);
  const measured = useMeasuredKeyboardOffset(
    Platform.OS === "ios" && resolvedBehavior !== undefined && keyboardVerticalOffset === undefined,
  );
  // scroll={false} (0.6): Screen'in boşluk / azami genişlik ayarları yalnız açıkça verilince.
  const bareContentStyle: ViewStyle[] = [];
  if (!scroll && screenProps.padded === true) {
    bareContentStyle.push({ padding: isTablet ? theme.space.xxl : theme.space.xl, rowGap: theme.space.lg });
  }
  if (!scroll && typeof screenProps.maxContentWidth === "number") {
    bareContentStyle.push({ width: "100%", maxWidth: screenProps.maxContentWidth, alignSelf: "center" });
  }
  // Yüzen alt menü: alttaki öğe (footer, yoksa içerik) menü boşluğunu alır.
  const hasTabBar = useHasTabBar();
  const { tabBarSpace } = screenProps;
  const menuSpace = useTabBarSpace(typeof tabBarSpace === "object" ? tabBarSpace : undefined);
  const keyboardVisible = useTabBarValue((store) => store.isKeyboardVisible(), false);
  const hasFooter = footer !== undefined;
  const footerSpace = hasTabBar && hasFooter && tabBarSpace !== false && !keyboardVisible ? menuSpace : 0;
  if (!scroll && hasTabBar && !hasFooter && tabBarSpace !== undefined && tabBarSpace !== false) {
    bareContentStyle.push({ paddingBottom: bottomPaddingOf(bareContentStyle) + menuSpace });
  }
  const footerNode =
    footer !== undefined ? (
      <View
        style={{
          paddingHorizontal: theme.space.xl,
          paddingVertical: theme.space.md,
          ...(footerSpace > 0 ? { paddingBottom: theme.space.md + footerSpace } : null),
          backgroundColor: theme.colors.background,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.border,
        }}
      >
        {footer}
      </View>
    ) : null;
  // scroll={false} (0.7): güvenli alan kenarları yalnız açıkça verilince (içerik + footer kabına).
  const bareEdges = !scroll && screenProps.edges !== undefined ? new Set(screenProps.edges) : null;
  // Menü boşluğu alt güvenli alanı içerir (Screen ile aynı).
  if (hasTabBar) bareEdges?.delete("bottom");
  const nativeSafeArea = bareEdges !== null && !hasSafeAreaProvider && Platform.OS !== "web";
  const bareEdgeStyle: ViewStyle | null =
    bareEdges !== null && !nativeSafeArea
      ? {
          paddingTop: bareEdges.has("top") ? insets.top : 0,
          paddingBottom: bareEdges.has("bottom") ? insets.bottom : 0,
          paddingLeft: bareEdges.has("left") ? insets.left : 0,
          paddingRight: bareEdges.has("right") ? insets.right : 0,
        }
      : null;
  const content = scroll ? (
    <Screen
      {...screenProps}
      scroll
      tabBarSpace={hasFooter ? false : tabBarSpace}
      scrollViewProps={{ keyboardDismissMode: "interactive", ...screenProps.scrollViewProps }}
    >
      {children}
    </Screen>
  ) : bareContentStyle.length > 0 ? (
    <View {...screenProps.contentProps} style={[styles.flex, ...bareContentStyle]}>
      {children}
    </View>
  ) : (
    children
  );
  return (
    <KeyboardAvoidingView
      testID={testID}
      style={
        scroll
          ? styles.flex
          : [
              styles.flex,
              transparent ? null : { backgroundColor: theme.colors.background },
              screenProps.style,
              bareEdgeStyle,
            ]
      }
      behavior={resolvedBehavior}
      keyboardVerticalOffset={keyboardVerticalOffset ?? 0}
      {...measured}
    >
      {nativeSafeArea ? (
        // Provider yoksa native'de yerel SafeAreaView kendi boşluklarını ölçer (Screen ile aynı).
        <SafeAreaView edges={[...(bareEdges ?? [])] as Edge[]} style={styles.flex}>
          {content}
          {footerNode}
        </SafeAreaView>
      ) : (
        <>
          {content}
          {footerNode}
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
