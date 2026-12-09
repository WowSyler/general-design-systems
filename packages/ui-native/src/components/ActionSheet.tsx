/**
 * ActionSheet — eylem listesi sayfası (iOS action sheet karşılığı). Telefonda
 * alttan sayfa, tablette ortada kart. Her eylem: opsiyonel ikon (düğüm ya da
 * kayıtlı `Icon` adı), açıklama, `destructive` (tehlike rengi) ve `disabled`.
 * Basınca sayfa kapanır, ardından eylemin `onPress`'i çağrılır (haptik
 * "selection"). Altta ayrı "Vazgeç" düğmesi (`showCancel=false` ile gizlenir).
 */
import * as React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { AdaptiveModal, type ModalPresentation } from "../internal/AdaptiveModal";
import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { Button } from "./Button";
import { useHaptics } from "./Haptics";
import { Icon } from "./Icon";

export interface ActionSheetAction {
  /** Anahtar; verilmezse etiket kullanılır. */
  key?: string;
  label: string;
  /** İkon düğümü ya da kayıtlı ikon adı (IconProvider). */
  icon?: React.ReactNode | string;
  /** Etiketin altında ikincil metin. */
  description?: string;
  destructive?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** Başlığın altında açıklama. */
  message?: string;
  actions: ReadonlyArray<ActionSheetAction>;
  /** Vazgeç düğmesi metni; varsayılan sözlükten ("Vazgeç"). */
  cancelLabel?: string;
  /** Vazgeç düğmesi; varsayılan true. */
  showCancel?: boolean;
  presentation?: ModalPresentation;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function ActionSheet({
  visible,
  onClose,
  title,
  message,
  actions,
  cancelLabel,
  showCancel = true,
  presentation = "auto",
  testID,
}: ActionSheetProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const haptic = useHaptics();

  const run = (action: ActionSheetAction) => {
    if (action.disabled) return;
    haptic("selection");
    onClose();
    action.onPress();
  };

  return (
    <AdaptiveModal testID={testID} visible={visible} onClose={onClose} title={title} presentation={presentation} maxWidth={440} flush>
      {message !== undefined ? (
        <DsText
          style={{
            color: theme.colors.mutedForeground,
            fontSize: theme.fontSize["sm"] ?? 14,
            lineHeight: 20,
            paddingHorizontal: theme.space.lg,
            marginTop: title !== undefined ? -theme.space.sm : 0,
            marginBottom: theme.space.md,
          }}
        >
          {message}
        </DsText>
      ) : null}
      <View>
        {actions.map((action) => {
          const tone = action.destructive ? theme.colors.destructiveText : theme.colors.foreground;
          const icon =
            typeof action.icon === "string" ? (
              <Icon name={action.icon} size="md" color={tone} />
            ) : (
              action.icon
            );
          return (
            <Pressable
              key={action.key ?? action.label}
              role="button"
              aria-label={action.description ? `${action.label}, ${action.description}` : action.label}
              aria-disabled={action.disabled === true}
              disabled={action.disabled === true}
              onPress={() => run(action)}
              style={({ pressed }) => [
                styles.row,
                {
                  minHeight: 52,
                  paddingHorizontal: theme.space.lg,
                  paddingVertical: theme.space.sm,
                  columnGap: theme.space.md,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: theme.colors.border,
                },
                action.disabled ? { opacity: theme.opacity.disabled } : null,
                pressed && !action.disabled ? { backgroundColor: theme.colors.muted } : null,
              ]}
            >
              {icon !== undefined && icon !== null ? <View aria-hidden>{icon}</View> : null}
              <View style={styles.text}>
                <DsText
                  numberOfLines={1}
                  style={{ color: tone, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "500", lineHeight: 22 }}
                >
                  {action.label}
                </DsText>
                {action.description !== undefined ? (
                  <DsText
                    numberOfLines={2}
                    style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 18 }}
                  >
                    {action.description}
                  </DsText>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      {showCancel ? (
        <View style={{ paddingHorizontal: theme.space.lg, paddingTop: theme.space.md }}>
          <Button title={cancelLabel ?? m.actionSheet.cancel} variant="secondary" fullWidth onPress={onClose} />
        </View>
      ) : null}
    </AdaptiveModal>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  text: { flex: 1 },
});
