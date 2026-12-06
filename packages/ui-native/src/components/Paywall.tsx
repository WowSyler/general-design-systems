/**
 * Paywall — abonelik satış ekranı (RN). Tam ekran ve Sheet içi kullanım için:
 * gövde (`hero`, başlık, açıklama, onaylı özellik listesi, plan seçenekleri,
 * `children`) kaydırılır; alt bölüm (CTA, `trialNote`, "Satın alımları geri
 * yükle", `legal` bağlantıları) sabit kalır. `fill` → kök `flex: 1` (tam ekran).
 * Seçili plan `value` + `defaultValue` + `onValueChange`; CTA `onSubscribe(plan)`.
 *
 * PlanOptionGroup — kompakt seçilebilir plan listesi (role="radiogroup", her
 * seçenek role="radio" + aria-checked; ≥ 44pt; seçimde haptik "selection").
 */
import * as React from "react";
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { MIN_TOUCH_TARGET } from "@wowsyler/ds-tokens/native";

import { ariaState } from "../internal/a11y";
import { DsText } from "../internal/DsText";
import { CloseGlyph } from "../internal/Glyphs";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";
import { Button } from "./Button";
import { useHaptics } from "./Haptics";
import { IconButton } from "./IconButton";
import { TextButton } from "./TextButton";

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const set = React.useCallback(
    (next: T) => {
      if (Object.is(next, current)) return;
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, current, onChange],
  );
  return [current, set];
}

// ---------------------------------------------------------------- PlanOptionGroup

export interface PlanOptionItem {
  value: string;
  name: string;
  price: string;
  period?: string;
  description?: string;
  badge?: string;
  disabled?: boolean;
}

export interface PlanOptionGroupProps {
  options: ReadonlyArray<PlanOptionItem>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function PlanOptionGroup({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  style,
  testID,
}: PlanOptionGroupProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const haptic = useHaptics();
  const [value, setValue] = useControllable<string | undefined>(valueProp, defaultValue, onValueChange as ((v: string | undefined) => void) | undefined);

  return (
    <View testID={testID} role="radiogroup" aria-label={accessibilityLabel ?? m.paywall.plans} style={[{ rowGap: theme.space.sm }, style]}>
      {options.map((opt) => {
        const selected = opt.value === value;
        const isDisabled = disabled || opt.disabled === true;
        const label = [opt.name, opt.badge, `${opt.price}${opt.period ?? ""}`, opt.description].filter(Boolean).join(", ");
        return (
          <Pressable
            key={opt.value}
            role="radio"
            aria-label={label}
            {...ariaState({ checked: selected, disabled: isDisabled })}
            disabled={isDisabled}
            onPress={() => {
              if (!selected) haptic("selection");
              setValue(opt.value);
            }}
            style={({ pressed }) => [
              styles.option,
              {
                minHeight: MIN_TOUCH_TARGET + 12,
                columnGap: theme.space.md,
                paddingHorizontal: theme.space.md,
                paddingVertical: theme.space.sm + 2,
                borderRadius: theme.radius.lg,
                borderWidth: selected ? 2 : StyleSheet.hairlineWidth,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
                backgroundColor: selected ? theme.colors.primarySubtle : theme.colors.card,
              },
              isDisabled ? { opacity: theme.opacity.disabled } : null,
              pressed && !isDisabled ? { opacity: theme.opacity.muted } : null,
            ]}
          >
            <View style={[styles.radioOuter, { borderColor: selected ? theme.colors.primary : theme.colors.borderStrong }]}>
              {selected ? <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} /> : null}
            </View>
            <View style={{ flex: 1, rowGap: 2 }}>
              <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", columnGap: theme.space.sm }}>
                <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "600" }}>{opt.name}</DsText>
                {opt.badge ? (
                  <View style={{ backgroundColor: theme.colors.successSubtle, borderRadius: theme.radius.pill, paddingHorizontal: theme.space.sm, paddingVertical: 1 }}>
                    <DsText style={{ color: theme.colors.successSubtleForeground, fontSize: 11, fontWeight: "700" }}>{opt.badge}</DsText>
                  </View>
                ) : null}
              </View>
              {opt.description ? (
                <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, lineHeight: 16 }}>{opt.description}</DsText>
              ) : null}
            </View>
            <DsText style={{ color: theme.colors.foreground, fontSize: theme.fontSize["base"] ?? 16, fontWeight: "700" }}>
              {opt.price}
              {opt.period ? <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, fontWeight: "400" }}>{opt.period}</DsText> : null}
            </DsText>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------- Paywall

