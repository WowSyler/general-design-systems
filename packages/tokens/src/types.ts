/**
 * Semantik token sözleşmesi — her tema bu şemayı doldurur.
 * Bileşenler yalnızca bu semantik isimleri tüketir; ham renk asla kullanılmaz.
 * Renk değerleri kaynakta hex (#rrggbb) tutulur; build aşamasında
 * CSS custom property (web) ve TS objesi (React Native) olarak üretilir.
 */

export interface ColorTokens {
  background: string;
  foreground: string;

  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;

  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;

  destructive: string;
  destructiveForeground: string;
  success: string;
  successForeground: string;
  warning: string;
  warningForeground: string;
  info: string;
  infoForeground: string;

  border: string;
  input: string;
  ring: string;

  /** Grafik/veri görselleştirme paleti (ör. Fisly harcama grafikleri) */
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;

  /** Dashboard/admin kabuğu (DeployLens, Randevu admin) */
  sidebar: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarAccentForeground: string;
  sidebarBorder: string;
  sidebarRing: string;

  /** Marka gradyanı (ör. GlowScan premium yüzeyler, CTA'lar) */
  gradientFrom: string;
  gradientTo: string;

  /** Gölge boyama rengi — tema kimliğine göre tonlanmış derinlik (gri değil) */
  shadowColor: string;

  /**
   * İsteğe bağlı (0.5.1): vurgu CTA'sı (Button `variant="cta"`). Verilmezse
   * `resolveColors` `accent` / `accentForeground` çiftine düşer; tüm çıktılarda
   * (CSS `--cta`, native `colors.cta`) her tema için değer bulunur.
   */
  cta?: string;
  ctaForeground?: string;
}

type ToneName = "primary" | "success" | "warning" | "destructive" | "info";

/**
 * Türetilmiş semantik token'lar (src/derive.ts). Tema dosyaları bunları yazmaz;
 * çekirdek renklerden üretilir, istenirse `ThemeDefinition.extended` ile ezilir.
 */
export type ExtendedColorTokens = {
  /** Tonlu yüzey (soft rozet/callout zemini) */
  [K in `${ToneName}Subtle`]: string;
} & {
  /** Tonlu yüzey üzerindeki metin (≥ 4.5:1 garantili) */
  [K in `${ToneName}SubtleForeground`]: string;
} & {
  /** Tonlu kenarlık */
  [K in `${ToneName}Border`]: string;
} & {
  /**
   * 0.7.4 — Hata METNİ (`text-destructive`, native `colors.destructiveText`). `destructive`
   * dolgu rengidir; bu token background/card/popover/muted üzerinde, bunların `bg-destructive/10`–`/15`
   * tint'lerinde (iç içe olanlar dahil), `bg-warning/10`, `bg-success/10` ve `destructiveSubtle`
   * üzerinde ≥ 4.5:1 garantilidir (tam liste: `destructiveTextBackdrops`). `accent` kapsam dışıdır. Zaten yetiyorsa
   * `destructive` ile aynıdır.
   */
  destructiveText: string;
  /** Form kontrol kenarlığı — zemine ≥ 3:1 (WCAG 1.4.11) */
  borderStrong: string;
  /** Placeholder metni — zemine ≥ 4.5:1 */
  placeholder: string;
  /** Devre dışı metin/ikon */
  disabled: string;
  /** Devre dışı kontrol zemini */
  disabledSurface: string;
  /** Satır içi bağlantı — zemine ≥ 4.5:1 */
  link: string;
  /** Odak halkası */
  focusRing: string;
  /** Modal/sheet arka örtüsü (opacity.scrim ile kullanılır) */
  scrim: string;
  /** Görsel/video üzerindeki metin ve ikon */
  onMedia: string;
  /** Yüzey katmanları: 1 kart, 2 yükseltilmiş/hover, 3 overlay vurgusu */
  surface1: string;
  surface2: string;
  surface3: string;
  /** Kategorik palet genişletmesi (chart1–5 + 6–8 = 8 renk) */
  chart6: string;
  chart7: string;
  chart8: string;
  chartGrid: string;
  chartAxis: string;
  /** Sıralı rampa (düşük → yüksek) */
  chartSeq1: string;
  chartSeq2: string;
  chartSeq3: string;
  chartSeq4: string;
  chartSeq5: string;
  /** Iraksak rampa (negatif → nötr → pozitif) */
  chartDiv1: string;
  chartDiv2: string;
  chartDiv3: string;
  chartDiv4: string;
  chartDiv5: string;
};

