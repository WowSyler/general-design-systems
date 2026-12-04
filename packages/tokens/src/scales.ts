import type { SharedScales } from "./types.js";

/**
 * Tüm temaların paylaştığı ölçekler. Tailwind'in varsayılan ölçeğiyle
 * bilinçli olarak hizalı — mevcut projelerdeki class kullanımı kırılmasın diye.
 * RN tarafında aynı sayılar doğrudan px olarak kullanılır.
 */
export const scales: SharedScales = {
  spacing: {
    "0": 0,
    px: 1,
    "0.5": 2,
    "1": 4,
    "1.5": 6,
    "2": 8,
    "2.5": 10,
    "3": 12,
    "3.5": 14,
    "4": 16,
    "5": 20,
    "6": 24,
    "7": 28,
    "8": 32,
    "9": 36,
    "10": 40,
    "11": 44,
    "12": 48,
    "14": 56,
    "16": 64,
    "20": 80,
    "24": 96,
    "28": 112,
    "32": 128,
  },
  fontSize: {
    "2xs": 11,
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
    "4xl": 36,
    "5xl": 48,
    "6xl": 60,
  },
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    "2xl": 1536,
  },
  letterSpacing: {
    tighter: -0.03,
    tight: -0.015,
    normal: 0,
    wide: 0.02,
    wider: 0.06,
  },
  textStyles: {
    display: { fontSize: 48, lineHeight: 1.1, fontWeight: 700, letterSpacing: -0.03, family: "display" },
    h1: { fontSize: 36, lineHeight: 1.15, fontWeight: 700, letterSpacing: -0.025, family: "display" },
    h2: { fontSize: 30, lineHeight: 1.2, fontWeight: 600, letterSpacing: -0.02, family: "display" },
    h3: { fontSize: 24, lineHeight: 1.25, fontWeight: 600, letterSpacing: -0.015, family: "display" },
    h4: { fontSize: 20, lineHeight: 1.3, fontWeight: 600, letterSpacing: -0.01, family: "sans" },
    bodyLg: { fontSize: 18, lineHeight: 1.6, fontWeight: 400, letterSpacing: 0, family: "sans" },
    body: { fontSize: 16, lineHeight: 1.5, fontWeight: 400, letterSpacing: 0, family: "sans" },
    bodySm: { fontSize: 14, lineHeight: 1.45, fontWeight: 400, letterSpacing: 0, family: "sans" },
    label: { fontSize: 14, lineHeight: 1.25, fontWeight: 500, letterSpacing: 0, family: "sans" },
    caption: { fontSize: 12, lineHeight: 1.4, fontWeight: 400, letterSpacing: 0.01, family: "sans" },
    overline: { fontSize: 11, lineHeight: 1.3, fontWeight: 600, letterSpacing: 0.06, family: "sans" },
    code: { fontSize: 13, lineHeight: 1.5, fontWeight: 400, letterSpacing: 0, family: "mono" },
  },
  /**
   * Tek yükselti ölçeği. `web` değerleri Tailwind preset'inin boxShadow'una
   * birebir verilir (shadow-sm=1, shadow=2, shadow-md=3, shadow-lg=4, shadow-xl=5).
   */
  elevation: {
    "0": { web: "none", native: { opacity: 0, radius: 0, offsetY: 0, elevation: 0 } },
    "1": {
      web: "0 1px 2px hsl(var(--shadow-color) / 0.10)",
      native: { opacity: 0.06, radius: 3, offsetY: 1, elevation: 1 },
    },
    "2": {
      web: "0 2px 8px -2px hsl(var(--shadow-color) / 0.14), 0 1px 2px hsl(var(--shadow-color) / 0.08)",
      native: { opacity: 0.08, radius: 8, offsetY: 2, elevation: 2 },
    },
    "3": {
      web: "0 4px 12px -2px hsl(var(--shadow-color) / 0.16), 0 2px 4px -2px hsl(var(--shadow-color) / 0.08)",
      native: { opacity: 0.12, radius: 16, offsetY: 6, elevation: 6 },
    },
    "4": {
      web: "0 12px 24px -6px hsl(var(--shadow-color) / 0.20), 0 4px 8px -4px hsl(var(--shadow-color) / 0.10)",
      native: { opacity: 0.18, radius: 24, offsetY: 8, elevation: 8 },
    },
    "5": {
      web: "0 24px 48px -12px hsl(var(--shadow-color) / 0.26), 0 8px 16px -8px hsl(var(--shadow-color) / 0.12)",
      native: { opacity: 0.24, radius: 32, offsetY: 12, elevation: 12 },
    },
  },
  zIndex: {
    base: 0,
    raised: 10,
    dropdown: 50,
    sticky: 100,
    overlay: 200,
    modal: 300,
    popover: 400,
    toast: 500,
    tooltip: 600,
  },
  motion: {
    duration: { instant: 0, fast: 120, base: 200, slow: 320, slower: 500 },
    easing: {
      standard: "cubic-bezier(0.2, 0, 0, 1)",
      emphasized: "cubic-bezier(0.3, 0, 0, 1.15)",
      decelerate: "cubic-bezier(0, 0, 0.2, 1)",
      accelerate: "cubic-bezier(0.4, 0, 1, 1)",
      linear: "linear",
    },
  },
  opacity: { disabled: 0.5, muted: 0.7, scrim: 0.6, hover: 0.08, pressed: 0.12 },
  focusRing: { width: 2, offset: 2 },
  density: {
    compact: { sm: 28, md: 32, lg: 40 },
    comfortable: { sm: 32, md: 40, lg: 48 },
  },
  iconSize: { xs: 12, sm: 16, md: 20, lg: 24, xl: 32 },
};
