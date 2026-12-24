/**
 * AdaptiveModal — telefonda alttan açılan sayfa (bottom sheet), tablette ekranın
 * ortasında kart olarak sunulan ortak modal kabuğu. Sheet, Select, ConfirmDialog
 * ve DatePicker bu kabuğu paylaşır.
 *
 * presentation: "auto" (varsayılan — cihaz sınıfına göre), "sheet" ya da "center".
 *
 * Snap modu (yalnızca `snapPoints` verilince, sheet sunumunda): panel en büyük
 * snap yüksekliğinde çizilir ve translateY ile (native driver) snap'ler arasında
 * kayar. Tutamaç + başlık alanı sürüklenir (içerik kaydırması çakışmaz);
 * aşağı fırlatma/sürükleme `dragToDismiss` ile kapatır. Tutamaç erişilebilir bir
 * düğmedir: basınca sıradaki snap'e geçer.
 *
 * Erişilebilirlik (0.5.1): `accessibilityViewIsModal` scrim + paneli saran kaptadır;
 * böylece VoiceOver scrim'i ("Kapat" düğmesi, `closeLabel`) okur ve kapatma yolu
 * bulunur. iOS kaçış hareketi (iki parmak Z) `onAccessibilityEscape` ile kapatır.
 * `dismissable=false` iken scrim erişilebilirlik ağacından gizlenir ve kaçış etkisizdir.
 * 0.5.2: iç panelde `aria-modal` da yok (iOS'ta accessibilityViewIsModal'a eşlenip kardeş
 * scrim'i yine gizliyordu); panel `role="dialog"` + başlık etiketini korur.
 */
import * as React from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { ABSOLUTE_FILL } from "./absoluteFill";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { useHaptics } from "../components/Haptics";
import { useBreakpoint } from "../hooks/useBreakpoint";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { useNativeTheme } from "../theme/ThemeProvider";
import { SCRIM } from "./color";
import { shadowStyle } from "./shadow";
import { DsText } from "./DsText";
import {
  clampSnapIndex,
  resolveSnapPoints,
  resolveSnapRelease,
  type SnapPoint,
} from "./sheetSnap";
import { TabBarStoreContext } from "./tabBarStore";
import { touchOverhang } from "./touch";
import { USE_NATIVE_DRIVER, useReducedMotion } from "./useReducedMotion";
import { useSafeInsets } from "./useSafeInsets";

export type ModalPresentation = "auto" | "sheet" | "center";
export type { SnapPoint } from "./sheetSnap";

/**
 * Modal animasyonu: hareketi azalt açıkken yok. Web'de (react-native-web)
 * de yok — RNW, animasyon bitene kadar dialog rolünü, odak tuzağını ve Escape
 * ile kapatmayı etkinleştirmez; önizlemede erişilebilirlik anında doğru olur.
 */
export function modalAnimation(
  preferred: "slide" | "fade",
  reducedMotion: boolean,
): "slide" | "fade" | "none" {
  return reducedMotion || Platform.OS === "web" ? "none" : preferred;
}

export interface AdaptiveModalProps {
  visible: boolean;
  onClose: () => void;
  /** Scrim ve geri tuşu kapatabilir mi; varsayılan true. */
  dismissable?: boolean;
  presentation?: ModalPresentation;
  /** Panel başlığı (header olarak seslendirilir). */
  title?: string;
  /** Ortalanmış sunumda kartın azami genişliği; varsayılan 480. */
  maxWidth?: number;
  /** Sheet sunumunda tutma çubuğu gösterilsin mi; varsayılan true. */
  showHandle?: boolean;
  /** Panelin iç boşluğu uygulanmasın (liste içeren paneller kendi boşluğunu yönetir). */
  flush?: boolean;
  panelStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /** Başlığın yanında (sonda) gösterilen öğe (ör. sayaç rozeti). */
  headerRight?: React.ReactNode;
  /**
   * Sheet snap noktaları (artan sırada), ör. ["40%", "90%"] ya da [320, 640].
   * Verilince panel sürüklenebilir; verilmezse davranış eskisi gibidir.
   * Ortalanmış (tablet) sunumda yok sayılır.
   */
  snapPoints?: ReadonlyArray<SnapPoint>;
  /** Denetimli snap indeksi. */
  snapPoint?: number;
  /** Açılıştaki snap indeksi (denetimsiz); varsayılan 0. */
  defaultSnapPoint?: number;
  /** Snap değiştiğinde (sürükleme / tutamaç / denetimli değer dışı). */
  onSnapPointChange?: (index: number) => void;
  /** Aşağı sürükleyerek kapatma (snap modunda); varsayılan true (dismissable ile birlikte). */
  dragToDismiss?: boolean;
  /** Klavye açılınca paneli yukarı it; varsayılan snapPoints varsa true. */
  avoidKeyboard?: boolean;
  /** Kök öğenin test kimliği. */
  testID?: string;
  /** Scrim (kapatma) düğmesinin erişilebilir adı; varsayılan sözlükten (`adaptiveModal.close`). */
  closeLabel?: string;
}

