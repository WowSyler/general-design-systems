import type { ThemeDefinition } from "../types.js";

/**
 * InspectRelease — görsel regresyon / sürüm inceleme ürünü (browser-compare, `apps/web`).
 *
 * Karar (2026-12-06): InspectRelease mavi `deploylens` temasını benimsemez; kendi kimliğini korur.
 * Değerler uygulamanın `src/app/globals.css` HSL değişkenlerinden `hslToHex` ile birebir çevrildi
 * (yorumlarda kaynak üçlü):
 *
 * - Panel kimliği shadcn "neutral": primary **neredeyse siyah** (`0 0% 9%`), dark'ta neredeyse beyaz.
 * - Marka moru (`--brand`) ve camgöbeği (`--brand-2`) yalnızca grafik/gradyan/odak halkasında (dark).
 * - Uygulamada success/warning/info/chart/sidebar token'ı yok. Durum renkleri diff sınıflandırma
 *   token'larından alındı: success ← `--signal-intended`, warning ← `--signal-dynamic`,
 *   destructive ← `--destructive`, info ← `--brand-2`. Grafik ← brand, brand-2 ve `--signal-*`.
 * - Yalnızca kontrast eşiğini tutmayan iki light değer `ensureContrast` ile koyulaştırıldı
 *   (`--brand-2` beyaz üstünde 2.80:1): info (beyaz metin ≥ 4.5:1) ve chart2 (zemine ≥ 3:1).
 * - Fontlar uygulamanın `next/font/local` aileleri: gövde IBM Plex Sans, başlık Archivo, kod IBM Plex Mono.
 * - Radius `--radius: 0.5rem` = 8px.
 *
 * Uygulamaya özgü `--brand*`, `--signal-*`, `--risk-*`, `--surface-1/2` token'ları DS'e alınmadı;
 * uygulamanın Tailwind `extend`'inde kalır (docs/entegrasyon-plani.md § 2.3).
 */
export const inspectrelease: ThemeDefinition = {
  name: "inspectrelease",
  label: "InspectRelease",
  project: "browser-compare",
  colors: {
    light: {
      background: "#FFFFFF", // 0 0% 100%
      foreground: "#0A0A0A", // 0 0% 3.9%
      card: "#FFFFFF",
      cardForeground: "#0A0A0A",
      popover: "#FFFFFF",
      popoverForeground: "#0A0A0A",
      primary: "#171717", // 0 0% 9%
      primaryForeground: "#FAFAFA", // 0 0% 98%
      secondary: "#F5F5F5", // 0 0% 96.1%
      secondaryForeground: "#171717",
      muted: "#F5F5F5",
      mutedForeground: "#61616B", // 240 5% 40%
      accent: "#F5F5F5",
      accentForeground: "#171717",
      destructive: "#D81313", // 0 84.2% 46%
      destructiveForeground: "#FAFAFA",
      success: "#1B744A", // --signal-intended 152 62% 28%
      successForeground: "#FAFAFA",
      warning: "#9C590D", // --signal-dynamic 32 85% 33%
      warningForeground: "#FAFAFA",
      info: "#047D93", // --brand-2 189 94% 40% → ensureContrast(#FAFAFA, 4.5)
      infoForeground: "#FAFAFA",
      border: "#E5E5E5", // 0 0% 89.8%
      input: "#E5E5E5",
      ring: "#0A0A0A", // 0 0% 3.9%
      chart1: "#7C3BED", // --brand 262 83% 58%
      chart2: "#06A2BE", // --brand-2 → ensureContrast(#FFFFFF, 3)
      chart3: "#1B744A", // --signal-intended
      chart4: "#9C590D", // --signal-dynamic
      chart5: "#CA1634", // --signal-bug 350 80% 44%
      sidebar: "#FAFAFA",
      sidebarForeground: "#0A0A0A",
      sidebarPrimary: "#171717",
      sidebarPrimaryForeground: "#FAFAFA",
      sidebarAccent: "#F5F5F5",
      sidebarAccentForeground: "#171717",
      sidebarBorder: "#E5E5E5",
      sidebarRing: "#0A0A0A",
      gradientFrom: "#7C3BED", // --brand
      gradientTo: "#06A9C6", // --brand-2
      shadowColor: "#181C25", // --grid-line 222 20% 12%
    },
    dark: {
      background: "#0A0A0D", // 240 16% 4.5%
      foreground: "#F4F4F6", // 240 10% 96%
      card: "#0F0F14", // 240 14% 7%
      cardForeground: "#F4F4F6",
      popover: "#0F0F14",
      popoverForeground: "#F4F4F6",
      primary: "#F7F7F8", // 240 10% 97%
      primaryForeground: "#0D0D12", // 240 16% 6%
      secondary: "#1E1E24", // 240 10% 13%
      secondaryForeground: "#F4F4F6",
      muted: "#1C1C22", // 240 10% 12%
      mutedForeground: "#9D9DAA", // 240 7% 64%
      accent: "#202027", // 240 10% 14%
      accentForeground: "#F4F4F6",
      destructive: "#E7556E", // 350 75% 62%
      destructiveForeground: "#290A0F", // 350 60% 10%
      success: "#41C889", // --signal-intended 152 55% 52%
      successForeground: "#082115", // 152 60% 8%
      warning: "#F9B339", // --signal-dynamic 38 94% 60%
      warningForeground: "#291E0A", // 38 60% 10%
      info: "#34D7F4", // --brand-2 189 90% 58%
      infoForeground: "#0A2429", // 189 60% 10%
      border: "#25252C", // 240 9% 16%
      input: "#2A2A32", // 240 9% 18%
      ring: "#A26EF7", // 263 90% 70% (dark'ta odak halkası mor)
      chart1: "#A876F9", // --brand 263 92% 72%
      chart2: "#34D7F4", // --brand-2
      chart3: "#41C889", // --signal-intended
      chart4: "#F9B339", // --signal-dynamic
      chart5: "#F55C75", // --signal-bug 350 88% 66%
      sidebar: "#0F0F14",
      sidebarForeground: "#F4F4F6",
      sidebarPrimary: "#F7F7F8",
      sidebarPrimaryForeground: "#0D0D12",
      sidebarAccent: "#202027",
      sidebarAccentForeground: "#F4F4F6",
      sidebarBorder: "#25252C",
      sidebarRing: "#A26EF7",
      gradientFrom: "#A876F9",
      gradientTo: "#34D7F4",
      shadowColor: "#040407", // 240 30% 2%
    },
  },
  typography: {
    fontSans: "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif",
    fontSerif: "ui-serif, Georgia, serif",
    fontMono: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    fontDisplay: "Archivo, 'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif",
  },
  radius: { base: 8 },
};
