/**
 * Sözlük birleştirme — `DsLocaleProvider messages` kısmi override'ını yerleşik
 * sözlüğün (ya da tek bir ad alanının) üstüne derinlemesine uygular. Sözlük içermez.
 */
import type { DsMessages } from "./messages";

/** Fonksiyonlar yaprak sayılır; nesneler derinlemesine kısmi. */
export type DsMessagesOverride = DeepPartial<DsMessages>;
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Sözlüğü kısmi bir override ile derinlemesine birleştirir (fonksiyonlar yapraktır). */
export function mergeMessages<T>(base: T, override?: DeepPartial<T>): T {
  if (!override) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    if (value === undefined) continue;
    const current = out[key];
    out[key] = isPlainObject(current) && isPlainObject(value) ? mergeMessages(current, value) : value;
  }
  return out as T;
}