export function useResolvedPresentation(
  presentation: ModalPresentation,
): "sheet" | "center" {
  const { isTablet } = useBreakpoint();
  if (presentation === "auto") return isTablet ? "center" : "sheet";
  return presentation;
}

export function AdaptiveModal({
  visible,
  onClose,
  dismissable = true,
  presentation = "auto",
  title,
  maxWidth = 480,
  showHandle = true,
  flush = false,
  panelStyle,
  children,
  headerRight,
  snapPoints,
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
  dragToDismiss = true,
  avoidKeyboard,
  testID,
  closeLabel,
}: AdaptiveModalProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const insets = useSafeInsets();
  const mode = useResolvedPresentation(presentation);
  const reducedMotion = useReducedMotion();
  const isSheet = mode === "sheet";
  const hasSnaps = snapPoints !== undefined && snapPoints.length > 0;
  const snapMode = isSheet && hasSnaps;
  const keyboard = avoidKeyboard ?? hasSnaps;

  const handleDismiss = React.useCallback(() => {
    if (dismissable) onClose();
  }, [dismissable, onClose]);

  const padding = flush ? 0 : theme.space.lg;
  const withRight = headerRight !== undefined && headerRight !== null;

  const titleNode =
    title !== undefined ? (
      <DsText
        role="heading"
        style={{
          fontSize: theme.fontSize["lg"] ?? 18,
          lineHeight: 24,
          fontWeight: "600",
          color: theme.colors.cardForeground,
          marginBottom: theme.space.md,
          paddingHorizontal: flush ? theme.space.lg : 0,
          ...(withRight ? { flexShrink: 1 } : null),
        }}
      >
        {title}
      </DsText>
    ) : null;

  const header = withRight ? (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        columnGap: theme.space.sm,
        paddingEnd: flush ? theme.space.lg : 0,
      }}
    >
      {titleNode ?? <View />}
      {headerRight}
    </View>
  ) : (
    titleNode
  );

  const panelBase: ViewStyle[] = [
    {
      backgroundColor: theme.colors.card,
      borderColor: theme.colors.border,
      borderWidth: StyleSheet.hairlineWidth,
      paddingTop: flush ? theme.space.md : padding,
      paddingHorizontal: padding,
    },
    shadowStyle({ color: theme.colors.shadowColor, opacity: 0.18, radius: 24, offsetY: 8, elevation: 8 }),
  ];

  const containerStyle: StyleProp<ViewStyle> = [
    styles.container,
    isSheet
      ? styles.sheetContainer
      : [styles.centerContainer, { padding: theme.space.xl }],
  ];

  const content = (
    <>
      <Pressable
        testID="ds-modal-scrim"
        role="button"
        aria-label={closeLabel ?? m.adaptiveModal.close}
        disabled={!dismissable}
        // Kapatamayan scrim ekran okuyucuya sunulmaz (işlevsiz düğme).
        accessibilityElementsHidden={!dismissable}
        importantForAccessibility={dismissable ? "auto" : "no-hide-descendants"}
        style={styles.backdrop}
        onPress={handleDismiss}
      />
      {snapMode ? (
        <SnapPanel
          visible={visible}
          title={title}
          panelBase={panelBase}
          panelStyle={panelStyle}
          paddingBottom={(flush ? theme.space.sm : padding) + insets.bottom}
          topInset={insets.top}
          snapPoints={snapPoints}
          snapPoint={snapPoint}
          defaultSnapPoint={defaultSnapPoint}
          onSnapPointChange={onSnapPointChange}
          dragToDismiss={dragToDismiss && dismissable}
          onDismiss={onClose}
          onEscape={handleDismiss}
          showHandle={showHandle}
          header={header}
        >
          {/* Modal yüzen alt menünün altında değildir: içindeki ekran ve listeler ona bağlanmaz. */}
          <TabBarStoreContext.Provider value={null}>{children}</TabBarStoreContext.Provider>
        </SnapPanel>
      ) : (
        <View
          role="dialog"
          // aria-modal YOK (0.5.2): iOS'ta accessibilityViewIsModal'a eşlenir ve kardeş scrim'i
          // VoiceOver'dan gizler. Modal kapsam dıştaki kaptadır (scrim + panel).
          aria-label={title}
          onAccessibilityEscape={handleDismiss}
          style={[
            ...panelBase,
            isSheet
              ? {
                  borderTopStartRadius: theme.radius.xl,
                  borderTopEndRadius: theme.radius.xl,
                  paddingBottom: (flush ? theme.space.sm : padding) + insets.bottom,
                  maxHeight: "92%",
                }
              : {
                  borderRadius: theme.radius.xl,
                  paddingBottom: flush ? theme.space.sm : padding,
                  width: "100%",
                  maxWidth,
                  maxHeight: "85%",
                },
            panelStyle,
          ]}
        >
          {isSheet && showHandle ? (
            <View
              style={[
                styles.handle,
                {
                  backgroundColor: theme.colors.border,
                  borderRadius: theme.radius.pill,
                  marginBottom: theme.space.md,
                },
              ]}
            />
          ) : null}
          {header}
          <TabBarStoreContext.Provider value={null}>{children}</TabBarStoreContext.Provider>
        </View>
      )}
    </>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType={modalAnimation(isSheet ? "slide" : "fade", reducedMotion)}
      onRequestClose={handleDismiss}
      supportedOrientations={["portrait", "landscape"]}
    >
      {keyboard ? (
        <KeyboardAvoidingView
          testID={testID}
          accessibilityViewIsModal
          onAccessibilityEscape={handleDismiss}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={containerStyle}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        <View testID={testID} accessibilityViewIsModal onAccessibilityEscape={handleDismiss} style={containerStyle}>
          {content}
        </View>
      )}
    </Modal>
  );
}

