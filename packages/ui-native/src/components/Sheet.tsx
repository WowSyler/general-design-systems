/**
 * Sheet — alt sayfa (bottom sheet). Telefonda alttan kayarak açılır (üst köşeleri
 * radius.xl, tutma çubuğu, alt güvenli alan boşluğu); tablette varsayılan olarak
 * ekranın ortasında kart şeklinde sunulur (`presentation="auto"`). Scrim'e basınca
 * ya da geri tuşunda kapanır (`dismissable=false` ile kapatılamaz).
 *
 * Snap noktaları (Faz 5a): `snapPoints={["40%", "90%"]}` ile panel tutamaçtan
 * sürüklenir ve snap'lere oturur; `defaultSnapPoint` / `snapPoint` +
 * `onSnapPointChange` (indeks) ile denetlenir, aşağı sürükleyince kapanır
 * (`dragToDismiss`), klavye açılınca yukarı itilir (`avoidKeyboard`).
 * `snapPoints` verilmezse davranış eskisiyle birebir aynıdır.
 */
import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";

import {
  AdaptiveModal,
  type ModalPresentation,
  type SnapPoint,
} from "../internal/AdaptiveModal";

export type SheetPresentation = ModalPresentation;
export type SheetSnapPoint = SnapPoint;

export interface SheetProps {
  /** Sayfa görünür mü. */
  visible: boolean;
  /** Scrim'e basıldığında / geri tuşunda çağrılır. */
  onClose: () => void;
  /** Opsiyonel başlık. */
  title?: string;
  /** "auto" (telefon: alt sayfa, tablet: ortada kart), "sheet" ya da "center". */
  presentation?: SheetPresentation;
  /** Scrim/geri tuşu kapatabilir mi; varsayılan true. */
  dismissable?: boolean;
  /** Tablette ortalanmış kartın azami genişliği; varsayılan 520. */
  maxWidth?: number;
  /** Panel stili. */
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /** Snap noktaları (artan), ör. ["40%", "90%"] ya da piksel. */
  snapPoints?: ReadonlyArray<SheetSnapPoint>;
  /** Denetimli snap indeksi. */
  snapPoint?: number;
  /** Açılış snap indeksi; varsayılan 0. */
  defaultSnapPoint?: number;
  onSnapPointChange?: (index: number) => void;
  /** Aşağı sürükleyerek kapatma (snap modunda); varsayılan true. */
  dragToDismiss?: boolean;
  /** Klavyeden kaçınma; varsayılan snapPoints varsa true. */
  avoidKeyboard?: boolean;
  /** Başlığın sonunda gösterilen öğe. */
  headerRight?: React.ReactNode;
  /** Panel iç boşluğunu kaldırır (liste içeren paneller). */
  flush?: boolean;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function Sheet({
  visible,
  onClose,
  title,
  presentation = "auto",
  dismissable = true,
  maxWidth = 520,
  style,
  children,
  snapPoints,
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
  dragToDismiss,
  avoidKeyboard,
  headerRight,
  flush,
  testID,
}: SheetProps): React.JSX.Element {
  return (
    <AdaptiveModal testID={testID}
      visible={visible}
      onClose={onClose}
      title={title}
      presentation={presentation}
      dismissable={dismissable}
      maxWidth={maxWidth}
      panelStyle={style}
      snapPoints={snapPoints}
      snapPoint={snapPoint}
      defaultSnapPoint={defaultSnapPoint}
      onSnapPointChange={onSnapPointChange}
      dragToDismiss={dragToDismiss}
      avoidKeyboard={avoidKeyboard}
      headerRight={headerRight}
      flush={flush}
    >
      {children}
    </AdaptiveModal>
  );
}
