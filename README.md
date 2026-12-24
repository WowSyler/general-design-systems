# desing-systems

> 📚 **Canlı Storybook:** https://wowsyler.github.io/general-design-systems/
> — tüm web ve React Native bileşenleri, 5 tema × light/dark × LTR/RTL.

> **5 ürüne hizmet eden çok-temalı, çok-platformlu merkezi tasarım sistemi.**
> Tek semantik token şeması → proje başına tema (light + dark) → shadcn tabanlı
> **330 web bileşeni**, **100 React Native bileşeni** (+5 grafik) ve ~1.320
> story'lik canlı Storybook kataloğu. Web · tablet · mobil için mobil-öncelikli,
> erişilebilir (WCAG AA), sağdan sola (RTL) destekli, tema-agnostik bileşenler.
> **npmjs.com**'da herkese açık `@wowsyler/ds-*` paketleri olarak dağıtılır (token gerekmez).

<p>
  <img alt="Bileşen" src="https://img.shields.io/badge/web%20bile%C5%9Fen-330-0B5CFF">
  <img alt="RN" src="https://img.shields.io/badge/react%20native-100-7C3AED">
  <img alt="Tema" src="https://img.shields.io/badge/tema-5%20%C3%97%20light%2Fdark-047857">
  <a href="https://wowsyler.github.io/general-design-systems/"><img alt="Storybook" src="https://img.shields.io/badge/storybook-canl%C4%B1-FF4785"></a>
  <img alt="Story" src="https://img.shields.io/badge/storybook-~1320%20story-B34F82">
</p>

---

## İçindekiler

