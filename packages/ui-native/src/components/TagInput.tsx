/**
 * TagInput — serbest metinli etiket girişi (RN). TextInput + kaldırılabilir çipler +
 * isteğe bağlı öneri listesi.
 *
 * - Klavyedeki gönder/Enter ve ayırıcılar (varsayılan virgül/noktalı virgül) etiket ekler;
 *   yapıştırılan çok satırlı/ayırıcılı metin bölünür. Boş girişte Backspace son çipi siler.
 * - Tekrarlar (Türkçe büyük/küçük harf + ı/i katlamasıyla) eklenmez; `max`; `validate`
 *   (`false` → geçersiz, string → hata metni). Hata `aria-live` ile duyurulur.
 * - `suggestions`: yazılana göre süzülen öneri satırları (dokununca ekler);
 *   `allowCustom={false}` yalnız önerilere izin verir.
 * - `value` + `defaultValue` + `onValueChange(string[])`; ref içteki TextInput'a iletilir.
 */
import * as React from "react";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { CloseGlyph } from "../internal/Glyphs";
import { DsText } from "../internal/DsText";
import type { KeyPressEvt, TextInputRef } from "../internal/rnTypes";
import { touchOverhang, touchSize } from "../internal/touch";
import { useControllableState } from "../internal/useControllableState";
import { useNativeTheme } from "../theme/ThemeProvider";

