/**
 * SavedFilterMenu — kayıtlı filtre ön ayarları sayfası (RN, ActionSheet tabanlı).
 *
 * - Liste sayfası: ön ayara basmak uygular (`onValueChange(id)`) ve kapatır; uygulanan
 *   satırda ✓, varsayılanda ★ (durum erişilebilir adda da bulunur).
 * - Satırdaki "⋯" düğmesi `ActionSheet` açar: varsayılan yap/kaldır (`onDefaultChange`),
 *   yeniden adlandır (`onRename`), sil (`onDelete`, tehlike rengi).
 * - "Mevcut filtreyi kaydet" (`onSave`, `canSave`): ad istemi sayfası; boş ad ve aynı ad
 *   (büyük/küçük harf duyarsız) reddedilir. Yeniden adlandırma aynı istemi kullanır.
 * Aynı anda tek modal gösterilir (liste → eylemler → ad istemi → liste).
 * `visible` + `onClose` (ActionSheet ile aynı); `value` + `defaultValue` + `onValueChange`.
 */
import * as React from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import { AdaptiveModal, type ModalPresentation } from "../internal/AdaptiveModal";
import { DsText } from "../internal/DsText";
import { useControllableState } from "../internal/useControllableState";
import { useNativeTheme } from "../theme/ThemeProvider";
import { ActionSheet, type ActionSheetAction } from "./ActionSheet";
import { Button } from "./Button";
import { useHaptics } from "./Haptics";
import { Input } from "./Input";

export interface SavedFilterPreset {
  id: string;
  name: string;
  /** Kısa özet (ör. "Market · Bu ay"). */
  description?: string;
  isDefault?: boolean;
}