- [Genel bakış](#genel-bakış)
- [Temalar](#temalar)
- [Mimari](#mimari)
- [Paketler](#paketler)
- [Hızlı başlangıç](#hızlı-başlangıç)
- [Kullanım](#kullanım)
- [Tema yönetimi](#tema-yönetimi)
- [Responsive & adaptif tasarım](#responsive--adaptif-tasarım)
- [Erişilebilirlik](#erişilebilirlik)
- [Bileşen kataloğu](#bileşen-kataloğu)
- [Komutlar](#komutlar)
- [Proje yapısı](#proje-yapısı)
- [Genişletme](#genişletme)
- [Test, CI ve yayın](#test-ci-ve-yayın)
- [Konvansiyonlar](#konvansiyonlar)

---

## Genel bakış

`desing-systems`, birbirinden çok farklı beş ürünü **tek bir tasarım dili**
altında toplayan bir monorepo'dur. Amaç: her proje kendi marka kimliğini
(renk, tipografi, yoğunluk) korurken; bileşenler, tokenlar ve erişilebilirlik
kuralları tek kaynaktan yönetilir.

Her bileşen **semantik tokenlar** üzerine kuruludur — `bg-primary`,
`text-muted-foreground`, `border-border` gibi. Böylece aynı `<Button />`,
`theme-<ad>` sınıfı ve `dark` modu değiştiğinde **hiçbir class değişmeden**
beş temaya ve light/dark moda otomatik uyum sağlar.

| | |
|---|---|
| **Ürün sayısı** | 5 (web + mobil) |
| **Web bileşeni** | 330 (9 kategori) |
| **RN bileşeni** | 100 (+5 grafik, `./charts`) |
| **Tema** | 5 × (light + dark) |
| **Stack** | React 18/19 · Tailwind v3 (v4 köprüsü) · Radix · React Native |
| **Yeni bağımlılık politikası** | Sıfır ekstra runtime bağımlılığı — mevcut Radix/cva/lucide üzerine kurulu |

## Temalar

Her tema `@wowsyler/ds-tokens` içinde bir `ThemeDefinition` olarak tanımlanır ve
build sırasında CSS custom property, Tailwind preset ve RN tema objesi olarak
üretilir.

| Tema | Proje | Kimlik | Tipografi |
|---|---|---|---|
| `deploylens` | **DeployLens** — browser-compare (DevOps aracı) | Marka mavisi `#0B5CFF`, nötr gri eksen | Sans |
| `dolap` | **Dolap** — myDolapApp (C2C moda pazaryeri, web+mobil) | Violet `#7C3AED`, zinc nötrler | Sans |
| `randevu` | **Randevu** — appointment-global (rezervasyon) | Indigo `#4F46E5`, zinc nötrler | Sans |
| `glowscan` | **GlowScan** — face-analizy-app (cilt analizi) | Gül/leylak `#B34F82`, krem zemin | Serif |
| `fisly` | **Fisly** — gider-gelir-takibi-app (finans) | Zümrüt `#047857`/`#10B981`, slate | Sans |
| `textmanipulator` | **Text Manipulator** — textmanipulator.com (çevrimiçi metin araçları) | Logo violet `#6C30ED` → logo blue `#4E8EFF`, zinc nötrler | Sans |
| `inspectrelease` | **InspectRelease** — browser-compare (görsel regresyon / sürüm inceleme) | Neredeyse siyah primary `#171717` (dark'ta neredeyse beyaz), shadcn neutral; marka moru `#7C3BED` grafik/gradyanda | Sans (IBM Plex Sans + Archivo) |
| `seoloader` | **SEOLoader** — seo-world (çok projeli SEO denetim ve takip) | Teal `#0F766E`/`#2DD4BF`, teal → sky gradyan, slate nötrler | Sans (Plus Jakarta Sans) |

## Mimari

```
                       ┌─────────────────────┐
                       │     @wowsyler/ds-tokens      │  tek doğruluk kaynağı
                       │  ThemeDefinition ×5 │  (renk, ölçek, tipografi)
                       └──────────┬──────────┘
              ┌───────────────────┼───────────────────┐
              ▼                   ▼                   ▼
     dist/css/*.css      tailwind-preset        dist/native
   (CSS custom props)   (v3) + v4-bridge      (RN tema objeleri)
              │                   │                   │
              ▼                   ▼                   ▼
     ┌────────────────────────────────┐     ┌──────────────────┐
     │            @wowsyler/ds-ui              │     │  @wowsyler/ds-ui-native   │
     │  React + Tailwind v3 · 330     │     │  RN + StyleSheet │
     │  bileşen · DsThemeProvider     │     │  100 bileşen     │
     └────────────────┬───────────────┘     └──────────────────┘
                      ▼
              ┌──────────────┐
              │ apps/storybook│  5 tema × light/dark × responsive viewport
              └──────────────┘
```

Token akışı tek yönlüdür: **tokenlar değişir → tüm çıktılar yeniden üretilir →
bileşenler otomatik güncellenir.** Bileşenler asla sabit (hardcoded) renk
içermez.

## Paketler

- **`@wowsyler/ds-tokens`** — tek doğruluk kaynağı. Çıktılar: tema başına CSS custom
  properties (`dist/css/*.css`), Tailwind v3 preset (`/tailwind-preset`),
  Tailwind v4 köprüsü (`css/v4-bridge.css`), RN tema objeleri (`/native`).
  Ayrıca semantik ölçekler (`space`, `radius`, `fontSize`, `breakpoints`) ve
  tonlu gölgeler.
- **`@wowsyler/ds-ui`** — web bileşen havuzu (React + Tailwind v3). **330 bileşen**:
  45 shadcn primitifi (`ui`), 50 ek primitif (`ui-extras`), 17 layout, 13
  marketing, 17 commerce, 22 veri/grafik, 14 ikonik/imza, 149 kompozit, çoklu
  tema `DsThemeProvider`. 5 projeyi A-Z kapsar: arama/filtre, tarih/saat,
  bildirim, finans, DevOps-CI, booking, kamera-tarama, onboarding, ödeme,
  mobil-jest ve cihaza-uyarlanan (adaptif) desenler.
- **`@wowsyler/ds-ui-native`** — React Native bileşenleri (token + StyleSheet, NativeWind
  **yok**). `NativeThemeProvider` + **100 bileşen** (form, geri bildirim, yapı,
  navigasyon, domain) + `./charts` (DonutChart, ProgressRing, BarChart,
  LineChart; opsiyonel `react-native-svg`). Tablet uyarlaması
  (`useBreakpoint`, `useResponsiveValue`, `Show/Hide`, `NavigationRail`,
  `AdaptiveNavigation`), RTL (`useIsRTL`), ≥44pt dokunma hedefleri,
  reduced-motion desteği.
- **`apps/storybook`** (`@wowsyler/ds-storybook`, özel) — katalog: 5 tema ×
  light/dark × LTR/RTL × responsive viewport; web story'leri + `Native/*`
  story'leri (react-native-web ile).

## Hızlı başlangıç

**Bir projede kullanmak için** (ayrıntılar: [`docs/kurulum.md`](docs/kurulum.md)):

```bash
pnpm add @wowsyler/ds-ui @wowsyler/ds-tokens        # web
pnpm add @wowsyler/ds-ui-native @wowsyler/ds-tokens # Expo / React Native
```

**Bu repoda geliştirmek için:**

```bash
pnpm install
pnpm build        # paketleri derle (turbo)
pnpm storybook    # kataloğu aç → http://localhost:6006
```

## Kullanım

### Web — Tailwind v3

```ts
// tailwind.config.ts
import { dsPreset } from "@wowsyler/ds-tokens/tailwind-preset";

export default {
  presets: [dsPreset],
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
};
```

```tsx
import "@wowsyler/ds-tokens/css/themes.css";
import { DsThemeProvider, Button, Stat, DataTable } from "@wowsyler/ds-ui";

export function App() {
  return (
    <DsThemeProvider defaultTheme="dolap" defaultMode="system">
      <Button>Kaydet</Button>
    </DsThemeProvider>
  );
}
```

### Web — Tailwind v4 (ör. Greetside / Randevu admin)

`@wowsyler/ds-ui` Tailwind v3 ile derlenmiş hazır CSS'i iki biçimde dağıtır:

| Dosya | İçerik | Ne zaman |
|---|---|---|
| `@wowsyler/ds-ui/styles.css` | derlenmiş stiller + 5 tema (katmansız) | Tailwind'siz uygulama, DS stilleri tek kaynak |
| `@wowsyler/ds-ui/styles.layered.css` | aynısı, `@layer ds` + `@layer ds-variants` içinde | **Tailwind v4** veya kendi CSS'i DS'i ezmesi gereken uygulama |

Katmanlı dosyada (0.5.3) DS'in tema, preflight ve **varyantsız** sınıfları `ds` katmanında (base'in üstü,
uygulama utility'lerinin altı), **varyantlı** sınıfları (`md:block`, `hover:…`, `data-[…]:…`) `ds-variants`
katmanında (uygulama utility'lerinin üstü) durur. Böylece Tailwind'in "varyantsız < varyantlı" kuralı iki ayrı
derleme arasında da korunur: uygulamanın `.hidden`'ı DS `Sidebar`'ın `md:block`'unu ezmez, DS'in `.flex-col`'u
uygulamanın `lg:flex-row`'unu ezmez. `<Button className="bg-red-500">` gibi `className` ile verilen sınıflar
tailwind-merge ile çakışan DS sınıfını sildiği için kazanır. Ayrıntı, bilinen kalıntı ve eski sıra:
[`docs/kurulum.md` §6](docs/kurulum.md#6-tailwind-v4-projeleri). Tailwind v3 preset'i ve `content` taraması
gerekmez; v4 uygulamasında `tailwindcss` peer'i v4 olabilir.

```css
/* app/globals.css — Tailwind v4 */
@layer theme, base, ds, components, utilities, ds-variants;   /* EN BAŞTA: katman sırası */
@import "tailwindcss";
@import "@wowsyler/ds-tokens/css/v4-bridge.css";  /* bg-primary, text-muted-foreground… v4 utility'leri */
@import "@wowsyler/ds-ui/styles.layered.css";     /* DS stilleri + temalar: @layer ds + @layer ds-variants */
@import "@wowsyler/ds-tokens/css/randevu.css";    /* isteğe bağlı: tek tema token'ları (katmansız) */
```

- `@layer …;` satırı ilk satır olmalı: Tailwind'in katmanları önce bildirilirse `ds` sona eklenir ve
  utility'lerin üstüne çıkar. (`styles.layered.css` aynı satırı kendi başında da taşır; 0.5.2'nin beş katmanlı
  satırı da çalışır, `ds-variants` sona eklenir.)
- Tailwind'siz uygulama: `import "@wowsyler/ds-ui/styles.layered.css";` (veya `styles.css`) yeterli.
- Next.js'te CSS'i yalnızca bazı rotalara yüklemek için dosya `<link rel="stylesheet" precedence>` ile de
  verilebilir (Greetside `DsStylesheet` deseni); artık ayrı bir sarmalama betiği gerekmez.

### Alt girişler (alan paketleri)

Kök `@wowsyler/ds-ui` primitive + genel composite bileşenleri sunar. Alan bileşenleri alt girişlerdedir:

```ts
import { LineChart, DonutChart } from "@wowsyler/ds-ui/charts";
import { ProductCard, PriceTag } from "@wowsyler/ds-ui/commerce";
import { CiPipeline, LogViewer } from "@wowsyler/ds-ui/devtools";
import { TransactionRow } from "@wowsyler/ds-ui/finance";
import { FaceScanOverlay } from "@wowsyler/ds-ui/wellness";
import { PricingTable } from "@wowsyler/ds-ui/marketing";
import { AuroraBackground } from "@wowsyler/ds-ui/iconic";
import { Form, FormField, useForm, zodResolver } from "@wowsyler/ds-ui/form"; // + react-hook-form, @hookform/resolvers, zod
```

0.x'te alan bileşenleri kökten de export edilir; **1.0'da kökten kalkacak**. `Form` ailesi yalnızca
`/form`'dadır: `react-hook-form`, `@hookform/resolvers` ve `zod` isteğe bağlı peer dependency'dir.

### React Native

```tsx
import { NativeThemeProvider, Button, ListRow, BottomNav } from "@wowsyler/ds-ui-native";

export function App() {
  return (
    <NativeThemeProvider theme="fisly" mode="system">
      <Button title="Kaydet" onPress={onSave} />
    </NativeThemeProvider>
  );
}
```

## Tema yönetimi

`DsThemeProvider` beş temayı ve light/dark/system modunu yönetir. Kullanıcıya
tema/mod değiştirme için hazır bileşenler mevcuttur:

```tsx
import { ThemeSelect, ThemeModeToggle, useDsTheme } from "@wowsyler/ds-ui";

<ThemeSelect />        {/* 5 tema arasında geçiş */}
<ThemeModeToggle />    {/* light ↔ dark ↔ system */}

const { theme, mode, setTheme, setMode } = useDsTheme();
```

## Responsive & adaptif tasarım

Tasarım sistemi **mobil-öncelikli** ve **web · tablet · mobil** için tasarlanmıştır.

**Breakpoint'ler** (Tailwind ile aynı, `@wowsyler/ds-tokens`'tan):

| Ad | Genişlik | Tipik cihaz |
|---|---|---|
| `sm` | 640px | Büyük telefon |
| `md` | 768px | Tablet (dikey) |
| `lg` | 1024px | Tablet (yatay) / küçük dizüstü |
| `xl` | 1280px | Masaüstü |
| `2xl` | 1536px | Geniş ekran |

**İki katman ile responsive:**

1. **Akışkan bileşenler** — Bileşenlerin çoğu (%90+) Tailwind akışkan
   utility'leriyle (`max-w-full`, `flex-wrap`, `grid-cols-1 sm:grid-cols-2`,
   `overflow-x-auto`, `min-w-0`) her viewport'a kendiliğinden uyum sağlar.
   Grafikler dar kaplarda yatay kaydırılır, tablolar `overflow-x-auto` ile
   sarmalanır.

2. **Cihaza-uyarlanan (adaptif) bileşenler** — Aynı içeriği cihaza göre
   **farklı sunar**:

   | Bileşen | Masaüstü | Mobil |
   |---|---|---|
   | `ResponsiveDialog` | Radix Dialog (merkez) | Drawer (alttan) |
   | `ResponsiveMenu` | DropdownMenu | Bottom Sheet |
   | `AdaptiveNavigation` | Üst-nav / sidebar | BottomNav |
   | `DataTable mobileLayout="cards"` | `<table>` | Yığınlanmış kartlar |

**Responsive araç kutusu:**

```tsx
import {
  useBreakpoint, useMediaQuery, useBreakpointValue,  // hook'lar
  Show, Hide,           // breakpoint bazlı görünürlük (SSR-güvenli, CSS)
  SafeArea,             // mobil çentik/home-bar güvenli alanı (env(safe-area-*))
  AutoGrid,             // medya-sorgusuz auto-fit izgara
  TouchTarget,          // min 44px dokunma hedefi sarmalayıcı
  DevicePreview,        // telefon/tablet/masaüstü önizleme aracı
  PhoneFrame, TabletFrame, BrowserFrame,  // cihaz çerçeveleri (vitrin)
} from "@wowsyler/ds-ui";

const { isMobile, isTablet, isDesktop, breakpoint } = useBreakpoint();
const cols = useBreakpointValue({ base: 1, md: 2, lg: 3 });

<Show above="lg"><Sidebar /></Show>
<Hide above="lg"><BottomNav /></Hide>
```

Mobil-ağırlıklı ürünler (Dolap, GlowScan, Randevu) için ek olarak
`swipeable-row`, `pull-to-refresh`, `bottom-sheet-draggable`, `long-press-menu`
gibi dokunmatik jest desenleri ve tam `@wowsyler/ds-ui-native` paketi bulunur.

## Erişilebilirlik

Tüm bileşenler erişilebilirlik gözetilerek yazılmıştır:

- Doğru ARIA rolleri/durumları, klavye navigasyonu (Tab/ok/Enter/Escape),
  `focus-visible` halkaları, `sr-only` açıklamalar.
- Grafikler `role="img"` + Türkçe özet `aria-label` taşır.
- Dokunmatik cihazlarda (`pointer: coarse`) ≥ 44px dokunma hedefleri — masaüstü
  görünümü değişmeden `pointer-coarse:` variant'ı ve genişletilmiş dokunma
  alanlarıyla; `Button size="touch"`, `TouchTarget` sarmalayıcısı.
- Tüm tema renk çiftleri **WCAG AA** kontrastını karşılar (token testleriyle
  zorunlu).
- Her story `axe-core` ile denetlenir (ciddi/kritik ihlal = test hatası).
- **RTL:** `DsThemeProvider dir="rtl"` — bileşenler mantıksal utility'ler
  (`ms-`/`pe-`/`start-`/`text-start`) kullanır, yön ikonları aynalanır; RN'de
  `NativeThemeProvider direction="rtl"` + `useIsRTL`.
- Altyapı primitifleri: `VisuallyHidden`, `SkipLink`, `FocusTrap`,
  `LiveRegionAnnouncer`.

## Bileşen kataloğu

<details open>
<summary><b>Primitifler — <code>ui</code> (45, shadcn tabanlı)</b></summary>

`accordion` · `alert` · `alert-dialog` · `avatar` · `badge` · `breadcrumb` ·
`button` · `calendar` · `card` · `checkbox` · `collapsible` · `command` ·
`context-menu` · `dialog` · `drawer` · `dropdown-menu` · `form` · `hover-card` ·
`icon` · `input` · `input-otp` · `label` · `menubar` · `navigation-menu` ·
`pagination` · `popover` · `progress` · `radio-group` · `scroll-area` · `select` ·
`separator` · `sheet` · `sidebar` · `skeleton` · `slider` · `sonner` · `switch` ·
`table` · `tabs` · `textarea` · `toggle` · `toggle-group` · `toolbar` · `tooltip` ·
`tree-view`
</details>

<details>
<summary><b>Ek primitifler — <code>ui-extras</code> (50)</b></summary>

`back-to-top` · `code-block` · `color-picker` · `color-swatches` · `combobox` ·
`copy-button` · `count-badge` · `currency-selector` · `date-picker` ·
`date-range-picker` · `fieldset` · `focus-trap` · `form-field` · `git-ref` ·
`inline-edit` · `input-affix` · `kbd` · `language-selector` ·
`language-selector-trigger` · `link` · `live-region-announcer` ·
`localized-field` · `money-amount` · `month-year-picker` · `multi-select` ·
`number-field` · `password-input` · `password-strength` · `phone-input` ·
`qr-code` · `range-calendar` · `search-bar` · `skeleton-templates` · `skip-link` ·
`slider-range` · `sort-dropdown` · `spinner` · `status-badge` · `status-dot` ·
`tag` · `tag-input` · `text` · `time-picker` · `timezone-select` · `toggle-card` ·
`touch-target` · `trend-delta-badge` · `truncate` · `use-breakpoint` ·
`visually-hidden`
</details>

<details>
<summary><b>Layout — <code>layout</code> (17)</b></summary>

`app-shell` · `aspect-ratio` · `auth-shell` · `auto-grid` · `container` · `grid` ·
`inline` · `marketing-shell` · `page-header` · `resizable-split-pane` ·
`safe-area` · `section` · `show` · `sidebar-shell` · `sidebar-shell-collapsible` ·
`split-workspace` · `stack`
</details>

<details>
<summary><b>Marketing — <code>marketing</code> (13)</b></summary>

`billing-period-toggle` · `centered-hero` · `cta-banner` · `faq-list` ·
`feature-card` · `footer-columns` · `logo-cloud` · `media-hero` ·
`plan-comparison-table` · `pricing-table` · `split-hero` · `stats-strip` ·
`testimonial-card`
</details>

<details>
<summary><b>Commerce — <code>commerce</code> (17)</b></summary>

`cart-line-item` · `checkout-order-summary` · `condition-selector` ·
`favorite-button` · `ingredient-list` · `make-offer-panel` ·
`payment-method-card` · `price-tag` · `product-card` · `product-match-card` ·
`provider-card` · `quantity-stepper` · `rating` · `rating-input` · `receipt-card` ·
`service-card` · `variant-size-selector`
</details>

<details>
<summary><b>Veri & grafik — <code>data</code> (22)</b></summary>

`activity-feed` · `area-chart` · `bar-chart` · `bullet-chart` ·
`candlestick-chart` · `chart-primitives` · `compare-slider` · `donut-chart` ·
`funnel-chart` · `gauge-chart` · `grouped-bar-chart` · `heat-calendar` ·
`line-chart` · `meter` · `pie-chart` · `radar-chart` · `scatter-plot` ·
`sparkline` · `stacked-bar-chart` · `stat` · `uptime-bars` · `waterfall-chart`
</details>

<details>
<summary><b>İkonik / imza — <code>iconic</code> (14)</b></summary>

`animated-counter` · `aurora-background` · `bento-grid` · `command-palette` ·
`countdown-timer` · `dock` · `gradient-mesh` · `marquee` · `segmented-control` ·
`shimmer-button` · `shine-border` · `spotlight-card` · `tilt-card` · `timeline`
</details>

<details>
<summary><b>Kompozit — <code>composite</code> (149)</b></summary>

**Arama/Filtre:** `filter-panel` · `faceted-filter` · `active-filter-chips` ·
`filter-toolbar` · `bulk-action-bar` · `column-toggle`
**Bildirim & hesap:** `notification-bell` · `notification-center-panel` ·
`notification-preferences` · `notification-list` · `user-account-menu` ·
`account-switcher` · `settings-row-group`
**Veri & yükleme:** `data-table` · `load-more` ·
`infinite-scroll` · `cursor-pagination` · `description-list` ·
`export-share-menu` · `upload-file-list`
**Adaptif & cihaz:** `responsive-dialog` · `responsive-menu` ·
`adaptive-navigation` · `device-preview` · `phone-frame` ·
`tablet-frame` · `browser-frame` · `bottom-nav` · `nav-tabs`
**Onboarding & auth:** `onboarding-checklist` · `onboarding-carousel` ·
`product-tour-coachmark` · `welcome-modal` · `choice-card` · `setup-progress` ·
`auth-form` · `otp-verification` · `form-wizard`
**Dolap (pazaryeri):** `carousel` · `lightbox-viewer` ·
`listing-photo-uploader` · `make-offer-panel`* · `seller-profile-header` ·
`order-shipment-tracker` · `cart-drawer` · `mini-cart-badge` ·
`category-nav-tiles` · `conversation-list` · `message-composer` ·
`review-card` · `rating-summary` · `comment-thread` · `reaction-bar` ·
`share-buttons`
**Randevu:** `appointment-card` · `booking-summary` · `map-card` ·
`location-picker` · `address-form` · `address-card`
**GlowScan:** `skin-metric-card` · `face-scan-overlay` · `face-zone-map` ·
`camera-controls` · `routine-checklist` · `streak-tracker`
**Fisly (finans):** `account-card` · `transaction-row` · `savings-goal-card` · `numeric-keypad` · `category-picker` ·
`income-expense-summary` · `recurring-bill-item`
**DeployLens (DevOps):** `log-viewer` · `diff-viewer` · `ci-pipeline` ·
`browser-matrix` · `deployment-row` · `stack-trace` · `status-check-list` ·
`integration-card` · `feature-flag-list` · `env-switcher` ·
`member-role-row`
**Mobil-jest:** `swipeable-row` · `pull-to-refresh` · `long-press-menu`
**Genel:** `score-badge` · `avatar-group` ·
`avatar-status` · `list-row` · `state-view` · `action-button` · `stepper` · `profile-person-card` · `category-breakdown` ·
`period-switcher` · `media-frame` · `image-grid` · `glass-card` ·
`gradient-hero` · `feature-cta` · `prose` · `chat-bubble` · `plan-card` ·
`fab` · `social-auth-buttons` · `file-dropzone` · `time-slot-grid` ·
`week-calendar`
**Onay, güvenlik, doğrulama (0.11):** `cookie-consent` · `destructive-confirm-dialog` · `resend-action` ·
`email-verification-banner` · `two-factor-setup` · `recovery-codes`
**Diğer:** `action-sheet` · `ai-badge` · `capture-frame` · `confidence-hint` ·
`confirm-sheet` · `crop-rotate-editor` · `date-exception-list` · `filter-sheet` ·
`image` · `image-annotator` · `image-viewer` · `insight-card` · `kanban` ·
`keyboard-shortcuts-help` · `locked-overlay` · `mega-menu` · `month-calendar` ·
`notice-stack` · `offline-banner` · `option-form` · `paywall` · `photo-strip` ·
`pipeline-step` · `queue-status` · `quota-badge` · `resource-timeline` ·
`saved-filter-menu` · `scheduler` · `sortable-list` · `sync-badge` ·
`text-workspace` · `trial-banner` · `virtual-list` · `weekly-hours-editor`
</details>

<details>
<summary><b>React Native — <code>@wowsyler/ds-ui-native</code> (100 + 5 grafik)</b></summary>

`Accordion` · `ActionSheet` · `AiBadge` · `Avatar` · `AvatarGroup` · `Badge` · `Banner` · `BottomNav` · `BudgetBar` · `BulkActionBar` · `Button` · `Calendar` · `CaptureFrame` · `Card` · `Carousel` · `CategoryPicker` · `Checkbox` · `Chip` · `CompareSlider` · `ConfidenceHint` · `ConfirmDialog` · `ConfirmSheet` · `Container` · `ContextSwitcher` · `CropRotateEditor` · `DatePicker` · `Divider` · `EmailVerificationBanner` · `EmptyState` · `Fab` · `FilterSheet` · `FloatingTabBar` · `FormField` · `Grid` · `Haptics` · `Header` · `Icon` · `IconButton` · `Image` · `ImageViewer` · `Input` · `InsightCard` · `KeyboardAwareScreen` · `ListRow` · `LockedOverlay` · `MetricBar` · `ModalDialog` · `Money` · `Navigation` · `NumericKeypad` · `OTPInput` · `OnboardingCarousel` · `PasswordInput` · `Paywall` · `PeriodSwitcher` · `PhotoStrip` · `PriceTag` · `ProductCard` · `ProgressBar` · `QuantityStepper` · `QueueStatus` · `QuotaBadge` · `RadioGroup` · `Rating` · `SavedFilterMenu` · `ScoreBadge` · `Screen` · `SearchBar` · `SectionHeader` · `SegmentedControl` · `Select` · `Settings` · `Sheet` · `SkeletonBlock` · `SkeletonTemplates` · `SkinMetricCard` · `Slider` · `Spinner` · `Stack` · `StatCard` · `StatusChip` · `StatusStates` · `Steps` · `SwipeableRow` · `SyncBadge` · `TabBarScroll` · `Tabs` · `Tag` · `TagInput` · `Text` · `TextArea` · `TextButton` · `TimeSlotPicker` · `Toast` · `ToastProvider` · `ToggleSwitch` · `Tooltip` · `TransactionRow` · `TrialBanner` · `WeekCalendar`

**`@wowsyler/ds-ui-native/charts`:** `DonutChart` · `ProgressRing` · `BarChart` · `HorizontalBarChart` · `LineChart`

**Hook'lar:** `useNativeTheme` · `useBreakpoint` · `useResponsiveValue` · `useIsRTL` · `useReducedMotion` · `useSafeInsets` · `useTabBarScroll` · `useTabBarSpace` · `useTabBarCollapsed` · `useTabBarExpand` · `makeStyles`
</details>

## Komutlar

```bash
pnpm build              # paketleri derle (turbo)
pnpm storybook          # kataloğu aç (localhost:6006)
pnpm typecheck          # tüm paketler + storybook tip kontrolü
pnpm test               # tokens (tema/kontrast), ui, ui-native, story render + axe
pnpm build:storybook    # statik storybook
pnpm audit:responsive   # 320–1280px, LTR/RTL, dokunma hedefi denetimi (derlenmiş storybook üzerinde)
pnpm smoke:consumer     # paketleri pack'leyip Vite, Next.js ve RN tüketici projelerinde doğrular
pnpm changeset          # sürüm notu ekle (yayın: main'e push → changeset-release/main ff-merge → npmjs.com)
```

## Proje yapısı

```
desing-systems/
├── packages/
│   ├── tokens/                 # @wowsyler/ds-tokens — tek doğruluk kaynağı
│   │   ├── src/themes/         # 8 ThemeDefinition (deploylens, dolap, ...)
│   │   ├── src/scales.ts       # space, radius, fontSize, breakpoints
│   │   └── dist/               # css/, themes/, native/, tailwind-preset
│   ├── ui/                     # @wowsyler/ds-ui — web (React + Tailwind v3)
│   │   └── src/components/
│   │       ├── ui/  ui-extras/  layout/  marketing/
│   │       ├── commerce/  data/  iconic/  composite/  theme/
│   └── ui-native/              # @wowsyler/ds-ui-native — React Native
│       └── src/components/     # PascalCase bileşenler + theme/ThemeProvider
└── apps/
    └── storybook/              # katalog (5 tema × mod × viewport)
```

## Genişletme

**Yeni proje teması ekleme:**

1. `packages/tokens/src/themes/<ad>.ts` — `ThemeDefinition` doldur.
2. `themes/index.ts` kaydına ekle.
3. `pnpm build` — CSS/preset/native çıktıları otomatik üretilir.

**Yeni bileşen ekleme:**

1. `packages/ui/src/components/<kategori>/<ad>.tsx` — bileşeni yaz
   (bkz. [Konvansiyonlar](#konvansiyonlar)).
2. `packages/ui/src/index.ts` — `export * from "./components/<kategori>/<ad>";`.
3. `apps/storybook/src/stories/<ad>.stories.tsx` — story ekle.

## Test, CI ve yayın

- **CI** (`.github/workflows/ci.yml`): build · typecheck · test · storybook build ·
  responsive denetim; storybook ve denetim raporu artefakt olarak saklanır.
- **Yayın** (`release.yml`): changesets — `main`'e gelen changeset'ler
  "Version Packages" PR'ı açar; merge edilince üç paket aynı sürümle GitHub
  Packages'a yayınlanır.
- **Storybook** (`storybook-pages.yml`): `main`'de GitHub Pages'e yayınlanır.

## Konvansiyonlar

- **Stil:** `cva` (class-variance-authority) ile varyantlar; `React.forwardRef`
  + `displayName`. Sadece semantik tokenlar — **hardcoded renk yasak**.
- **İstemci:** interaktif/stateful bileşenlerde dosya başında `"use client";`.
- **Mobil-öncelikli:** önce mobil, sonra `sm:`/`md:`/`lg:` ile büyüt; akışkan
  genişlik (`max-w-full`, `min-w-0`, `flex-wrap`, `overflow-x-auto`).
- **Bağımlılık:** yeni npm bağımlılığı eklenmez; mevcut Radix/cva/lucide/vaul/cmdk
  üzerine kurulur.
- **Erişilebilirlik:** rol/aria/klavye/`focus-visible`/`sr-only` zorunlu.
- **RN:** `StyleSheet` + `useNativeTheme`; `theme.colors/space/radius/fontSize`
  üzerinden; NativeWind kullanılmaz.

<sub>* `make-offer-panel` hem Dolap kategorisinde listelenmiştir (birincil
kullanım); `commerce` klasöründedir.</sub>
