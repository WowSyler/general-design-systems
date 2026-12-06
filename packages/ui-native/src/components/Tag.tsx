/**
 * Tag (native) — tonlu, isteğe bağlı seçilebilir ve kaldırılabilir etiket çipi.
 * Web `Tag` ile aynı ad ve temel API (`label`, `onRemove`, `icon`, `removeLabel`);
 * renk ekseni sözleşmeye uygun olarak `tone` (neutral/primary/success/warning/
 * destructive/info). Native'e özgü ekler:
 * - `onPress` + `selected`: filtre çipi gibi aç/kapa (seçiliyken dolu ton).
 * - `onRemove`: sağda ✕; dokunma kutusu 44pt (görsel çip küçük kalır).
 * Basit seçilebilir hap için mevcut `Chip` de kullanılabilir; `Tag` tonlu ve
 * kaldırılabilir varyanttır.
 */
import * as React from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { DsText } from "../internal/DsText";
import { CloseGlyph } from "../internal/Glyphs";
import { tonePalette, type DsTone } from "../internal/levels";
import { touchOverhang } from "../internal/touch";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { ariaState, pressedState } from "../internal/a11y";

export type TagTone = DsTone;
export type TagSize = "sm" | "md";

export interface TagProps {
  label: string;
  tone?: TagTone;
  size?: TagSize;
  /** Metin öncesi ikon düğümü. */
  icon?: React.ReactNode;
  /** Verilirse çip aç/kapa düğmesi olur. */
  onPress?: () => void;
  /** Seçili (dolu ton) görünüm; `onPress` ile birlikte anlamlıdır. */
  selected?: boolean;
  /** Verilirse ✕ kaldırma düğmesi gösterilir. */
  onRemove?: () => void;
  /** Kaldır düğmesinin erişilebilir adı (sözlüğü ezer). */
  removeLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const HEIGHT: Record<TagSize, number> = { sm: 24, md: 32 };

export const Tag = React.memo(function Tag({
  label,
  tone = "neutral",
  size = "md",
  icon,
  onPress,
  selected = false,
  onRemove,
  removeLabel,
  disabled = false,
  style,
  testID,
}: TagProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const p = tonePalette(theme, tone);
  const height = HEIGHT[size];
  const solid = selected;
  const bg = solid ? (tone === "neutral" ? theme.colors.foreground : p.solid) : p.subtle;
  const fg = solid ? (tone === "neutral" ? theme.colors.background : solidForeground(theme, tone)) : p.subtleForeground;
  const fontSize = size === "sm" ? (theme.fontSize["xs"] ?? 12) : (theme.fontSize["sm"] ?? 14);
  const interactive = onPress !== undefined;
  const removeOverhang = touchOverhang(height);
  const [togglePressed, setTogglePressed] = React.useState(false);

  const content = (
    <>
      {icon !== undefined ? <View aria-hidden>{icon}</View> : null}
      <DsText numberOfLines={1} style={{ color: fg, fontSize, fontWeight: "500" }}>
        {label}
      </DsText>
    </>
  );

  const removeButton =
    onRemove !== undefined ? (
      <Pressable
        role="button"
        aria-label={removeLabel ?? m.tag.remove(label)}
        {...ariaState({ disabled })}
        disabled={disabled}
        onPress={onRemove}
        // Görsel ✕ alanı çip yüksekliğinde; dokunma kutusu 44pt (negatif margin).
        style={{
          width: MIN_TOUCH_TARGET,
          height: MIN_TOUCH_TARGET,
          marginVertical: -removeOverhang,
          marginStart: -theme.space.sm,
          marginEnd: -(MIN_TOUCH_TARGET - height) / 2,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CloseGlyph color={fg} size={size === "sm" ? 10 : 12} />
      </Pressable>
    ) : null;

  const face = (pressed: boolean, inner: React.ReactNode) => (
    <View
      style={[
        styles.face,
        {
          height,
          borderRadius: theme.radius.pill,
          paddingStart: theme.space.sm + (size === "md" ? 2 : 0),
          paddingEnd: onRemove !== undefined ? 0 : theme.space.sm + (size === "md" ? 2 : 0),
          columnGap: theme.space.xs,
          backgroundColor: bg,
          borderColor: solid ? bg : p.border,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {inner}
      {removeButton}
    </View>
  );

  if (!interactive) {
    return (
      <View testID={testID} accessible={onRemove === undefined} aria-label={onRemove === undefined ? label : undefined} style={[styles.outer, style]}>
        {face(false, content)}
      </View>
    );
  }

  if (onRemove !== undefined) {
    // Aç/kapa ve kaldır KARDEŞ düğmelerdir (iç içe düğme ekran okuyucuda ✕'yi gizler).
    // Aç/kapa düğmesi çipin TAMAMINI 44pt yükseklikte kaplayan saydam bir katmandır
    // (kısa etiketlerde de ≥44pt dokunma hedefi; görsel çip değişmez); ✕ düğmesi
    // sonraki kardeş olduğundan üstte kalır ve kendi bölgesinde dokunmayı alır.
    return (
      <View testID={testID} style={[styles.outer, styles.touch, style]}>
        {face(
          false,
          <>
            <View aria-hidden style={[styles.inline, { columnGap: theme.space.xs, opacity: togglePressed ? 0.85 : 1 }]}>
              {content}
            </View>
            <Pressable
              role="button"
              aria-label={label}
              {...ariaState({ disabled })}
              {...pressedState(selected)}
              disabled={disabled}
              onPress={onPress}
              onPressIn={() => setTogglePressed(true)}
              onPressOut={() => setTogglePressed(false)}
              style={{ position: "absolute", start: 0, end: 0, top: -removeOverhang - 1, bottom: -removeOverhang - 1 }}
            />
          </>,
        )}
      </View>
    );
  }

  return (
    <Pressable
      testID={testID}
      role="button"
      aria-label={label}
      {...ariaState({ disabled })}
      {...pressedState(selected)}
      disabled={disabled}
      onPress={onPress}
      style={[styles.outer, styles.touch, style]}
    >
      {({ pressed }) => face(pressed, content)}
    </Pressable>
  );
});

function solidForeground(theme: ReturnType<typeof useNativeTheme>["theme"], tone: DsTone): string {
  const c = theme.colors;
  switch (tone) {
    case "primary":
      return c.primaryForeground;
    case "success":
      return c.successForeground;
    case "warning":
      return c.warningForeground;
    case "destructive":
      return c.destructiveForeground;
    case "info":
      return c.infoForeground;
    default:
      return c.background;
  }
}

const styles = StyleSheet.create({
  outer: { alignSelf: "flex-start", justifyContent: "center" },
  touch: { minHeight: MIN_TOUCH_TARGET },
  face: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  inline: { flexDirection: "row", alignItems: "center" },
});
