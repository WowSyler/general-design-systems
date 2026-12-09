import { scales } from "./scales.js";

/**
 * Tailwind v3 preset — tüm renkler CSS değişkenlerine bağlanır,
 * böylece tema (theme-<name> sınıfı) ve dark mode değişince
 * hiçbir Tailwind class'ı değişmeden görünüm güncellenir.
 *
 * Kullanım (tailwind.config.ts):
 *   import { dsPreset } from "@wowsyler/ds-tokens/tailwind-preset";
 *   export default { presets: [dsPreset], darkMode: "class", ... }
 */
const v = (name: string) => `hsl(var(--${name}))`;

/** Tailwind plugin API'sinin burada kullanılan alt kümesi (tailwindcss bağımlılığı gerektirmez) */
type PluginApi = {
  addVariant: (name: string, definition: string | string[]) => void;
  addUtilities: (utilities: Record<string, unknown>) => void;
  addBase: (base: Record<string, unknown>) => void;
};

/**
 * Giriş-cihazı variant'ları — dokunmatik/hassas işaretçi ayrımı:
 *   pointer-coarse:  parmakla kullanılan cihazlar (≥44px dokunma hedefi için)
 *   pointer-fine:    fare/trackpad
 *   hover-none:      hover yeteneği olmayan cihazlar (hover-ile-açılan öğeler görünür kalmalı)
 *   hover-hover:     gerçek hover yeteneği olan cihazlar
 * Tailwind v4'teki yerleşik pointer-coarse/pointer-fine ile aynı adlandırma.
 *
 * `touch-hitbox` utility'si: görünümü DEĞİŞTİRMEDEN dokunmatik cihazlarda
 * öğenin dokunma alanını en az 44×44px'e genişletir (ortalanmış ::after).
 * Öğe zaten absolute/fixed/sticky değilse relative yapılır. Öğe overflow'u
 * kırpıyorsa (overflow-hidden) ::after da kırpılır — o durumda sarmalayıcıya uygulayın.
 */
const inputDevicePlugin = ({ addVariant, addUtilities, addBase }: PluginApi) => {
  // RTL Marquee: şerit sağ kenardan başlar, bu yüzden +50%'ye kayar (kesintisiz döngü)
  addBase({
    "@keyframes marquee-rtl": {
      from: { transform: "translateX(0)" },
      to: { transform: "translateX(50%)" },
    },
  });
  addVariant("pointer-coarse", "@media (pointer: coarse)");
  addVariant("pointer-fine", "@media (pointer: fine)");
  addVariant("hover-none", "@media (hover: none)");
  addVariant("hover-hover", "@media (hover: hover)");
  addUtilities({
    ".touch-hitbox": {
      "@media (pointer: coarse)": {
        "&:where(:not(.absolute, .fixed, .sticky))": { position: "relative" },
        "&::after": {
          content: '""',
          position: "absolute",
          top: "50%",
          left: "50%",
          width: "max(100%, 2.75rem)",
          height: "max(100%, 2.75rem)",
          transform: "translate(-50%, -50%)",
        },
      },
    },
  });
};

/** Tonlu yüzey/kenarlık/metin: bg-primary-subtle, text-success-subtle-foreground, border-warning-border … */
const toneColors: Record<string, string | Record<string, string>> = Object.fromEntries(
  (["primary", "success", "warning", "destructive", "info"] as const).map((t): [string, string | Record<string, string>] => [
    `${t}-subtle`,
    { DEFAULT: v(`${t}-subtle`), foreground: v(`${t}-subtle-foreground`) },
  ]).concat(
    (["primary", "success", "warning", "destructive", "info"] as const).map((t) => [`${t}-border`, v(`${t}-border`)]),
  ),
);

