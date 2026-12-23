/**
 * Steps (native) — çok adımlı akış göstergesi (onboarding, sihirbaz, kurulum).
 * Web `Steps` ile aynı API: `steps` (label/description/optional), `current`,
 * `orientation` ("horizontal" | "vertical"), `variant` ("default" | "chips").
 * Tamamlanan adım primary dolgulu ✓, geçerli adım primary çerçeveli, sıradaki
 * adım nötr. Ekran okuyucu her adımı durumuyla ("tamamlandı" / "geçerli adım")
 * okur; kapsayıcı "Adım n / N" ilerlemesini duyurur.
 */
import * as React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { DsText } from "../internal/DsText";
import { useNativeTheme } from "../theme/ThemeProvider";
import { useDsMessages } from "../i18n/DsLocaleProvider";

export interface StepItem {
  label: string;
  description?: string;
  optional?: boolean;
}

export type StepState = "done" | "current" | "upcoming";
export type StepsOrientation = "horizontal" | "vertical";
export type StepsVariant = "default" | "chips";

export interface StepsProps {
  steps: readonly StepItem[];
  /** Geçerli adımın 0 tabanlı indeksi; `steps.length` = hepsi tamamlandı. */
  current: number;
  orientation?: StepsOrientation;
  variant?: StepsVariant;
  /** "İsteğe bağlı" etiketi (sözlüğü ezer). */
  optionalLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function getStepState(index: number, current: number): StepState {
  if (index < current) return "done";
  if (index === current) return "current";
  return "upcoming";
}

const CIRCLE = 28;

export const Steps: React.NamedExoticComponent<StepsProps> = React.memo(function Steps({
  steps,
  current,
  orientation = "horizontal",
  variant = "default",
  optionalLabel,
  style,
  testID,
}: StepsProps): React.JSX.Element {
  const { theme } = useNativeTheme();
  const m = useDsMessages();
  const optional = optionalLabel ?? m.steps.optional;
  const c = theme.colors;
  const stateLabel: Record<StepState, string> = { done: m.steps.done, current: m.steps.current, upcoming: m.steps.upcoming };
  const progress = m.steps.progress(Math.min(current + 1, steps.length), steps.length);

  const a11yFor = (step: StepItem, state: StepState, i: number) => ({
    accessible: true,
    role: "listitem" as const,
    "aria-current": state === "current" ? ("step" as const) : undefined,
    "aria-label": `${i + 1}. ${step.label}${step.optional ? ` (${optional})` : ""}, ${stateLabel[state]}`,
  });

  if (variant === "chips") {
    return (
      <View testID={testID} role="list" aria-label={progress} style={[styles.chips, { gap: theme.space.sm }, style]}>
        {steps.map((step, i) => {
          const state = getStepState(i, current);
          return (
            <View
              key={i}
              {...a11yFor(step, state, i)}
              style={[
                styles.chip,
                {
                  borderRadius: theme.radius.pill,
                  paddingHorizontal: theme.space.sm + 2,
                  borderColor: state === "upcoming" ? c.border : c.primary,
                  backgroundColor: state === "done" ? c.primarySubtle : state === "current" ? c.background : c.muted,
                },
              ]}
            >
              <DsText style={{ color: state === "upcoming" ? c.mutedForeground : c.foreground, fontSize: theme.fontSize["xs"] ?? 12, fontWeight: "500" }}>
                {state === "done" ? "✓ " : ""}
                {step.label}
              </DsText>
            </View>
          );
        })}
      </View>
    );
  }

  const circle = (state: StepState, i: number) => (
    <View
      style={[
        styles.circle,
        {
          borderColor: state === "upcoming" ? c.border : c.primary,
          backgroundColor: state === "done" ? c.primary : state === "current" ? c.primarySubtle : c.background,
        },
      ]}
    >
      <DsText
        allowFontScaling={false}
        style={{
          color: state === "done" ? c.primaryForeground : state === "current" ? c.primarySubtleForeground : c.mutedForeground,
          fontSize: theme.fontSize["sm"] ?? 14,
          fontWeight: "600",
        }}
      >
        {state === "done" ? "✓" : String(i + 1)}
      </DsText>
    </View>
  );

  const label = (step: StepItem, state: StepState, center: boolean) => (
    <View style={{ alignItems: center ? "center" : "flex-start", rowGap: 2 }}>
      <DsText
        numberOfLines={2}
        style={{
          color: state === "upcoming" ? c.mutedForeground : c.foreground,
          fontSize: theme.fontSize["sm"] ?? 14,
          fontWeight: "500",
          textAlign: center ? "center" : "auto",
        }}
      >
        {step.label}
        {step.optional ? <DsText style={{ color: c.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, fontWeight: "400" }}>{` (${optional})`}</DsText> : null}
      </DsText>
      {step.description !== undefined ? (
        <DsText style={{ color: c.mutedForeground, fontSize: theme.fontSize["xs"] ?? 12, textAlign: center ? "center" : "auto" }}>
          {step.description}
        </DsText>
      ) : null}
    </View>
  );

  if (orientation === "vertical") {
    return (
      <View testID={testID} role="list" aria-label={progress} style={style}>
        {steps.map((step, i) => {
          const state = getStepState(i, current);
          const isLast = i === steps.length - 1;
          return (
            <View key={i} {...a11yFor(step, state, i)} style={[styles.vRow, { columnGap: theme.space.md }]}>
              <View style={styles.vRail}>
                {circle(state, i)}
                {!isLast ? (
                  <View style={[styles.vLine, { backgroundColor: state === "done" ? c.primary : c.border }]} />
                ) : null}
              </View>
              <View style={{ flex: 1, paddingTop: 4, paddingBottom: isLast ? 0 : theme.space.lg }}>{label(step, state, false)}</View>
            </View>
          );
        })}
      </View>
    );
  }

  return (
    <View testID={testID} role="list" aria-label={progress} style={[styles.hRow, style]}>
      {steps.map((step, i) => {
        const state = getStepState(i, current);
        const isFirst = i === 0;
        const isLast = i === steps.length - 1;
        return (
          <View key={i} {...a11yFor(step, state, i)} style={[styles.hItem, { rowGap: theme.space.xs }]}>
            <View style={styles.hRail}>
              <View style={[styles.hLine, { backgroundColor: isFirst ? "transparent" : i <= current ? c.primary : c.border }]} />
              {circle(state, i)}
              <View style={[styles.hLine, { backgroundColor: isLast ? "transparent" : i < current ? c.primary : c.border }]} />
            </View>
            {label(step, state, true)}
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap" },
  chip: { borderWidth: 1, minHeight: 26, justifyContent: "center" },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  vRow: { flexDirection: "row" },
  vRail: { alignItems: "center" },
  vLine: { width: 2, flex: 1, marginTop: 4, borderRadius: 1 },
  hRow: { flexDirection: "row", width: "100%" },
  hItem: { flex: 1, alignItems: "center", minWidth: 0 },
  hRail: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
  hLine: { flex: 1, height: 2 },
});
