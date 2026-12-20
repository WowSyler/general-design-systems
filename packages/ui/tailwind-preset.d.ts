import type { Config } from "tailwindcss";

/** Paketin derlenmiş bileşenlerini kapsayan mutlak content glob'u (tüm `dist` — her bileşenin sınıfları üretilir) */
export declare const dsUiContent: string;

/**
 * Yalnız verilen bileşen modüllerini ve paket içi bağımlılıklarını kapsayan mutlak content
 * dosya listesi (0.5.2). Ad: dosya adı (`"dialog"`, `"dropdown-menu"`), klasörlü (`"ui/card"`)
 * ya da bileşen adı (`"DropdownMenu"`). Bilinmeyen/çok anlamlı ad hata fırlatır.
 *
 * @example content: ["./src/**\/*.{ts,tsx}", ...dsUiContentFor(["button", "card", "dialog"])]
 */
export declare function dsUiContentFor(modules: readonly string[]): string[];

/** @wowsyler/ds-tokens preset'i + tailwindcss-animate + Radix accordion animasyonları + `prefers-reduced-motion` kuralı */
export declare const dsUiPreset: Partial<Config>;

export default dsUiPreset;