export const dsPreset = {
  darkMode: "class" as const,
  plugins: [inputDevicePlugin],
  theme: {
    extend: {
      colors: {
        background: v("background"),
        foreground: v("foreground"),
        card: { DEFAULT: v("card"), foreground: v("card-foreground") },
        popover: { DEFAULT: v("popover"), foreground: v("popover-foreground") },
        primary: { DEFAULT: v("primary"), foreground: v("primary-foreground") },
        secondary: { DEFAULT: v("secondary"), foreground: v("secondary-foreground") },
        muted: { DEFAULT: v("muted"), foreground: v("muted-foreground") },
        accent: { DEFAULT: v("accent"), foreground: v("accent-foreground") },
        // 0.5.1: isteğe bağlı CTA çifti; eski themes.css ile de çalışsın diye accent'e düşer.
        cta: { DEFAULT: "hsl(var(--cta, var(--accent)))", foreground: "hsl(var(--cta-foreground, var(--accent-foreground)))" },
        destructive: { DEFAULT: v("destructive"), foreground: v("destructive-foreground") },
        success: { DEFAULT: v("success"), foreground: v("success-foreground") },
        warning: { DEFAULT: v("warning"), foreground: v("warning-foreground") },
        info: { DEFAULT: v("info"), foreground: v("info-foreground") },
        border: v("border"),
        input: v("input"),
        ring: v("ring"),
        chart: {
          "1": v("chart1"),
          "2": v("chart2"),
          "3": v("chart3"),
          "4": v("chart4"),
          "5": v("chart5"),
          "6": v("chart6"),
          "7": v("chart7"),
          "8": v("chart8"),
          grid: v("chart-grid"),
          axis: v("chart-axis"),
          seq: Object.fromEntries([1, 2, 3, 4, 5].map((i) => [String(i), v(`chart-seq${i}`)])),
          div: Object.fromEntries([1, 2, 3, 4, 5].map((i) => [String(i), v(`chart-div${i}`)])),
        },
        sidebar: {
          DEFAULT: v("sidebar"),
          foreground: v("sidebar-foreground"),
          primary: v("sidebar-primary"),
          "primary-foreground": v("sidebar-primary-foreground"),
          accent: v("sidebar-accent"),
          "accent-foreground": v("sidebar-accent-foreground"),
          border: v("sidebar-border"),
          ring: v("sidebar-ring"),
        },
        "gradient-from": v("gradient-from"),
        "gradient-to": v("gradient-to"),
        ...toneColors,
        "border-strong": v("border-strong"),
        placeholder: v("placeholder"),
        disabled: { DEFAULT: v("disabled"), surface: v("disabled-surface") },
        link: v("link"),
        "focus-ring": v("focus-ring"),
        scrim: v("scrim"),
        "on-media": v("on-media"),
        surface: { "1": v("surface1"), "2": v("surface2"), "3": v("surface3") },
      },
      // 0.7.4: `destructive` bir DOLGU rengidir (bg/border/ring/fill/stroke değişmez). Yalnız
      // METİN rengi (`text-destructive`) metin-güvenli `--destructive-text`'e bağlanır: tüm
      // temalarda background/card/popover/muted ve destructive tint'lerinde ≥ 4.5:1. Sınıf adı
      // aynı kalır (tailwind-merge etkilenmez). İç içe var() yedeği BİLİNÇLİ olarak yok:
      // Tailwind v3 onu ayrıştıramaz ve `text-destructive/50` gibi opaklık sınıfları üretilmez.
      // Preset ile themes.css aynı pakette yayınlanır, --destructive-text her zaman tanımlıdır.
      textColor: {
        destructive: {
          DEFAULT: v("destructive-text"),
          foreground: v("destructive-foreground"),
        },
      },
      // Çıplak `border` (ve preflight'ın `*` kuralı) Tailwind'in gray-200'ü
      // (#e5e7eb) yerine tema kenar rengini kullansın; dark mode'da da doğru.
      borderColor: { DEFAULT: v("border") },
      zIndex: Object.fromEntries(Object.entries(scales.zIndex).map(([k, z]) => [k, String(z)])),
      transitionDuration: Object.fromEntries(
        Object.entries(scales.motion.duration).map(([k, ms]) => [k, `${ms}ms`]),
      ),
      transitionTimingFunction: { ...scales.motion.easing },
      opacity: Object.fromEntries(Object.entries(scales.opacity).map(([k, o]) => [k, String(o)])),
      /** text-2xs = 11px; satır yüksekliği bilinçli olarak verilmez (text-[11px] ile birebir) */
      fontSize: { "2xs": `${scales.fontSize["2xs"]! / 16}rem` },
      ringWidth: { focus: `${scales.focusRing.width}px` },
      ringOffsetWidth: { focus: `${scales.focusRing.offset}px` },
      size: Object.fromEntries(Object.entries(scales.iconSize).map(([k, px]) => [`icon-${k}`, `${px / 16}rem`])),
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
      },
      fontFamily: {
        sans: "var(--font-sans)",
        serif: "var(--font-serif)",
        mono: "var(--font-mono)",
        display: "var(--font-display)",
      },
      backgroundImage: {
        "brand-gradient":
          "linear-gradient(135deg, hsl(var(--gradient-from)), hsl(var(--gradient-to)))",
        /** Buton cilası: üstten hafif ışık — her düz rengin üzerinde çalışır */
        "sheen": "linear-gradient(to bottom, rgb(255 255 255 / 0.12), transparent 55%)",
        /** Aurora mesh: tema gradyan renklerinden yumuşak çok-noktalı bulut */
        "aurora":
          "radial-gradient(40% 55% at 20% 25%, hsl(var(--gradient-from) / 0.55), transparent 70%), radial-gradient(45% 50% at 80% 20%, hsl(var(--gradient-to) / 0.50), transparent 70%), radial-gradient(50% 60% at 60% 90%, hsl(var(--primary) / 0.35), transparent 70%)",
        /** Dönen konik marka gradyanı — animasyonlu kenarlıklar için */
        "conic-brand":
          "conic-gradient(from var(--border-angle, 0deg), transparent 0%, hsl(var(--gradient-from)) 20%, hsl(var(--gradient-to)) 40%, transparent 55%)",
        /** İnce grain/noise dokusu (SVG data-URI, temadan bağımsız) */
        "grain":
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.4'/%3E%3C/svg%3E\")",
      },
      /** Tema-tonlu katmanlı gölgeler — --shadow-color temadan gelir */
      boxShadow: {
        sm: scales.elevation["1"].web,
        DEFAULT: scales.elevation["2"].web,
        md: scales.elevation["3"].web,
        lg: scales.elevation["4"].web,
        xl: scales.elevation["5"].web,
        "2xl": "0 32px 64px -16px hsl(var(--shadow-color) / 0.32)",
        glow: "0 0 0 1px hsl(var(--primary) / 0.12), 0 8px 24px -4px hsl(var(--primary) / 0.35)",
        inner: "inset 0 2px 4px 0 hsl(var(--shadow-color) / 0.08)",
        none: "none",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        /** Yatay sonsuz kayan şerit — Marquee */
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "marquee-vertical": {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(-50%)" },
        },
        /** Aurora bulutunun yavaş kayması */
        aurora: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)", opacity: "0.9" },
          "50%": { transform: "translate3d(2%,-2%,0) scale(1.08)", opacity: "1" },
        },
        /** Konik kenarlık dönüşü (ShineBorder) — @property olmadan da bg-position ile */
        "shine-border": {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        /** Buton cila süpürmesi (ShimmerButton) */
        "shine-sweep": {
          "0%": { transform: "translateX(-120%) skewX(-12deg)" },
          "60%, 100%": { transform: "translateX(220%) skewX(-12deg)" },
        },
        /** Yumuşak parıltı nabzı (glow) */
        "glow-pulse": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        shimmer: "shimmer 1.8s linear infinite",
        "fade-up": "fade-up 0.35s ease-out both",
        marquee: "marquee var(--marquee-duration, 30s) linear infinite",
        "marquee-vertical":
          "marquee-vertical var(--marquee-duration, 30s) linear infinite",
        aurora: "aurora 12s ease-in-out infinite",
        "shine-border": "shine-border 4s linear infinite",
        "shine-sweep": "shine-sweep 3.5s ease-in-out infinite",
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
      },
    },
    screens: Object.fromEntries(
      Object.entries(scales.breakpoints).map(([k, px]) => [k, `${px}px`]),
    ),
  },
};

export default dsPreset;