export type ResolvedColorTokens = ColorTokens & ExtendedColorTokens;

export interface TypographyTokens {
  /** Gövde metni yazı ailesi (CSS font-family listesi) */
  fontSans: string;
  /** Vurgu/başlık serif ailesi — kullanmayan temalar sans ile doldurur */
  fontSerif: string;
  /** Eş aralıklı aile (kod, tutar/tablo hizalama) */
  fontMono: string;
  /** Büyük başlık/display ailesi — çoğu temada fontSans veya fontSerif ile aynı */
  fontDisplay: string;
}

export interface RadiusTokens {
  /** Temel yarıçap (px) — shadcn --radius'a eşlenir; sm/md/lg bundan türetilir */
  base: number;
}

export interface ThemeDefinition {
  /** Makine adı: kebab-case (ör. "glowscan") — CSS sınıfı `theme-<name>` olur */
  name: string;
  /** İnsan okunur ad (ör. "GlowScan") */
  label: string;
  /** Temanın ait olduğu proje klasörü / açıklaması */
  project: string;
  colors: {
    light: ColorTokens;
    dark: ColorTokens;
  };
  typography: TypographyTokens;
  radius: RadiusTokens;
  /** İsteğe bağlı: türetilmiş token'ları tema özelinde ezmek için */
  extended?: {
    light?: Partial<ExtendedColorTokens>;
    dark?: Partial<ExtendedColorTokens>;
  };
}

/** Tek yükselti seviyesi — web gölgesi ve RN shadow/elevation aynı kaynaktan */
export interface ElevationLevel {
  /** Web box-shadow (tema-tonlu, --shadow-color kullanır) */
  web: string;
  /** RN: shadowOpacity / shadowRadius / offsetY / Android elevation */
  native: { opacity: number; radius: number; offsetY: number; elevation: number };
}

/** Kompozit metin stili */
export interface TextStyleToken {
  fontSize: number;
  lineHeight: number;
  fontWeight: number;
  letterSpacing: number;
  family: "sans" | "display" | "mono" | "serif";
}

/** Tüm temaların paylaştığı, temadan bağımsız ölçekler */
export interface SharedScales {
  /** 4px taban aralık ölçeği */
  spacing: Record<string, number>;
  /** Yazı boyutu ölçeği (px) */
  fontSize: Record<string, number>;
  /** Satır yüksekliği çarpanları */
  lineHeight: Record<string, number>;
  /** Yazı ağırlıkları */
  fontWeight: Record<string, number>;
  /** Responsive kırılım noktaları (px) — web */
  breakpoints: Record<string, number>;
  /** Harf aralığı (em) */
  letterSpacing: Record<string, number>;
  /** Kompozit metin stilleri (display → caption) */
  textStyles: Record<
    "display" | "h1" | "h2" | "h3" | "h4" | "bodyLg" | "body" | "bodySm" | "label" | "caption" | "overline" | "code",
    TextStyleToken
  >;
  /** Tek yükselti ölçeği (0–5) — web ve native buradan üretilir */
  elevation: Record<"0" | "1" | "2" | "3" | "4" | "5", ElevationLevel>;
  /** z-index katmanları */
  zIndex: Record<"base" | "raised" | "dropdown" | "sticky" | "overlay" | "modal" | "popover" | "toast" | "tooltip", number>;
  /** Hareket: süre (ms) ve easing (cubic-bezier) */
  motion: {
    duration: Record<"instant" | "fast" | "base" | "slow" | "slower", number>;
    easing: Record<"standard" | "emphasized" | "decelerate" | "accelerate" | "linear", string>;
  };
  /** Opaklık seviyeleri */
  opacity: Record<"disabled" | "muted" | "scrim" | "hover" | "pressed", number>;
  /** Odak halkası */
  focusRing: { width: number; offset: number };
  /** Yoğunluk: kontrol yükseklikleri (px) */
  density: Record<"compact" | "comfortable", { sm: number; md: number; lg: number }>;
  /** İkon boyutları (px) */
  iconSize: Record<"xs" | "sm" | "md" | "lg" | "xl", number>;
}
