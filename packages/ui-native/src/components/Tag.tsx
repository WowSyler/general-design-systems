/**
 * Tag (native) — tonlu, isteğe bağlı seçilebilir ve kaldırılabilir etiket çipi.
 * Web `Tag` ile aynı ad ve temel API (`label`, `onRemove`, `icon`, `removeLabel`);
 * renk ekseni sözleşmeye uygun olarak `tone` (neutral/primary/success/warning/
 * destructive/info). Native'e özgü ekler:
 * - `onPress` + `selected`: filtre çipi gibi aç/kapa (seçiliyken dolu ton).
 * - `onRemove`: sonda ✕; dokunma kutusu 44pt (görsel çip küçük kalır). ✕'nin
 *   dokunma alanı yalnızca kendi tarafına (bitiş + dikey) taşar, etiketin üstüne
 *   binmez; böylece aç/kapa + kaldır birlikteyken etiket bölgesi aç/kapaya kalır.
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

export const Tag: React.NamedExoticComponent<TagProps> = React.memo(function Tag({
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
  const gap = theme.space.xs;
  // ✕ bölgesinin yerleşimde kapladığı genişlik (etiket–✕ aralığı hariç); görsel
  // çip genişliği önceki sürümle birebir aynıdır.
  const removeZone = MIN_TOUCH_TARGET - theme.space.sm - (MIN_TOUCH_TARGET - height) / 2;
  // ✕ glifinin, ✕ dokunma kutusunun başından merkez uzaklığı (görsel konum aynı).
  const glyphCenter = Math.max(0, MIN_TOUCH_TARGET / 2 - theme.space.sm + gap);
  const [togglePressed, setTogglePressed] = React.useState(false);
  const [faceWidth, setFaceWidth] = React.useState(0);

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
        // Dokunma kutusu 44×44; YALNIZCA dışa taşar: başlangıcı etiket–✕ aralığında
        // (etiketin üstüne binmez), fazlası bitiş tarafına ve dikeye negatif margin.
        style={{
          width: MIN_TOUCH_TARGET,
          height: MIN_TOUCH_TARGET,
          marginVertical: -removeOverhang,
          marginStart: -gap,
          marginEnd: -(MIN_TOUCH_TARGET - gap - removeZone),
          alignItems: "flex-start",
          justifyContent: "center",
        }}
      >
        <View style={{ width: glyphCenter * 2, alignItems: "center" }}>
          <CloseGlyph color={fg} size={size === "sm" ? 10 : 12} />
        </View>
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
    // Aç/kapa, çipin ARKASINDA dış kutuyu (≥44pt yükseklik) kaplayan saydam katmandır
    // ve ✕ bölgesinin başında biter; çip yüzü `box-none` olduğundan etiket bölgesine
    // dokunuş aç/kapaya düşer, ✕ yalnızca kendi bölgesinde dokunmayı alır. Kısa
    // etiketlerde aç/kapa bölgesi 44pt'den darsa dış kutu başlangıç tarafına negatif
    // margin + eşit padding ile genişler (yerleşim ve görünüm değişmez).
    const border = 1;
    const toggleZone = faceWidth - border - removeZone - gap;
    const extend = faceWidth > 0 ? Math.max(0, Math.ceil(MIN_TOUCH_TARGET - toggleZone)) : 0;
    return (
      <View
        testID={testID}
        style={[styles.outer, styles.touch, extend > 0 ? { marginStart: -extend, paddingStart: extend } : null, style]}
      >
        <Pressable
          role="button"
          aria-label={label}
          {...ariaState({ disabled })}
          {...pressedState(selected)}
          disabled={disabled}
          onPress={onPress}
          onPressIn={() => setTogglePressed(true)}
          onPressOut={() => setTogglePressed(false)}
          style={{ position: "absolute", start: 0, top: 0, bottom: 0, end: border + removeZone + gap }}
        />
        <View
          onLayout={(e) => setFaceWidth(Math.round(e.nativeEvent.layout.width))}
          style={[
            styles.face,
            {
              height,
              borderRadius: theme.radius.pill,
              paddingStart: theme.space.sm + (size === "md" ? 2 : 0),
              paddingEnd: 0,
              columnGap: gap,
              backgroundColor: bg,
              borderColor: solid ? bg : p.border,
              opacity: disabled ? 0.5 : 1,
            },
            // react-native-web: box-none yalnızca StyleSheet sınıfıyla uygulanır (satır içi stilde düşer).
            styles.boxNone,
          ]}
        >
          <View aria-hidden style={[styles.inline, styles.noPointer, { columnGap: gap, opacity: togglePressed ? 0.85 : 1 }]}>
            {content}
          </View>
          {removeButton}
        </View>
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
  boxNone: { pointerEvents: "box-none" },
  noPointer: { pointerEvents: "none" },
});
