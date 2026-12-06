/**
 * ContextSwitcher — aile / defter / organizasyon / mağaza bağlamları arasında geçiş (RN).
 * Başlıktaki tetik etkin bağlamın avatarını, adını ve rolünü gösterir; basınca
 * telefonda alttan sayfa, tablette ortada kart açılır. Liste satırları: avatar, ad,
 * rol/açıklama ve etkin bağlamda onay işareti (`role="radio"` + `aria-checked`).
 * Altta isteğe bağlı "Yeni ekle" eylemi (`onAdd`).
 * `value` + `defaultValue` + `onValueChange(id)`; `open` + `defaultOpen` + `onOpenChange`.
 * Web karşılığı: `AccountSwitcher` (@wowsyler/ds-ui).
 */
import * as React from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { AdaptiveModal, type ModalPresentation } from "../internal/AdaptiveModal";
import { DsText } from "../internal/DsText";
import { Chevron } from "../internal/Glyphs";
import { useControllableState } from "../internal/useControllableState";
import { useNativeTheme } from "../theme/ThemeProvider";
import { Avatar } from "./Avatar";
import { useHaptics } from "./Haptics";

export interface ContextSwitcherItem {
  id: string;
  name: string;
  /** Rol (ör. "Yönetici", "Üye"). */
  role?: string;
  /** İkincil bilgi (ör. "4 üye", "Kişisel defter"). */
  description?: string;
  avatarUri?: string;
  initials?: string;
}

export interface ContextSwitcherProps {
  items: ReadonlyArray<ContextSwitcherItem>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Verilirse listenin altında "Yeni ekle". */
  onAdd?: () => void;
  addLabel?: string;
  /** Sayfa başlığı; varsayılan sözlükten. */
  title?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  presentation?: ModalPresentation;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function ContextSwitcher({
  items,
  value,
  defaultValue,
  onValueChange,
  onAdd,
  addLabel,
  title,
  open,
  defaultOpen,
  onOpenChange,
  presentation = "auto",
  disabled = false,
  style,
  testID,
}: ContextSwitcherProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const haptic = useHaptics();
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? items[0]?.id ?? "",
    onValueChange,
  });
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen ?? false,
    onValueChange: onOpenChange,
  });
  const active = items.find((item) => item.id === current);
  const sheetTitle = title ?? m.contextSwitcher.title;
  const secondary = (item: ContextSwitcherItem) => item.role ?? item.description;

  const select = (id: string) => {
    haptic("selection");
    setCurrent(id);
    setOpen(false);
  };

  return (
    <>
      <Pressable
        role="button"
        aria-label={active ? m.contextSwitcher.trigger(active.name) : m.contextSwitcher.placeholder}
        aria-expanded={isOpen}
        aria-disabled={disabled}
        disabled={disabled}
        testID={testID}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          {
            minHeight: MIN_TOUCH_TARGET,
            columnGap: theme.space.sm,
            paddingHorizontal: theme.space.sm,
            paddingVertical: theme.space.xs,
            borderRadius: theme.radius.md,
          },
          pressed ? { backgroundColor: theme.colors.muted } : null,
          disabled ? { opacity: theme.opacity.disabled } : null,
          style,
        ]}
      >
        {active ? <Avatar size="sm" name={active.name} uri={active.avatarUri} initials={active.initials} /> : null}
        <View style={styles.text}>
          <DsText
            numberOfLines={1}
            style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "600" }}
          >
            {active?.name ?? m.contextSwitcher.placeholder}
          </DsText>
          {active && secondary(active) ? (
            <DsText numberOfLines={1} style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12 }}>
              {secondary(active)}
            </DsText>
          ) : null}
        </View>
        <Chevron direction="down" color={theme.colors.mutedForeground} size={18} />
      </Pressable>

      <AdaptiveModal
        visible={isOpen}
        onClose={() => setOpen(false)}
        title={sheetTitle}
        presentation={presentation}
        maxWidth={440}
        flush
      >
        <View role="radiogroup" aria-label={sheetTitle}>
          {items.map((item) => {
            const selected = item.id === current;
            const info = secondary(item);
            return (
              <Pressable
                key={item.id}
                role="radio"
                aria-checked={selected}
                aria-label={[item.name, item.role, item.description].filter(Boolean).join(", ")}
                onPress={() => select(item.id)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    minHeight: 56,
                    columnGap: theme.space.md,
                    paddingHorizontal: theme.space.lg,
                    paddingVertical: theme.space.sm,
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: theme.colors.border,
                  },
                  pressed ? { backgroundColor: theme.colors.muted } : null,
                ]}
              >
                <Avatar size="md" name={item.name} uri={item.avatarUri} initials={item.initials} />
                <View style={styles.text}>
                  <DsText
                    numberOfLines={1}
                    style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "500" }}
                  >
                    {item.name}
                  </DsText>
                  {info ? (
                    <DsText
                      numberOfLines={1}
                      style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14 }}
                    >
                      {item.role && item.description ? `${item.role} · ${item.description}` : info}
                    </DsText>
                  ) : null}
                </View>
                <DsText
                  aria-hidden
                  style={{
                    color: theme.colors.primary,
                    fontSize: theme.fontSize["lg"] ?? 18,
                    fontWeight: "700",
                    opacity: selected ? 1 : 0,
                  }}
                >
                  ✓
                </DsText>
              </Pressable>
            );
          })}
        </View>
        {onAdd ? (
          <Pressable
            role="button"
            aria-label={addLabel ?? m.contextSwitcher.add}
            onPress={() => {
              setOpen(false);
              onAdd();
            }}
            style={({ pressed }) => [
              styles.row,
              {
                minHeight: 56,
                columnGap: theme.space.md,
                paddingHorizontal: theme.space.lg,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.colors.border,
              },
              pressed ? { backgroundColor: theme.colors.muted } : null,
            ]}
          >
            <View
              aria-hidden
              style={[
                styles.addIcon,
                { borderColor: theme.colors.input, borderRadius: theme.radius.pill },
              ]}
            >
              <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["lg"] ?? 18 }}>+</DsText>
            </View>
            <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "500" }}>
              {addLabel ?? m.contextSwitcher.add}
            </DsText>
          </Pressable>
        ) : null}
      </AdaptiveModal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", maxWidth: "100%" },
  row: { flexDirection: "row", alignItems: "center" },
  text: { flexShrink: 1, flexGrow: 1 },
  addIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderStyle: "dashed",
  },
});