export interface PaywallProps {
  title: string;
  description?: string;
  hero?: React.ReactNode;
  features?: ReadonlyArray<string>;
  plans?: ReadonlyArray<PlanOptionItem>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ctaLabel?: string;
  onSubscribe?: (plan: string | undefined) => void;
  loading?: boolean;
  trialNote?: string;
  onRestore?: () => void;
  restoreLabel?: string;
  /** Koşullar / gizlilik bağlantıları (ör. `Link` düğümleri). */
  legal?: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  /** Tam ekran (kök flex: 1). */
  fill?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Paywall({
  title,
  description,
  hero,
  features,
  plans,
  value: valueProp,
  defaultValue,
  onValueChange,
  ctaLabel,
  onSubscribe,
  loading = false,
  trialNote,
  onRestore,
  restoreLabel,
  legal,
  onClose,
  closeLabel,
  fill = false,
  children,
  style,
  testID,
}: PaywallProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const firstEnabled = plans?.find((p) => !p.disabled)?.value;
  const [value, setValue] = useControllable<string | undefined>(
    valueProp,
    defaultValue ?? firstEnabled,
    onValueChange as ((v: string | undefined) => void) | undefined,
  );

  return (
    <View testID={testID} aria-busy={loading} style={[fill ? { flex: 1 } : { flexShrink: 1 }, { backgroundColor: theme.colors.background }, style]}>
      {onClose ? (
        <View style={[styles.close, { top: theme.space.sm, end: theme.space.sm, zIndex: theme.zIndex.raised }]}>
          <IconButton
            size="sm"
            accessibilityLabel={closeLabel ?? m.paywall.close}
            onPress={onClose}
            icon={<CloseGlyph color={theme.colors.mutedForeground} size={14} />}
          />
        </View>
      ) : null}
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ padding: theme.space.lg, rowGap: theme.space.lg }}>
        <View style={{ alignItems: "center", rowGap: theme.space.sm }}>
          {hero}
          <DsText role="heading" style={{ color: theme.colors.foreground, fontSize: theme.fontSize["2xl"] ?? 24, fontWeight: "700", textAlign: "center" }}>
            {title}
          </DsText>
          {description ? (
            <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20, textAlign: "center" }}>
              {description}
            </DsText>
          ) : null}
        </View>
        {features && features.length > 0 ? (
          <View role="list" aria-label={m.paywall.features} style={{ rowGap: theme.space.sm }}>
            {features.map((f, i) => (
              <View key={i} role="listitem" style={{ flexDirection: "row", alignItems: "flex-start", columnGap: theme.space.sm }}>
                <View aria-hidden style={[styles.check, { backgroundColor: theme.colors.successSubtle }]}>
                  <DsText allowFontScaling={false} style={{ color: theme.colors.successSubtleForeground, fontSize: 12, fontWeight: "800", lineHeight: 14 }}>
                    ✓
                  </DsText>
                </View>
                <DsText style={{ flex: 1, color: theme.colors.foreground, fontSize: theme.fontSize["sm"] ?? 14, lineHeight: 20 }}>{f}</DsText>
              </View>
            ))}
          </View>
        ) : null}
        {plans && plans.length > 0 ? (
          <PlanOptionGroup options={plans} value={value} onValueChange={(v) => setValue(v)} disabled={loading} />
        ) : null}
        {children}
      </ScrollView>
      <View
        style={{
          padding: theme.space.lg,
          paddingTop: theme.space.md,
          rowGap: theme.space.sm,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.border,
        }}
      >
        <Button title={ctaLabel ?? m.paywall.subscribe} size="lg" fullWidth loading={loading} disabled={loading} onPress={() => onSubscribe?.(value)} />
        {trialNote ? (
          <DsText style={{ color: theme.colors.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, textAlign: "center" }}>{trialNote}</DsText>
        ) : null}
        {onRestore || legal ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: theme.space.md }}>
            {onRestore ? <TextButton size="sm" tone="muted" title={restoreLabel ?? m.paywall.restore} onPress={onRestore} disabled={loading} /> : null}
            {legal}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  option: { flexDirection: "row", alignItems: "center" },
  radioOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  radioInner: { width: 10, height: 10, borderRadius: 5 },
  check: { width: 20, height: 20, borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 0 },
  close: { position: "absolute" },
});