interface SnapPanelProps {
  visible: boolean;
  title?: string;
  panelBase: ViewStyle[];
  panelStyle?: StyleProp<ViewStyle>;
  paddingBottom: number;
  topInset: number;
  snapPoints: ReadonlyArray<SnapPoint>;
  snapPoint?: number;
  defaultSnapPoint?: number;
  onSnapPointChange?: (index: number) => void;
  dragToDismiss: boolean;
  onDismiss: () => void;
  /** Erişilebilirlik kaçışı (dismissable'a saygılı). */
  onEscape: () => void;
  showHandle: boolean;
  header: React.ReactNode;
  children?: React.ReactNode;
}

function SnapPanel({
  visible,
  title,
  panelBase,
  panelStyle,
  paddingBottom,
  topInset,
  snapPoints,
  snapPoint,
  defaultSnapPoint,
  onSnapPointChange,
  dragToDismiss,
  onDismiss,
  onEscape,
  showHandle,
  header,
  children,
}: SnapPanelProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const haptic = useHaptics();
  const reducedMotion = useReducedMotion();
  const { height: windowHeight } = useWindowDimensions();

  const heights = React.useMemo(
    () => resolveSnapPoints(snapPoints, windowHeight, Math.max(0, windowHeight - topInset)),
    // snapPoints dizi kimliği her render'da değişebilir; içerik anahtarı yeterli.
    [snapPoints.join("|"), windowHeight, topInset],
  );
  const maxH = Math.max(...heights);
  const count = heights.length;
  const controlled = snapPoint !== undefined;
  const [internal, setInternal] = React.useState(() => clampSnapIndex(defaultSnapPoint, count));
  const index = clampSnapIndex(controlled ? snapPoint : internal, count);
  const offsetFor = React.useCallback((i: number) => maxH - (heights[clampSnapIndex(i, count)] ?? maxH), [maxH, heights, count]);

  const translateY = React.useRef(new Animated.Value(offsetFor(index))).current;
  const current = React.useRef(offsetFor(index));
  // Görünmeyen alt kısım (içerik/alt bilgi görünür alana sığsın diye alt boşluk).
  const [hidden, setHidden] = React.useState(offsetFor(index));

  const animateTo = React.useCallback(
    (to: number, done?: () => void) => {
      const from = current.current;
      current.current = to;
      // Büyürken boşluğu önce, küçülürken animasyon sonunda ayarla.
      if (to < from) setHidden(to);
      const finish = () => {
        setHidden(to);
        done?.();
      };
      if (reducedMotion) {
        translateY.setValue(to);
        finish();
        return;
      }
      Animated.spring(translateY, {
        toValue: to,
        damping: 24,
        stiffness: 260,
        mass: 0.9,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start(({ finished }) => {
        if (finished) finish();
      });
    },
    [reducedMotion, translateY],
  );

  const selectIndex = React.useCallback(
    (next: number) => {
      const i = clampSnapIndex(next, count);
      if (!controlled) setInternal(i);
      if (i !== index) {
        haptic("selection");
        onSnapPointChange?.(i);
      }
      animateTo(offsetFor(i));
    },
    [count, controlled, index, haptic, onSnapPointChange, animateTo, offsetFor],
  );

  // Dış (denetimli) değer, snap listesi ya da pencere değişince hizala.
  React.useEffect(() => {
    animateTo(offsetFor(index));
  }, [index, offsetFor, animateTo]);

  // Her açılışta denetimsiz snap'i varsayılana döndür.
  const wasVisible = React.useRef(visible);
  React.useEffect(() => {
    if (visible && !wasVisible.current) {
      const start = clampSnapIndex(controlled ? snapPoint : defaultSnapPoint, count);
      if (!controlled) setInternal(start);
      current.current = offsetFor(start);
      translateY.setValue(current.current);
      setHidden(current.current);
    }
    wasVisible.current = visible;
  }, [visible, controlled, snapPoint, defaultSnapPoint, count, offsetFor, translateY]);

  const dragStart = React.useRef(0);
  const responder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderGrant: () => {
          translateY.stopAnimation();
          dragStart.current = current.current;
        },
        onPanResponderMove: (_e, g) => {
          // Yukarı: en büyük snap'te dur (hafif direnç); aşağı: serbest.
          let next = dragStart.current + g.dy;
          if (next < 0) next = next / 4;
          if (!dragToDismiss) next = Math.min(next, offsetFor(0) + 24);
          translateY.setValue(next);
          current.current = next;
        },
        onPanResponderRelease: (_e, g) => {
          const visibleHeight = maxH - (dragStart.current + g.dy);
          const result = resolveSnapRelease({ heights, height: visibleHeight, velocityY: g.vy, dismissable: dragToDismiss });
          if (result.type === "dismiss") {
            animateTo(maxH + paddingBottom, onDismiss);
            return;
          }
          selectIndex(result.index);
        },
        onPanResponderTerminate: () => animateTo(offsetFor(index)),
      }),
    [translateY, dragToDismiss, offsetFor, maxH, heights, animateTo, paddingBottom, onDismiss, selectIndex, index],
  );

  const cycle = () => selectIndex(count > 1 ? (index + 1) % count : index);

  return (
    <Animated.View
      role="dialog"
      // aria-modal YOK (0.5.2) — modal kapsam dıştaki kaptadır; bkz. AdaptiveModal paneli.
      aria-label={title}
      onAccessibilityEscape={onEscape}
      style={[
        ...panelBase,
        {
          borderTopStartRadius: theme.radius.xl,
          borderTopEndRadius: theme.radius.xl,
          paddingBottom,
          height: maxH,
          transform: [{ translateY }],
        },
        panelStyle,
      ]}
    >
      <View {...responder.panHandlers} testID="ds-sheet-drag-area">
        {showHandle ? (
          <Pressable
            role="button"
            aria-label={m.sheet.resize}
            onPress={cycle}
            style={{
              alignSelf: "stretch",
              alignItems: "center",
              justifyContent: "center",
              height: MIN_TOUCH_TARGET,
              marginTop: -touchOverhang(4),
              marginBottom: theme.space.md - touchOverhang(4),
            }}
          >
            <View
              style={[
                styles.handle,
                { backgroundColor: theme.colors.border, borderRadius: theme.radius.pill },
              ]}
            />
          </Pressable>
        ) : null}
        {header}
      </View>
      <View style={{ flex: 1, paddingBottom: hidden }}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sheetContainer: {
    justifyContent: "flex-end",
  },
  centerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    ...ABSOLUTE_FILL,
    // Scrim — tasarım kuralı gereği tek istisna: rgba arka plan karartması.
    backgroundColor: SCRIM,
  },
  handle: {
    width: 36,
    height: 4,
    alignSelf: "center",
  },
});
