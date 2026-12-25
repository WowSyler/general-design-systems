# Yeni tema ekleme rehberi

Bu rehber `@wowsyler/ds-tokens`'a yeni bir proje teması eklemeyi adım adım anlatır. Tema eklemek yalnızca
**çekirdek renkleri, tipografiyi ve yarıçapı** yazmak demektir. Türetilmiş token'lar, CSS, Tailwind,
DTCG ve React Native çıktıları otomatik üretilir. Kontrast testleri yeni temayı kendiliğinden kapsar.

> **Not (2026-12-06):** `origin/main`'de bu rehberden bağımsız olarak 6. tema `textmanipulator` eklenmiş
> ve yayınlanmıştır (0.2.0–0.3.0). Yerel dal birleştirildiğinde bir sonraki tema 7. olur. Adımlar aynıdır.
>
> **Not (0.4.0):** 7. tema `inspectrelease` (InspectRelease, `browser-compare`) bu rehberle eklendi:
> değerler uygulamanın `globals.css` HSL değişkenlerinden `hslToHex` ile çevrildi, eşiği tutmayan iki light
> değer (`info`, `chart2`) `ensureContrast` ile koyulaştırıldı. Gerçek bir örnek olarak `src/themes/inspectrelease.ts`'e bakın.

İçindekiler:

