/**
 * Faz 5c ortak seviye/ton yardımcıları (web ile aynı anlamlar):
 * - confidenceLevel: >= high → high, >= medium → medium, aksi low (0.85 / 0.6).
 * - quotaLevel: oran > warning (0.8) → warning, >= destructive (1) → over (web Meter `meterLevel`).
 * - trialTone: kalan gün <= destructive (1) ya da <= 0 → destructive, <= warning (3) → warning, aksi info.
 * - riskLevel: skor/100 için quotaLevel eşikleri { warning: 0.33, destructive: 0.67 }.
 */
import type { NativeTheme } from "@wowsyler/ds-tokens/native";

export type DsTone = "neutral" | "primary" | "success" | "warning" | "destructive" | "info";

export type ConfidenceLevel = "high" | "medium" | "low";
export interface ConfidenceThresholds {
  high?: number;
  medium?: number;
}
export const CONFIDENCE_THRESHOLDS: Required<ConfidenceThresholds> = { high: 0.85, medium: 0.6 };

export function confidenceLevel(confidence: number, thresholds?: ConfidenceThresholds): ConfidenceLevel {
  const t = { ...CONFIDENCE_THRESHOLDS, ...thresholds };
  if (confidence >= t.high) return "high";
  if (confidence >= t.medium) return "medium";
  return "low";
}

export function confidenceTone(level: ConfidenceLevel): DsTone {
  return level === "high" ? "success" : level === "medium" ? "warning" : "destructive";
}

export type UsageLevel = "ok" | "warning" | "over";
export interface UsageThresholds {
  /** Oran bu değerin ÜSTÜNDEYSE (>) warning. */
  warning?: number;
  /** Oran bu değere eşit ya da üstündeyse (>=) over. */
  destructive?: number;
}
export const USAGE_THRESHOLDS: UsageThresholds = { warning: 0.8, destructive: 1 };
export const RISK_THRESHOLDS: UsageThresholds = { warning: 0.33, destructive: 0.67 };

export function usageLevel(ratio: number, thresholds?: UsageThresholds): UsageLevel {
  if (!thresholds) return "ok";
  if (thresholds.destructive !== undefined && ratio >= thresholds.destructive) return "over";
  if (thresholds.warning !== undefined && ratio > thresholds.warning) return "warning";
  return "ok";
}

export function quotaLevel(used: number, limit: number, thresholds: UsageThresholds = USAGE_THRESHOLDS): UsageLevel {
  const ratio = limit > 0 ? Math.max(0, used) / limit : used > 0 ? Infinity : 0;
  return usageLevel(ratio, thresholds);
}

export interface TrialThresholds {
  warning?: number;
  destructive?: number;
}
export const TRIAL_THRESHOLDS: Required<TrialThresholds> = { warning: 3, destructive: 1 };

export function trialTone(daysLeft: number, thresholds?: TrialThresholds): "info" | "warning" | "destructive" {
  const t = { ...TRIAL_THRESHOLDS, ...thresholds };
  if (daysLeft <= 0 || daysLeft <= t.destructive) return "destructive";
  if (daysLeft <= t.warning) return "warning";
  return "info";
}

export interface TonePalette {
  /** Dolu renk (ikon, halka). */
  solid: string;
  /** Yumuşak zemin. */
  subtle: string;
  /** Yumuşak zemin üzerindeki metin (≥ 4.5:1). */
  subtleForeground: string;
  border: string;
}

/** Türetilmiş tema renklerinden (primarySubtle …) ton paleti. */
export function tonePalette(theme: NativeTheme, tone: DsTone): TonePalette {
  const c = theme.colors;
  switch (tone) {
    case "primary":
      return { solid: c.primary, subtle: c.primarySubtle, subtleForeground: c.primarySubtleForeground, border: c.primaryBorder };
    case "success":
      return { solid: c.success, subtle: c.successSubtle, subtleForeground: c.successSubtleForeground, border: c.successBorder };
    case "warning":
      return { solid: c.warning, subtle: c.warningSubtle, subtleForeground: c.warningSubtleForeground, border: c.warningBorder };
    case "destructive":
      return {
        solid: c.destructive,
        subtle: c.destructiveSubtle,
        subtleForeground: c.destructiveSubtleForeground,
        border: c.destructiveBorder,
      };
    case "info":
      return { solid: c.info, subtle: c.infoSubtle, subtleForeground: c.infoSubtleForeground, border: c.infoBorder };
    case "neutral":
    default:
      return { solid: c.mutedForeground, subtle: c.muted, subtleForeground: c.mutedForeground, border: c.border };
  }
}
