/**
 * Tooltip (native) — dokunma (varsayılan) ya da basılı tutma ile açılan kısa
 * açıklama balonu. Çapa öğesi `measureInWindow` ile ölçülür; balon şeffaf bir
 * Modal içinde çapanın üstünde/altında ortalanır ve ekran kenarına sıkıştırılır.
 * - `duration` ms sonra kendiliğinden kapanır (0 = kapanmaz); dışarı dokunmak,
 *   geri tuşu ve balona dokunmak da kapatır.
 * - Sözleşme: `open` + `defaultOpen` + `onOpenChange`.
 * - Erişilebilirlik: içerik çapanın `accessibilityHint`'i olarak da verilir —
 *   ekran okuyucu balonu görmeden açıklamayı okur; açılınca içerik duyurulur.
 * - Hover yoktur (dokunmatik); web'deki Tooltip'in native karşılığıdır.
 * - Çapa kendisi düğmedir (en az 44×44 dokunma kutusu): çocuk olarak etkileşimli
 *   öğe (IconButton, Button) VERMEYİN — iç içe düğme ekran okuyucuda erişilemez;
 *   ikon/metin verin ve `accessibilityLabel` ile adlandırın.
 */
import * as React from "react";
import {
  AccessibilityInfo,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { DsText } from "../internal/DsText";
import type { ViewRef } from "../internal/rnTypes";
import { shadowStyle } from "../internal/shadow";
import { useControllableState } from "../internal/useControllableState";
import { useReducedMotion } from "../internal/useReducedMotion";
import { modalAnimation } from "../internal/AdaptiveModal";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";

export type TooltipTrigger = "press" | "longPress";
export type TooltipPlacement = "top" | "bottom";

export interface TooltipProps {
  /** Balon metni. */
  content: string;
  /** Çapa öğesi. */
  children: React.ReactNode;
  /** "press" (varsayılan) ya da "longPress". */
  trigger?: TooltipTrigger;
  placement?: TooltipPlacement;
  /** Otomatik kapanma süresi (ms); 0 = kapanmaz. Varsayılan 3000. */
  duration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Çapanın erişilebilir adı (çocuk metin değilse verin). */
  accessibilityLabel?: string;
  /** Balonun en fazla genişliği; varsayılan 260. */
  maxWidth?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const GAP = 8;
const EDGE = 8;

export function Tooltip({
  content,
  children,
  trigger = "press",
  placement = "top",
  duration = 3000,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  accessibilityLabel,
  maxWidth = 260,
  disabled = false,
  style,
  testID,
}: TooltipProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useControllableState<boolean>({ value: openProp, defaultValue: defaultOpen, onValueChange: onOpenChange });
  const anchorRef = React.useRef<ViewRef>(null);
  const [anchor, setAnchor] = React.useState<Rect | null>(null);
  const [bubble, setBubble] = React.useState({ w: 0, h: 0 });

  // Açılınca çapayı ölç ve içeriği duyur.
  React.useEffect(() => {
    if (!open) return;
    const node = anchorRef.current as (ViewRef & { measureInWindow?: ViewRef["measureInWindow"] }) | null;
    node?.measureInWindow?.((x, y, width, height) => {
      setAnchor({ x, y, width, height });
    });
    AccessibilityInfo.announceForAccessibility?.(content);
  }, [open, content]);

  // Otomatik kapanma.
  React.useEffect(() => {
    if (!open || duration <= 0) return;
    const t = setTimeout(() => setOpen(false), duration);
    return () => clearTimeout(t);
  }, [open, duration, setOpen]);

  const toggle = () => setOpen((prev) => !prev);
  const close = () => setOpen(false);

  const win = Dimensions.get("window");
  const a = anchor ?? { x: 0, y: 0, width: 0, height: 0 };
  const width = bubble.w;
  let left = a.x + a.width / 2 - width / 2;
  left = Math.max(EDGE, Math.min(win.width - width - EDGE, left));
  // Üstte yer yoksa alta geç (ve tersi).
  const fitsTop = a.y - bubble.h - GAP >= EDGE;
  const fitsBottom = a.y + a.height + bubble.h + GAP <= win.height - EDGE;
  const below = placement === "bottom" ? fitsBottom || !fitsTop : !fitsTop && fitsBottom;
  const top = below ? a.y + a.height + GAP : a.y - bubble.h - GAP;
  const e = theme.elevation["3"].native;

  return (
    <View ref={anchorRef} collapsable={false} style={[styles.anchor, style]} testID={testID}>
      <Pressable
        role="button"
        aria-label={accessibilityLabel}
        accessibilityHint={content}
        aria-expanded={open}
        disabled={disabled}
        onPress={trigger === "press" ? toggle : undefined}
        onLongPress={trigger === "longPress" ? () => setOpen(true) : undefined}
        style={styles.target}
      >
        {children}
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType={modalAnimation("fade", reducedMotion)}
        onRequestClose={close}
        statusBarTranslucent
        supportedOrientations={["portrait", "landscape"]}
      >
        <Pressable
          aria-label={m.tooltip.close}
          role="button"
          onPress={close}
          style={StyleSheet.absoluteFill}
        >
          <View
            role="tooltip"
            aria-live="polite"
            onLayout={(ev) => {
              const { width: w, height: h } = ev.nativeEvent.layout;
              if (w !== bubble.w || h !== bubble.h) setBubble({ w, h });
            }}
            style={[
              styles.bubble,
              {
                left,
                top,
                maxWidth: Math.min(maxWidth, win.width - EDGE * 2),
                // Ölçülmeden önce görünmez (ilk karede sıçrama olmasın).
                opacity: bubble.w > 0 && anchor !== null ? 1 : 0,
                backgroundColor: theme.colors.foreground,
                borderRadius: theme.radius.md,
                paddingHorizontal: theme.space.sm + 2,
                paddingVertical: theme.space.xs + 2,
              },
              shadowStyle({ color: theme.colors.shadowColor, ...e }),
            ]}
          >
            <DsText style={{ color: theme.colors.background, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20 }}>
              {content}
            </DsText>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { alignSelf: "flex-start" },
  target: { minWidth: MIN_TOUCH_TARGET, minHeight: MIN_TOUCH_TARGET, alignItems: "center", justifyContent: "center" },
  bubble: { position: "absolute" },
});