- [1. Tema şekli (`ThemeDefinition`)](#1-tema-şekli-themedefinition)
- [2. Adımlar](#2-adımlar)
- [3. Türetilmiş token'lar ve `extended`](#3-türetilmiş-tokenlar-ve-extended)
- [4. Testlerin doğruladıkları](#4-testlerin-doğruladıkları)
- [5. Fontlar](#5-fontlar)
- [6. Üretilen çıktılar](#6-üretilen-çıktılar)
- [7. Tema adını listeleyen yerler](#7-tema-adını-listeleyen-yerler)
- [8. Çalışılmış örnek: `atlas`](#8-çalışılmış-örnek-atlas)
- [9. Uygulamanın kendi teması varsa (köprü)](#9-uygulamanın-kendi-teması-varsa-köprü)

---

## 1. Tema şekli (`ThemeDefinition`)

Kaynak: `packages/tokens/src/types.ts`.

```ts
interface ThemeDefinition {
  name: string;          // kebab-case makine adı → CSS sınıfı `theme-<name>`, dosya adı `<name>.ts`
  label: string;         // insan okunur ad (ThemeSelect, Storybook)
  project: string;       // temanın ait olduğu proje/klasör
  colors: { light: ColorTokens; dark: ColorTokens };
  typography: { fontSans: string; fontSerif: string; fontMono: string; fontDisplay: string };
  radius: { base: number }; // px, 0–32; --radius'a eşlenir, sm/md/lg/xl/2xl bundan türer
  extended?: { light?: Partial<ExtendedColorTokens>; dark?: Partial<ExtendedColorTokens> };
}
```

`ColorTokens` her mod için **41 zorunlu anahtardır**. Hepsi `#rrggbb` biçiminde olmalı (kısa hex, `rgb()` ya da
alfa kabul edilmez). Fazla anahtar da test hatasıdır.

| Grup | Anahtarlar |
|---|---|
| Zemin | `background`, `foreground`, `card`, `cardForeground`, `popover`, `popoverForeground` |
| Eylem | `primary`, `primaryForeground`, `secondary`, `secondaryForeground`, `muted`, `mutedForeground`, `accent`, `accentForeground` |
| Durum | `destructive`, `success`, `warning`, `info` + her birinin `…Foreground`'u |
| Kenar | `border`, `input`, `ring` |
| Grafik | `chart1` … `chart5` |
| Kenar çubuğu | `sidebar`, `sidebarForeground`, `sidebarPrimary`, `sidebarPrimaryForeground`, `sidebarAccent`, `sidebarAccentForeground`, `sidebarBorder`, `sidebarRing` |
| Marka | `gradientFrom`, `gradientTo`, `shadowColor` (gölge boyası: gri değil, tema tonunda koyu renk) |

İsteğe bağlı (0.5.1): `cta`, `ctaForeground`. Bunlar Button `variant="cta"` vurgu çiftidir. Verilmezse
`resolveColors` `accent` / `accentForeground` değerini kullanır. Verilirse ikisini birlikte verin;
`ctaForeground / cta` ≥ 4.5:1 olmalıdır (`test/contrast.test.ts`). Şu an yalnız `glowscan` tanımlar.

## 2. Adımlar

1. **Tema dosyası:** `packages/tokens/src/themes/<ad>.ts`. Dosya adı `name` ile **birebir aynı** olmalı
   (otomatik keşif testi bunu karşılaştırır). Var olan bir temayı (ör. `fisly.ts`) kopyalayıp başlayın.
2. **Kayıt defteri:** `packages/tokens/src/themes/index.ts` → import edin, `export { … }` satırına ve
   `themes` dizisine ekleyin. Dizi sırası `ThemeSelect` ve dokümanlardaki sıradır.
3. **Adlı export:** `packages/tokens/src/index.ts` → `export { …, <ad> } from "./themes/index.js"`
   (diğer temalar gibi tek başına import edilebilsin).
4. **Fontlar** (gerekiyorsa): bkz. [§ 5](#5-fontlar).
5. **Derle ve test et:**

   ```bash
   pnpm --filter @wowsyler/ds-tokens build      # tsc + scripts/build.mjs → dist/css, dist/tokens
   pnpm --filter @wowsyler/ds-tokens test       # kontrast + sözleşme + çıktı testleri
   pnpm --filter @wowsyler/ds-ui build          # styles.css yeni tema sınıfını içersin
   ```

6. **Storybook ve dokümanlar:** [§ 7](#7-tema-adını-listeleyen-yerler) listesindeki yerleri güncelleyin.
7. **Changeset:** `pnpm changeset` → `@wowsyler/ds-tokens` için `minor` ("<Ad> teması eklendi"). Sabit grup
   olduğundan üç paket birlikte yükselir.

## 3. Türetilmiş token'lar ve `extended`

`src/derive.ts` → `resolveColors(theme, mode)` = çekirdek renkler + `deriveExtendedColors(core)` + `theme.extended?.[mode]`.
Tüm çıktılar (CSS, native, DTCG, v4 köprüsü) bu fonksiyonu kullanır.

| Türetilen | Nasıl |
|---|---|
| `{primary,success,warning,destructive,info}Subtle` | ton ile zeminin karışımı (light %10, dark %18) |
| `…SubtleForeground` | ton rengi, subtle zemine **≥ 4,5:1 olana kadar** koyulaştırılır/açılır (`ensureContrast`) |
| `…Border` | ton ile zeminin karışımı (light %35, dark %45) |
| `destructiveText` (0.7.4) | `destructive`, bileşenlerin hata metnini çizdiği tüm zeminlerde **≥ 4,5:1 olana kadar** zeminin tersine itilir (`ensureContrastOnAll`); yetiyorsa aynı kalır. Zeminler: background/card/popover/`muted`, bunların `/10`–`/15` destructive tint'i, iç içe tint'ler, `bg-warning/10`, `bg-success/10` ve `destructiveSubtle` (liste: `destructiveTextBackdrops`; `accent` yok). `text-destructive` (v3 preset), `--destructive-text`, v4 `--color-destructive-text`, native `colors.destructiveText` buna bağlıdır |
| `borderStrong` | `input`, zemine ≥ 3:1'e çekilir (form kontrol kenarlığı) |
| `placeholder` | `mutedForeground`, zemine ≥ 4,5:1'e çekilir |
| `link` | `primary`, zemine ≥ 4,5:1'e çekilir |
| `disabled`, `disabledSurface` | ön plan ile zeminin karışımı |
| `focusRing` | `ring` |
| `scrim`, `onMedia` | sabit `#000000`, `#FFFFFF` |
| `surface1/2/3` | `card` + ön plana doğru %3,5/%7 (dark %6/%11) |
| `chart6/7/8` | `chart1/2/3`'ün tonu döndürülür, zemine ≥ 3:1'e çekilir |
| `chartGrid`, `chartAxis` | `border`, `mutedForeground` |
| `chartSeq1–5` | zeminden `primary`'ye 5 adım |
| `chartDiv1–5` | `destructive` ↔ nötr ↔ `primary` |

Türetilen bir değer tasarıma uymuyorsa (ör. markanın link rengi farklıysa) `extended` ile ezin:

```ts
extended: { light: { link: "#0B5CFF" }, dark: { link: "#7AA7FF" } },
```

Ezilen değer de kontrast testine girer.

## 4. Testlerin doğruladıkları

Yeni tema `themes` dizisine girdiği anda aşağıdaki testlerin hepsi onu kapsar. Ek test yazmanız gerekmez.

| Dosya | Kontrol |
|---|---|
| `test/themes.test.ts` | `src/themes/*.ts` dosyaları = kayıt defteri adları (otomatik keşif). Adlar benzersiz, kebab-case. Her modda 41 anahtar tam ve geçerli hex. Light/dark `background` ve `foreground` farklı. Tipografi dolu, `radius.base` 0–32. |
| `test/contrast.test.ts` | **Metin ≥ 4,5:1:** `foreground/background`, `cardForeground/card`, `popoverForeground/popover`, her `xForeground/x` (primary, secondary, accent, destructive, success, warning, info), `mutedForeground` → `muted`, `background`, `card`; sidebar çiftleri. **`destructiveText`** (0.7.4) yukarıdaki tüm hata metni yüzeylerinde ≥ 4,5:1. **Metin dışı ≥ 3:1:** `ring`, `primary`, `destructive`, `success`, `warning`, `info` → `background`; `sidebarRing/sidebar`. |
| `test/tokens-v2.test.ts` | **Türetilmişler:** `…SubtleForeground/…Subtle` ve `placeholder`, `link` ≥ 4,5:1. `borderStrong`, `focusRing` ve **`chart1`–`chart8` zemine ≥ 3:1**. `surface1/2/3` birbirinden ayırt edilebilir. 8 grafik rengi benzersiz. DTCG JSON geçerli. |
| `test/outputs.test.ts` | Her token light ve dark CSS bloğunda var. Derlenmişse `themes.css` her temayı import ediyor. Native tema çözülüyor. |

En sık takılan noktalar:

- **`chart1`–`chart5` zemine karşı ≥ 3:1 olmalı.** Light temalarda pastel grafik renkleri kalır (Faz 1'de beş temada
  bu yüzden koyulaştırma yapıldı). Türetilen `chart6–8` otomatik düzeltilir, çekirdek beş renk düzeltilmez.
- `warning` + beyaz metin çoğu sarıda 4,5:1'i tutmaz. Light'ta koyu amber (`#B45309`), dark'ta açık amber ve koyu ön plan kullanın.
- `destructive` bir **dolgu** rengidir; metin olarak AA tutması gerekmez (yalnız zemine ≥ 3:1). Hata metni için
  `destructiveText` otomatik türetilir; elle ezerseniz (`extended`) aynı kontrast testine girer.
- Dark modda `primaryForeground` genellikle koyu renktir (açık primary üstünde beyaz metin tutmaz).
- `mutedForeground` üç zemine birden (`muted`, `background`, `card`) karşı ≥ 4,5:1 olmalı.

## 5. Fontlar

- Tema yalnızca CSS `font-family` listesini taşır. Dosyalar `packages/tokens/fonts/` altında yerel woff2'dir
  (Google Fonts'tan latin + latin-ext). `fonts/fonts.css` `@font-face` tanımlarını toplar ve
  `@wowsyler/ds-tokens/fonts.css` olarak dağıtılır.
- Hâlihazırda bulunan aileler: Archivo, Archivo Black, Bricolage Grotesque, Cormorant Garamond, Fraunces,
  IBM Plex Mono, IBM Plex Sans, JetBrains Mono, Manrope, Playfair Display, Plus Jakarta Sans, Sora.
  Bunlardan birini kullanıyorsanız ek iş yoktur.
- Yeni aile için: woff2 dosyalarını (kullanılan ağırlıklar × latin/latin-ext) `fonts/` altına koyun, aynı
  biçimde `@font-face` bloklarını (`font-display: swap`, `unicode-range`) `fonts.css`'e ekleyin.
  Listeyi her zaman sistem yedeğiyle bitirin (`…, ui-sans-serif, system-ui, sans-serif`).
- Serif kullanmayan temalar `fontSerif`'e `ui-serif, Georgia, serif` yazar. `fontDisplay` çoğunlukla
  `fontSans` ya da `fontSerif` ile aynıdır.
- Claude Design paketi fontları `.design-sync/config.json` → `extraFonts: ["../tokens/fonts/fonts.css"]`
  üzerinden alır. `fonts.css`'e eklenen aile otomatik gider.
- React Native fontları pakete gömülmez. Uygulama `expo-font` ile yükler ve `NativeThemeProvider fonts={…}` ile bağlar.

## 6. Üretilen çıktılar

`pnpm --filter @wowsyler/ds-tokens build` (`tsc` + `scripts/build.mjs`) tema listesini dolaşır:

| Çıktı | İçerik |
|---|---|
| `dist/css/<ad>.css` | `.theme-<ad>, [data-theme="<ad>"]` + `.dark` blokları, tüm çekirdek + türetilmiş renkler (HSL üçlüsü), font aileleri, `--radius` |
| `dist/css/themes.css` | `scales.css` + her temanın `@import`'u (yeni tema otomatik eklenir) |
| `dist/css/v4-bridge.css` | Tailwind v4 `@theme inline` köprüsü (tema bağımsız; değişmez) |
| `dist/tokens/<ad>.json` | W3C DTCG JSON (Figma / Tokens Studio / Style Dictionary) |
| `dist/native` | `resolveNativeTheme(theme, mode)` — RN `NativeThemeProvider theme="<ad>"` doğrudan çalışır |
| Tailwind preset | Renkler CSS değişkenine bağlı olduğu için **değişmez**. Yeni sınıf gerekmez. |

`@wowsyler/ds-ui/styles.css` `tokens/dist/css/themes.css`'i içe aldığı için, tokens'tan sonra ui'yi de
derleyin. Web'de `DsThemeProvider defaultTheme="<ad>"` ya da `<html class="theme-<ad>">` yeterlidir.

## 7. Tema adını listeleyen yerler

Kodda tema adına bağlı mantık yoktur (`DsThemeProvider theme` ve `NativeThemeProvider theme` `string` alır).
Ancak şu listeler elle güncellenir:

| Yer | Ne |
|---|---|
| `apps/storybook/.storybook/preview.tsx` | `globalTypes.theme.toolbar.items` → `{ value: "<ad>", title: "<Ad>" }` |
| `apps/storybook/src/stories/theme-showcase-gallery.stories.tsx` | yeni tema için bir story (`args: { theme, label }`) |
| `packages/ui/src/components/theme/theme-showcase.tsx` | `ThemeShowcaseProps.theme` JSDoc'undaki ad listesi |
| `README.md` | tema tablosu ve "5 ThemeDefinition" sayısı |
| `docs/kurulum.md` | § 8 `defaultTheme` değerleri, paket tablosundaki tema sayısı |
| `.design-sync/conventions.md` | `defaultTheme` açıklaması (Claude Design'a giden README başlığı) |

Claude Design: `.design-sync/config.json` → `provider.props.defaultTheme` önizlemelerin **tek** temasıdır
(`deploylens`). Yeni tema eklemek onu değiştirmeyi gerektirmez. Tema CSS'i pakete otomatik girer ve tasarımcı
`defaultTheme="<ad>"` yazarak kullanır. Ardından re-sync yapın (bkz. `.design-sync/NOTES.md`).

## 8. Çalışılmış örnek: `atlas`

Teal marka, slate nötrler, Manrope. Aşağıdaki dosya `ThemeDefinition` tipine karşı derlendi ve
`resolveColors` + `contrastRatio` ile yukarıdaki tüm test çiftlerinden geçti (light: primary/zemin 5,47,
en düşük grafik rengi 3,12. Dark: primary/zemin 10,12, en düşük grafik 4,14).

```ts
// packages/tokens/src/themes/atlas.ts
import type { ThemeDefinition } from "../types.js";

/**
 * Atlas — örnek proje. Marka: teal; nötrler slate.
 * Light primary #0F766E beyaz üstünde 5.47:1 (AA); dark primary #2DD4BF.
 */
export const atlas: ThemeDefinition = {
  name: "atlas",
  label: "Atlas",
  project: "atlas-app",
  colors: {
    light: {
      background: "#FFFFFF",
      foreground: "#0F172A",
      card: "#FFFFFF",
      cardForeground: "#0F172A",
      popover: "#FFFFFF",
      popoverForeground: "#0F172A",
      primary: "#0F766E",
      primaryForeground: "#FFFFFF",
      secondary: "#F1F5F9",
      secondaryForeground: "#1E293B",
      muted: "#F1F5F9",
      mutedForeground: "#475569",
      accent: "#F0FDFA",
      accentForeground: "#115E59",
      destructive: "#DC2626",
      destructiveForeground: "#FFFFFF",
      success: "#15803D",
      successForeground: "#FFFFFF",
      warning: "#B45309",
      warningForeground: "#FFFFFF",
      info: "#2563EB",
      infoForeground: "#FFFFFF",
      border: "#E2E8F0",
      input: "#CBD5E1",
      ring: "#0F766E",
      chart1: "#0F766E",
      chart2: "#2563EB",
      chart3: "#B45309",
      chart4: "#7C3AED",
      chart5: "#DC2626",
      sidebar: "#F8FAFC",
      sidebarForeground: "#0F172A",
      sidebarPrimary: "#0F766E",
      sidebarPrimaryForeground: "#FFFFFF",
      sidebarAccent: "#F0FDFA",
      sidebarAccentForeground: "#115E59",
      sidebarBorder: "#E2E8F0",
      sidebarRing: "#0F766E",
      gradientFrom: "#0F766E",
      gradientTo: "#14B8A6",
      shadowColor: "#134E4A",
    },
    dark: {
      background: "#0B1120",
      foreground: "#F1F5F9",
      card: "#111827",
      cardForeground: "#F1F5F9",
      popover: "#111827",
      popoverForeground: "#F1F5F9",
      primary: "#2DD4BF",
      primaryForeground: "#042F2E",
      secondary: "#1E293B",
      secondaryForeground: "#F1F5F9",
      muted: "#1E293B",
      mutedForeground: "#94A3B8",
      accent: "#134E4A",
      accentForeground: "#CCFBF1",
      destructive: "#F87171",
      destructiveForeground: "#450A0A",
      success: "#4ADE80",
      successForeground: "#052E16",
      warning: "#FBBF24",
      warningForeground: "#451A03",
      info: "#60A5FA",
      infoForeground: "#172554",
      border: "#334155",
      input: "#475569",
      ring: "#2DD4BF",
      chart1: "#2DD4BF",
      chart2: "#60A5FA",
      chart3: "#FBBF24",
      chart4: "#A78BFA",
      chart5: "#F87171",
      sidebar: "#111827",
      sidebarForeground: "#F1F5F9",
      sidebarPrimary: "#2DD4BF",
      sidebarPrimaryForeground: "#042F2E",
      sidebarAccent: "#134E4A",
      sidebarAccentForeground: "#CCFBF1",
      sidebarBorder: "#334155",
      sidebarRing: "#2DD4BF",
      gradientFrom: "#14B8A6",
      gradientTo: "#2DD4BF",
      shadowColor: "#020617",
    },
  },
  typography: {
    fontSans: "Manrope, ui-sans-serif, system-ui, sans-serif",
    fontSerif: "ui-serif, Georgia, serif",
    fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    fontDisplay: "Manrope, ui-sans-serif, system-ui, sans-serif",
  },
  radius: { base: 10 },
};
```

```ts
// packages/tokens/src/themes/index.ts
import { atlas } from "./atlas.js";
export { deploylens, dolap, randevu, glowscan, fisly, atlas };
export const themes: readonly ThemeDefinition[] = [deploylens, dolap, randevu, glowscan, fisly, atlas];

// packages/tokens/src/index.ts
export { themes, getTheme, deploylens, dolap, randevu, glowscan, fisly, atlas, type ThemeName } from "./themes/index.js";
```

```tsx
// Kullanım — web
<DsThemeProvider defaultTheme="atlas" defaultMode="system">…</DsThemeProvider>
// Kullanım — RN
<NativeThemeProvider theme="atlas" mode="system">…</NativeThemeProvider>
```

Manrope ve JetBrains Mono `fonts.css`'te zaten olduğu için font adımı yoktur.

Kontrast denetimini test çalıştırmadan, taslak aşamasında hızlıca yapmak için:

```js
// repo kökünde: pnpm --filter @wowsyler/ds-tokens build && node --input-type=module -e '…'
import { resolveColors, contrastRatio, atlas } from "./packages/tokens/dist/index.js";
const c = resolveColors(atlas, "light");
console.log(contrastRatio(c.primaryForeground, c.primary), contrastRatio(c.chart3, c.background));
```

## 9. Tema uygulamanın kendi reposunda

**Varsayılan yol budur.** Tek bir uygulamanın kullandığı tema bu pakete eklenmez; uygulama kendi `ThemeDefinition`
nesnesini kendi reposunda tutar. Yeni proje için paket sürümü çıkmaz. Pakete tema (bu rehberin §1–§8'i) yalnızca
birden çok uygulama aynı temayı kullanacaksa eklenir. Pakette bugün bulunan 8 tema yerinde kalır ve desteklenir; onları kullanan
uygulamaların taşınması gerekmez (karar 2026-12-22). Renkleri sık değişecek bir uygulama isterse aşağıdaki yola geçer.

### Web

1. Uygulamada `theme/definition.mjs`: `ThemeDefinition` (light + dark renkler, `radius`, yazı tipleri).
2. Küçük bir üretici betik, `@wowsyler/ds-tokens`'ın `themeToCss(theme)` çıktısını uygulamanın CSS'ine yazar
   (`.theme-<ad>` ve `.dark` blokları). Üretilen dosya commit edilir, CI'da `--check` ile karşılaştırılır.
3. `<html class="theme-<ad>">`; koyu mod için `.dark` sınıfı eklenir.
4. Uygulamanın testinde `expect(checkThemeContrast(theme)).toEqual([])` (`@wowsyler/ds-tokens` ≥ 0.10.0).

Çalışan örnek: `all-in-observability` → `web/theme/`.

**Tailwind 4 uyarısı.** DS stilleri Tailwind 3 ile derlenir ve `transform: translate(...)` yazar; Tailwind 4 aynı
sınıf için ayrı `translate:` özelliğini yazar. Sınıf iki yerde de üretilirse kaydırma **iki kez** uygulanır (ortalanan
diyalog ekran dışına kayar). Uygulama kaynağında `translate-*`, `scale-*`, `rotate-*` sınıflarını kullanmayın;
ESLint ile yasaklayın.

### React Native (köprü)

Uygulamanın zaten bir tema nesnesi varsa (NovaDermIQ, Fisly mobil) **tema köprüsü** kullanın:
`NativeThemeProvider overrides={{ light: createThemeBridge(appLight, mapping), dark: … }}`
(ayrıntı: `docs/migration-0.2.md` → Faz 5f → "Tema köprüsü"). Köprüde kontrast testi kendiliğinden çalışmaz;
denetim uygulamanın sorumluluğundadır.
