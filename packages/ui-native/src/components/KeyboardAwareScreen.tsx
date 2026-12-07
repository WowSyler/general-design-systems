/**
 * KeyboardAwareScreen — form ekranları için Screen + KeyboardAvoidingView.
 * iOS'ta "padding", Android'de "height" davranışı; içerik kaydırılabilir ve
 * dokunulan alanlar klavyeyi kapatmadan çalışır (keyboardShouldPersistTaps).
 * `footer` klavyenin hemen üstünde sabit kalır (ör. "Devam" butonu).
 * Başlık/Header yüksekliği varsa `keyboardVerticalOffset` ile telafi edilir.
 *
 * `scroll={false}`: kendi ScrollView/FlatList'i olan ekranlar için yalnızca
 * KeyboardAvoidingView (flex: 1) çizilir — iç içe kaydırma olmaz; Screen'e özgü
 * prop'lar (padded, edges, maxContentWidth, scrollViewProps…) bu kipte yok sayılır.
 * Bu kipte kap tema zeminini (`colors.background`) uygular; altındaki zemin
 * (gradyan, görsel) görünsün isteniyorsa `transparent` verin (0.5.1).
 */
import * as React from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";

import { useNativeTheme } from "../theme/ThemeProvider";
import { Screen, type ScreenProps } from "./Screen";

export interface KeyboardAwareScreenProps extends ScreenProps {
  /**
   * İçerik Screen'in ScrollView'ına alınsın mı; varsayılan true. `false` iken
   * çıplak KeyboardAvoidingView çizilir (kendi listesi olan ekranlar).
   */
  scroll?: boolean;
  /** Klavye üstünde sabit alt alan. */
  footer?: React.ReactNode;
  /** Üst çubuk yüksekliği kadar ofset; varsayılan 0. */
  keyboardVerticalOffset?: number;
  /**
   * `scroll={false}` kipinde kabın tema zeminini (`colors.background`) kaldırır;
   * varsayılan false. `scroll` kipinde etkisizdir (zemin Screen'den gelir).
   */
  transparent?: boolean;
}

export function KeyboardAwareScreen({
  scroll = true,
  footer,
  keyboardVerticalOffset = 0,
  transparent = false,
  children,
  testID,
  ...screenProps
}: KeyboardAwareScreenProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const footerNode =
    footer !== undefined ? (
      <View
        style={{
          paddingHorizontal: theme.space.xl,
          paddingVertical: theme.space.md,
          backgroundColor: theme.colors.background,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.border,
        }}
      >
        {footer}
      </View>
    ) : null;
  return (
    <KeyboardAvoidingView
      testID={testID}
      style={
        scroll
          ? styles.flex
          : [styles.flex, transparent ? null : { backgroundColor: theme.colors.background }, screenProps.style]
      }
      behavior={Platform.OS === "ios" ? "padding" : Platform.OS === "android" ? "height" : undefined}
      keyboardVerticalOffset={keyboardVerticalOffset}
    >
      {scroll ? (
        <Screen
          {...screenProps}
          scroll
          scrollViewProps={{ keyboardDismissMode: "interactive", ...screenProps.scrollViewProps }}
        >
          {children}
        </Screen>
      ) : (
        children
      )}
      {footerNode}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
