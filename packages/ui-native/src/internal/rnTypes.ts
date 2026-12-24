/**
 * RN sürümünden bağımsız tip takma adları (yalnız tip; çalışma zamanı kodu yok).
 *
 * RN 0.87+ katı tiplerinde `View`, `Text`, `TextInput`, `ScrollView` artık sınıf değil bileşen
 * fonksiyonudur: `useRef<TextInput>` örneği değil fonksiyonu gösterir. Bazı olay tipleri
 * (`ImageLoadEventData`…) ve `StyleSheet.NamedStyles` da kökten dışa aktarılmaz.
 *
 * Buradaki tipler, 0.76'dan beri var olan DEĞERLERDEN ve prop'lardan türetilir; eski sürümlerde
 * birebir aynı tipe (ör. `TextInput` sınıfı) çözülür. Yalnız yeni sürümde bulunan bir ad
 * (`TextInputInstance`, `ImageLoadEvent`) kullanılmaz: paket kaynağı tüketicide de derlenir.
 *
 * `forwardRef` bileşenlerinin tipi açıkça yazılır; çıkarıma bırakılırsa .d.ts RN'in iç yoluna
 * (`react-native/types_generated/…`) bağlanır.
 */
import type * as React from "react";
import type {
  Animated,
  ImageProps as RNImageProps,
  ImageStyle,
  ScrollView,
  ScrollViewProps,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

/** Ref'in gösterdiği örnek (`ElementRef`: @types/react 18.0'dan beri var). */
export type ViewRef = React.ElementRef<typeof View>;
export type TextRef = React.ElementRef<typeof Text>;
export type TextInputRef = React.ElementRef<typeof TextInput>;
export type ScrollViewRef = React.ElementRef<typeof ScrollView>;

export type ImageLoadEvt = Parameters<NonNullable<RNImageProps["onLoad"]>>[0];
export type ImageErrorEvt = Parameters<NonNullable<RNImageProps["onError"]>>[0];
export type KeyPressEvt = Parameters<NonNullable<TextInputProps["onKeyPress"]>>[0];
export type ScrollEvt = Parameters<NonNullable<ScrollViewProps["onScroll"]>>[0];
export type ContentSizeEvt = Parameters<NonNullable<TextInputProps["onContentSizeChange"]>>[0];

/** `StyleSheet.NamedStyles` ile aynı tanım. */
export type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/** `Animated.WithAnimatedObject<ViewStyle>` ile aynı tanım. */
export type AnimatedViewStyle = { [K in keyof ViewStyle]: Animated.WithAnimatedValue<ViewStyle[K]> };