export interface SavedFilterMenuProps {
  visible: boolean;
  onClose: () => void;
  presets: ReadonlyArray<SavedFilterPreset>;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  onSave?: (name: string) => void;
  /** Mevcut filtreler kaydedilebilir mi; varsayılan true. */
  canSave?: boolean;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  onDefaultChange?: (id: string | null) => void;
  title?: string;
  presentation?: ModalPresentation;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

type Mode =
  | { kind: "list" }
  | { kind: "manage"; id: string }
  | { kind: "name"; id: string | null };

const nameKey = (name: string) => name.trim().toLocaleLowerCase("tr-TR").replace(/ı/g, "i");

export function SavedFilterMenu({
  visible,
  onClose,
  presets,
  value,
  defaultValue,
  onValueChange,
  onSave,
  canSave = true,
  onRename,
  onDelete,
  onDefaultChange,
  title,
  presentation = "auto",
  testID,
}: SavedFilterMenuProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const haptic = useHaptics();
  const [applied, setApplied] = useControllableState<string | null>({
    value,
    defaultValue: defaultValue ?? null,
    onValueChange,
  });
  const [mode, setMode] = React.useState<Mode>({ kind: "list" });
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const canManage = Boolean(onRename || onDelete || onDefaultChange);

  React.useEffect(() => {
    if (!visible) setMode({ kind: "list" });
  }, [visible]);

  const openNamePrompt = (id: string | null) => {
    setName(id ? (presets.find((p) => p.id === id)?.name ?? "") : "");
    setError(null);
    setMode({ kind: "name", id });
  };

  const submitName = () => {
    if (mode.kind !== "name") return;
    const trimmed = name.trim();
    if (!trimmed) return setError(m.savedFilterMenu.nameRequired);
    if (presets.some((p) => p.id !== mode.id && nameKey(p.name) === nameKey(trimmed))) {
      return setError(m.savedFilterMenu.nameTaken);
    }
    if (mode.id) onRename?.(mode.id, trimmed);
    else onSave?.(trimmed);
    setMode({ kind: "list" });
  };

  const managed = mode.kind === "manage" ? presets.find((p) => p.id === mode.id) : undefined;
  const manageActions: ActionSheetAction[] = [];
  if (managed) {
    if (onDefaultChange) {
      manageActions.push({
        key: "default",
        label: managed.isDefault ? m.savedFilterMenu.unsetDefault : m.savedFilterMenu.setDefault,
        onPress: () => onDefaultChange(managed.isDefault ? null : managed.id),
      });
    }
    if (onRename) {
      manageActions.push({ key: "rename", label: m.savedFilterMenu.rename, onPress: () => openNamePrompt(managed.id) });
    }
    if (onDelete) {
      manageActions.push({
        key: "delete",
        label: m.savedFilterMenu.remove,
        destructive: true,
        onPress: () => {
          onDelete(managed.id);
          if (applied === managed.id) setApplied(null);
        },
      });
    }
  }

  return (
    <>
      <AdaptiveModal
        testID={testID}
        visible={visible && mode.kind === "list"}
        onClose={onClose}
        title={title ?? m.savedFilterMenu.title}
        presentation={presentation}
        maxWidth={440}
        flush
      >
        {presets.length === 0 ? (
          <DsText
            style={{
              color: theme.colors.mutedForeground,
              fontSize: theme.fontSize["sm"] ?? 14,
              textAlign: "center",
              paddingVertical: theme.space.xl,
              paddingHorizontal: theme.space.lg,
            }}
          >
            {m.savedFilterMenu.empty}
          </DsText>
        ) : (
          <View role="list">
            {presets.map((preset) => {
              const isApplied = preset.id === applied;
              const states = [
                isApplied ? m.savedFilterMenu.active : null,
                preset.isDefault ? m.savedFilterMenu.isDefault : null,
              ].filter(Boolean);
              return (
                <View
                  key={preset.id}
                  role="listitem"
                  style={[
                    styles.row,
                    {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: theme.colors.border,
                      paddingEnd: theme.space.sm,
                    },
                  ]}
                >
                  <Pressable
                    role="button"
                    aria-label={[preset.name, preset.description, ...states].filter(Boolean).join(", ")}
                    onPress={() => {
                      haptic("selection");
                      setApplied(preset.id);
                      onClose();
                    }}
                    style={({ pressed }) => [
                      styles.apply,
                      {
                        minHeight: 52,
                        paddingStart: theme.space.lg,
                        paddingVertical: theme.space.sm,
                        columnGap: theme.space.sm,
                      },
                      pressed ? { backgroundColor: theme.colors.muted } : null,
                    ]}
                  >
                    <DsText
                      aria-hidden
                      style={{ color: theme.colors.primary, fontWeight: "700", width: 18, opacity: isApplied ? 1 : 0 }}
                    >
                      ✓
                    </DsText>
                    <View style={styles.text}>
                      <DsText
                        numberOfLines={1}
                        style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "500" }}
                      >
                        {preset.name}
                        {preset.isDefault ? <DsText style={{ color: theme.colors.warning }}> ★</DsText> : null}
                      </DsText>
                      {preset.description ? (
                        <DsText
                          numberOfLines={1}
                          style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14 }}
                        >
                          {preset.description}
                        </DsText>
                      ) : null}
                    </View>
                  </Pressable>
                  {canManage ? (
                    <Pressable
                      role="button"
                      aria-label={m.savedFilterMenu.manage(preset.name)}
                      onPress={() => setMode({ kind: "manage", id: preset.id })}
                      style={({ pressed }) => [
                        styles.more,
                        { borderRadius: theme.radius.md },
                        pressed ? { backgroundColor: theme.colors.muted } : null,
                      ]}
                    >
                      <DsText aria-hidden style={{ color: theme.colors.mutedForeground, fontSize: 20, fontWeight: "700" }}>
                        ⋯
                      </DsText>
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
        {onSave ? (
          <View style={{ paddingHorizontal: theme.space.lg, paddingTop: theme.space.md }}>
            <Button
              title={m.savedFilterMenu.saveCurrent}
              variant="secondary"
              fullWidth
              disabled={!canSave}
              onPress={() => openNamePrompt(null)}
            />
          </View>
        ) : null}
      </AdaptiveModal>

      <ActionSheet
        visible={visible && mode.kind === "manage" && managed !== undefined}
        onClose={() => setMode({ kind: "list" })}
        title={managed?.name}
        actions={manageActions}
        presentation={presentation}
      />

      <AdaptiveModal
        visible={visible && mode.kind === "name"}
        onClose={() => setMode({ kind: "list" })}
        title={mode.kind === "name" && mode.id ? m.savedFilterMenu.renameTitle : m.savedFilterMenu.saveTitle}
        presentation={presentation}
        maxWidth={440}
        avoidKeyboard
      >
        <Input
          label={m.savedFilterMenu.namePlaceholder}
          placeholder={m.savedFilterMenu.namePlaceholder}
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (error) setError(null);
          }}
          error={error ?? undefined}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={submitName}
        />
        <View style={[styles.actions, { columnGap: theme.space.sm, marginTop: theme.space.lg }]}>
          <Button title={m.savedFilterMenu.cancel} variant="secondary" onPress={() => setMode({ kind: "list" })} style={styles.flex} />
          <Button title={m.savedFilterMenu.save} onPress={submitName} style={styles.flex} />
        </View>
      </AdaptiveModal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  apply: { flex: 1, flexDirection: "row", alignItems: "center" },
  text: { flex: 1 },
  more: { width: MIN_TOUCH_TARGET, height: MIN_TOUCH_TARGET, alignItems: "center", justifyContent: "center" },
  actions: { flexDirection: "row" },
  flex: { flex: 1 },
});
