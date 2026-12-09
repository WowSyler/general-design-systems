/**
 * LockedOverlay — premium içeriği kilitler (RN). Bulanıklık bağımlılığı
 * olmadan: içerik soluklaştırılır, üstüne tema zemini rengiyle yarı saydam örtü,
 * kilit ikonu, başlık, açıklama ve CTA gelir. Kilitliyken içerik erişilemez:
 * `aria-hidden` + `importantForAccessibility="no-hide-descendants"` +
 * `pointerEvents: "none"` (stil). CTA örtünün içinde (içerik alt ağacının dışında).
 */
import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { withAlpha } from "../internal/color";
import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { Button } from "./Button";
import { useIconRenderer } from "./Icon";

export interface LockedOverlayProps {
  locked?: boolean;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  ctaLabel?: string;
  onUnlock?: () => void;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function LockGlyph({ color }: { color: string }): React.JSX.Element {
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ width: 10, height: 8, borderWidth: 2, borderBottomWidth: 0, borderColor: color, borderTopLeftRadius: 5, borderTopRightRadius: 5 }} />
      <View style={{ width: 16, height: 11, borderRadius: 3, backgroundColor: color }} />
    </View>
  );
}

export function LockedOverlay({
  locked = true,
  title,
  description,
  action,
  ctaLabel,
  onUnlock,
  icon,
  children,
  style,
  testID,
}: LockedOverlayProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const renderIcon = useIconRenderer();
  const fg = theme.colors.primarySubtleForeground;
  const cta = action ?? (onUnlock ? <Button size="sm" layout="auto" title={ctaLabel ?? m.lockedOverlay.unlock} onPress={onUnlock} /> : null);

  return (
    <View testID={testID} style={[locked ? { minHeight: 192, overflow: "hidden", borderRadius: theme.radius.lg } : null, style]}>
      <View
        testID={testID ? `${testID}-content` : undefined}
        aria-hidden={locked || undefined}
        importantForAccessibility={locked ? "no-hide-descendants" : "auto"}
        style={locked ? { opacity: theme.opacity.disabled, pointerEvents: "none" } : null}
      >
        {children}
      </View>
      {locked ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              zIndex: theme.zIndex.raised,
              alignItems: "center",
              justifyContent: "center",
              padding: theme.space.lg,
              backgroundColor: withAlpha(theme.colors.background, 0.75),
            },
          ]}
        >
          <View style={{ alignItems: "center", rowGap: theme.space.sm, maxWidth: 320 }}>
            <View aria-hidden style={{ width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: theme.colors.primarySubtle }}>
              {icon ?? renderIcon?.("lock", { size: theme.iconSize.md, color: fg }) ?? <LockGlyph color={fg} />}
            </View>
            <DsText role="heading" style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "600", textAlign: "center" }}>
              {title ?? m.lockedOverlay.title}
            </DsText>
            {description ? (
              <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20, textAlign: "center" }}>
                {description}
              </DsText>
            ) : null}
            {cta}
          </View>
        </View>
      ) : null}
    </View>
  );
}