/** Tekrar karşılaştırma anahtarı (web `tagKey` ile aynı). */
export function tagKey(tag: string): string {
  return tag.normalize("NFC").trim().toLocaleLowerCase("tr-TR").replace(/ı/g, "i");
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Metni ayırıcılara ve satır sonlarına göre böler (web `splitTags` ile aynı). */
export function splitTags(text: string, separators: readonly string[] = [",", ";"]): string[] {
  const pattern = new RegExp(`[\\n\\r\\t${separators.map(escapeRegExp).join("")}]+`);
  return text
    .split(pattern)
    .map((part) => part.trim())
    .filter(Boolean);
}

export interface TagInputProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  suggestions?: string[];
  /** Gösterilecek azami öneri; varsayılan 6. */
  maxSuggestions?: number;
  allowCustom?: boolean;
  max?: number;
  validate?: (tag: string, current: readonly string[]) => boolean | string | undefined;
  transform?: (tag: string) => string;
  separators?: string[];
  label?: string;
  placeholder?: string;
  helperText?: string;
  /** false → salt okunur (çipler kaldırılamaz). */
  editable?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const TagInput: React.ForwardRefExoticComponent<TagInputProps & React.RefAttributes<TextInputRef>> = React.forwardRef<
  TextInputRef,
  TagInputProps
>(function TagInput(
  {
  value,
  defaultValue,
  onValueChange,
  suggestions,
  maxSuggestions = 6,
  allowCustom = true,
  max,
  validate,
  transform,
  separators = [",", ";"],
  label,
  placeholder,
  helperText,
  editable = true,
  accessibilityLabel,
  style,
  testID,
  }: TagInputProps,
  ref,
): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const [tags, setTags] = useControllableState<string[]>({
    value,
    defaultValue: defaultValue ?? [],
    onValueChange,
  });
  const [text, setText] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const selected = React.useMemo(() => new Set(tags.map(tagKey)), [tags]);
  const suggestionKeys = React.useMemo(() => new Set((suggestions ?? []).map(tagKey)), [suggestions]);
  const query = tagKey(text);
  const options = React.useMemo(
    () =>
      (suggestions ?? [])
        .filter((s) => !selected.has(tagKey(s)) && (!query || tagKey(s).includes(query)))
        .slice(0, maxSuggestions),
    [suggestions, selected, query, maxSuggestions],
  );
  const showOptions = editable && options.length > 0 && (focused || query !== "");

  const addTags = (raw: string[]): number => {
    const next = tags.slice();
    const keys = new Set(next.map(tagKey));
    let added = 0;
    let firstError: string | null = null;
    for (const candidate of raw) {
      const tag = transform ? transform(candidate.trim()) : candidate.trim();
      if (!tag) continue;
      const key = tagKey(tag);
      if (keys.has(key)) {
        firstError ??= m.tagInput.duplicate(tag);
        continue;
      }
      if (!allowCustom && !suggestionKeys.has(key)) {
        firstError ??= m.tagInput.invalid;
        continue;
      }
      if (max !== undefined && next.length >= max) {
        firstError ??= m.tagInput.max(max);
        break;
      }
      const verdict = validate?.(tag, next);
      if (verdict === false || typeof verdict === "string") {
        firstError ??= typeof verdict === "string" ? verdict : m.tagInput.invalid;
        continue;
      }
      keys.add(key);
      next.push(tag);
      added += 1;
    }
    setError(firstError);
    if (added > 0) setTags(next);
    return added;
  };

  const removeAt = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
    setError(null);
  };

  const onChangeText = (next: string) => {
    if (/[\n\r\t]/.test(next) || separators.some((sep) => next.includes(sep))) {
      const endsWithSeparator = separators.some((sep) => next.endsWith(sep)) || /[\n\r]$/.test(next);
      const parts = splitTags(next, separators);
      const rest = endsWithSeparator ? "" : (parts.pop() ?? "");
      if (parts.length > 0) addTags(parts);
      setText(rest);
      return;
    }
    setText(next);
    if (error) setError(null);
  };

  const onSubmit = () => {
    const parts = splitTags(text, separators);
    if (parts.length === 0) return;
    if (addTags(parts) > 0) setText("");
  };

  const onKeyPress = (event: KeyPressEvt) => {
    if (event.nativeEvent.key === "Backspace" && text === "" && tags.length > 0) {
      removeAt(tags.length - 1);
    }
  };

  const borderColor = error ? theme.colors.destructive : focused ? theme.colors.ring : theme.colors.input;

  return (
    <View style={style} testID={testID}>
      {label !== undefined ? (
        <DsText
          style={{
            fontSize: theme.fontSize["sm"] ?? 14,
            fontWeight: "500",
            color: theme.colors.foreground,
            marginBottom: theme.space.xs,
          }}
        >
          {label}
        </DsText>
      ) : null}
      <View
        style={[
          styles.field,
          {
            borderColor,
            backgroundColor: theme.colors.background,
            borderRadius: theme.radius.md,
            minHeight: MIN_TOUCH_TARGET,
            paddingHorizontal: theme.space.sm,
            paddingVertical: theme.space.xs,
            gap: theme.space.xs,
          },
          !editable ? { opacity: theme.opacity.disabled } : null,
        ]}
      >
        {tags.map((tag, index) => (
          <View
            key={`${tagKey(tag)}-${index}`}
            style={[
              styles.chip,
              {
                backgroundColor: theme.colors.muted,
                borderRadius: theme.radius.pill,
                paddingStart: theme.space.md,
                paddingEnd: editable ? theme.space.xs : theme.space.md,
                columnGap: theme.space.xs,
              },
            ]}
          >
            <DsText numberOfLines={1} style={{ color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14 }}>
              {tag}
            </DsText>
            {editable ? (
              <Pressable
                role="button"
                aria-label={m.tagInput.remove(tag)}
                onPress={() => removeAt(index)}
                // Görsel ✕ alanı 24pt; dokunma kutusu 44pt (negatif margin → yerleşim değişmez).
                // hitSlop web'de DOM kutusuna yansımaz; kutunun kendisi büyütülür (internal/touch).
                style={({ pressed }) => [styles.remove, pressed ? { opacity: 0.6 } : null]}
              >
                <CloseGlyph color={theme.colors.mutedForeground} size={12} />
              </Pressable>
            ) : null}
          </View>
        ))}
        <TextInput
          ref={ref}
          value={text}
          editable={editable}
          aria-label={accessibilityLabel ?? label ?? placeholder ?? m.tagInput.placeholder}
          aria-invalid={error ? true : undefined}
          accessibilityHint={error ?? helperText}
          placeholder={tags.length === 0 ? (placeholder ?? m.tagInput.placeholder) : undefined}
          placeholderTextColor={theme.colors.mutedForeground}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          submitBehavior="submit"
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          onKeyPress={onKeyPress}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            { color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16 },
          ]}
        />
      </View>
      {error ? (
        <DsText
          aria-live="polite"
          style={{
            color: theme.colors.destructiveText,
            fontSize: theme.fontSize["xs"] ?? 12,
            lineHeight: 16,
            marginTop: theme.space.xs,
          }}
        >
          {error}
        </DsText>
      ) : helperText !== undefined ? (
        <DsText
          style={{
            color: theme.colors.mutedForeground,
            fontSize: theme.fontSize["xs"] ?? 12,
            lineHeight: 16,
            marginTop: theme.space.xs,
          }}
        >
          {helperText}
        </DsText>
      ) : null}
      {showOptions ? (
        <View
          role="list"
          aria-label={m.tagInput.suggestions}
          style={{
            marginTop: theme.space.xs,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
            backgroundColor: theme.colors.popover,
            overflow: "hidden",
          }}
        >
          {options.map((option, index) => (
            <Pressable
              key={option}
              role="button"
              aria-label={m.tagInput.add(option)}
              onPress={() => {
                if (addTags([option]) > 0) setText("");
              }}
              style={({ pressed }) => [
                styles.option,
                {
                  minHeight: MIN_TOUCH_TARGET,
                  paddingHorizontal: theme.space.md,
                  borderTopWidth: index === 0 ? 0 : StyleSheet.hairlineWidth,
                  borderTopColor: theme.colors.border,
                },
                pressed ? { backgroundColor: theme.colors.muted } : null,
              ]}
            >
              <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16 }}>
                {option}
              </DsText>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  chip: { flexDirection: "row", alignItems: "center", minHeight: 32, maxWidth: "100%" },
  remove: {
    width: touchSize(24),
    height: touchSize(24),
    margin: -touchOverhang(24),
    alignItems: "center",
    justifyContent: "center",
  },
  // Görsel/yerleşim yüksekliği 36pt; dokunma kutusu 44pt (negatif dikey margin)
  input: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 96,
    minHeight: touchSize(36),
    marginVertical: -touchOverhang(36),
    paddingVertical: 0,
  },
  option: { justifyContent: "center" },
});
