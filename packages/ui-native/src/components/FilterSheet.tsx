/**
 * FilterSheet — filtre paneli deseni: başlık (+ etkin filtre sayısı rozeti),
 * kaydırılabilir gövde ve sabit alt bilgi (Temizle / Uygula (n)). Sheet'in
 * tüm sunum ve snap özelliklerini kullanır; uzun filtre listeleri için
 * `snapPoints={["60%", "90%"]}` önerilir. "Temizle" etkin filtre yokken pasiftir.
 */
import * as React from "react";
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { AdaptiveModal, type ModalPresentation, type SnapPoint } from "../internal/AdaptiveModal";
import { useNativeTheme } from "../theme/ThemeProvider";
import { Badge } from "./Badge";
import { Button } from "./Button";

export interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  /** Başlık; varsayılan sözlükten ("Filtrele"). */
  title?: string;
  /** Etkin filtre sayısı — başlık rozetinde ve Uygula düğmesinde gösterilir. */
  activeCount?: number;
  /** Tüm filtreleri temizler; verilmezse Temizle düğmesi gösterilmez. */
  onClear?: () => void;
  /** Filtreleri uygular (genellikle ardından onClose). */
  onApply: () => void;
  clearLabel?: string;
  /** Uygula metni; verilmezse "Uygula" / "Uygula (n)". */
  applyLabel?: string;
  /** Uygula düğmesi yükleniyor (ör. sonuç sayısı hesaplanıyor). */
  applyLoading?: boolean;
  presentation?: ModalPresentation;
  snapPoints?: ReadonlyArray<SnapPoint>;
  defaultSnapPoint?: number;
  snapPoint?: number;
  onSnapPointChange?: (index: number) => void;
  /** Gövde (ScrollView içerik kabı) stili. */
  contentContainerStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function FilterSheet({
  visible,
  onClose,
  title,
  activeCount = 0,
  onClear,
  onApply,
  clearLabel,
  applyLabel,
  applyLoading = false,
  presentation = "auto",
  snapPoints,
  defaultSnapPoint,
  snapPoint,
  onSnapPointChange,
  contentContainerStyle,
  children,
  testID,
}: FilterSheetProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const snap = snapPoints !== undefined && snapPoints.length > 0;
  const count = Math.max(0, Math.round(activeCount));

  return (
    <AdaptiveModal testID={testID}
      visible={visible}
      onClose={onClose}
      title={title ?? m.filterSheet.title}
      presentation={presentation}
      maxWidth={520}
      flush
      snapPoints={snapPoints}
      defaultSnapPoint={defaultSnapPoint}
      snapPoint={snapPoint}
      onSnapPointChange={onSnapPointChange}
      headerRight={
        count > 0 ? (
          <Badge label={String(count)} soft />
        ) : undefined
      }
    >
      <View style={snap ? styles.fill : styles.shrink}>
        <ScrollView
          style={snap ? styles.fill : styles.shrink}
          contentContainerStyle={[{ paddingHorizontal: theme.space.lg, paddingBottom: theme.space.lg, rowGap: theme.space.lg }, contentContainerStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        <View
          style={{
            flexDirection: "row",
            columnGap: theme.space.sm,
            paddingHorizontal: theme.space.lg,
            paddingTop: theme.space.md,
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: theme.colors.border,
          }}
        >
          {onClear !== undefined ? (
            <Button title={clearLabel ?? m.filterSheet.clear} variant="outline" disabled={count === 0} onPress={onClear} />
          ) : null}
          <Button
            title={applyLabel ?? (count > 0 ? m.filterSheet.applyCount(count) : m.filterSheet.apply)}
            loading={applyLoading}
            onPress={onApply}
            style={styles.fill}
            fullWidth
          />
        </View>
      </View>
    </AdaptiveModal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexGrow: 0, flexShrink: 1 },
});
