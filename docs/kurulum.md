# Kurulum ve kullanım

Tasarım sistemi üç paket olarak **npmjs.com**'da herkese açık yayınlanır; kurulum için
token ya da `.npmrc` gerekmez. Üçü her zaman **aynı sürümle** yayınlanır.

| Paket | İçerik | Kimler kullanır |
|---|---|---|
| `@wowsyler/ds-tokens` | Temalar (8 proje × light/dark: deploylens, dolap, randevu, glowscan, fisly, textmanipulator, inspectrelease, seoloader), CSS değişkenleri, Tailwind v3 preset'i, Tailwind v4 köprüsü, fontlar, React Native tema objeleri | Hepsi (diğer iki paket bağımlılık olarak getirir) |
| `@wowsyler/ds-ui` | React web bileşenleri (Radix + Tailwind), `DsThemeProvider`, hazır `styles.css` / `styles.layered.css`, alan alt girişleri (`/charts`, `/form` …) | Next.js / Vite web uygulamaları |
| `@wowsyler/ds-ui-native` | React Native bileşenleri (StyleSheet, NativeWind yok), `NativeThemeProvider`, `./charts` | Expo / React Native uygulamaları |

0.1'den yükseltiyorsanız önce [`migration-0.2.md`](migration-0.2.md) dosyasındaki kırıcı değişiklik listesine bakın.
Hangi bileşenin ne zaman kullanılacağı: [`kullanim-kurallari.md`](kullanim-kurallari.md).

İçindekiler:

- [1. Kurulum](#1-kurulum)
- [2. GitHub Packages'tan geçiş](#2-github-packagestan-geçiş)
- [3. Next.js (App Router)](#3-nextjs-app-router)
- [4. Vite + React](#4-vite--react)
- [4a. Alt girişler ve isteğe bağlı bağımlılıklar](#4a-alt-girişler-ve-isteğe-bağlı-bağımlılıklar)
- [5. Tailwind v3 preset'i (kendi Tailwind derlemeniz varsa)](#5-tailwind-v3-preseti-kendi-tailwind-derlemeniz-varsa)
- [6. Tailwind v4 projeleri](#6-tailwind-v4-projeleri)
- [7. Expo / React Native](#7-expo--react-native)
- [8. Tema, karanlık mod ve RTL](#8-tema-karanlık-mod-ve-rtl)
- [8a. Metinler (i18n) ve ikonlar](#8a-metinler-i18n-ve-ikonlar)
- [9. Sürüm yükseltme ve yayın](#9-sürüm-yükseltme-ve-yayın)
- [Sık karşılaşılan sorunlar](#sık-karşılaşılan-sorunlar)

---

## 1. Kurulum

Paketler npmjs.com'da herkese açıktır; ek ayar gerekmez:

```bash
pnpm add @wowsyler/ds-ui @wowsyler/ds-tokens        # web
pnpm add @wowsyler/ds-ui-native @wowsyler/ds-tokens # Expo / React Native
```

npm ve yarn ile de aynıdır. CI, Docker, Coolify ve EAS'te token tanımlamak gerekmez.

## 2. GitHub Packages'tan geçiş

0.4.1 ve öncesi GitHub Packages'tan (`npm.pkg.github.com`) token'la kuruluyordu.
0.4.2'den itibaren paketler yalnızca npmjs.com'da yayınlanır. Geçerken:

1. `.npmrc`'den `@wowsyler:registry=https://npm.pkg.github.com` ve
   `//npm.pkg.github.com/:_authToken=…` satırlarını silin (dosyada başka satır
   yoksa dosyayı da silin).
2. Sürümü yükseltin (`pnpm up "@wowsyler/ds-*" --latest`) ve lockfile'ı yeniden
   üretin; eski lockfile `npm.pkg.github.com` adreslerini içerir.
3. CI/Coolify/EAS/Docker'daki `NPM_TOKEN` / `GH_PACKAGES_TOKEN` değişkenlerini,
   Dockerfile'daki `ARG NPM_TOKEN` / secret mount'unu ve iş akışlarındaki
   `packages: read` iznini kaldırabilirsiniz.

## 3. Next.js (App Router)

En hızlı yol: hazır, kendi kendine yeterli CSS. Proje Tailwind v4 kullanıyorsa `styles.css` yerine
**`styles.layered.css`** kullanın (bkz. [§ 6](#6-tailwind-v4-projeleri)); aksi halde DS stilleri uygulama
utility'lerini ezebilir.

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import { DsThemeProvider } from "@wowsyler/ds-ui";
import "@wowsyler/ds-tokens/fonts.css";   // tema fontları (yerel woff2)
import "@wowsyler/ds-ui/styles.css";      // tema değişkenleri + tüm bileşen stilleri

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Sunucuda tema sınıfını da verin: ilk boyamada renk sıçraması olmaz
    <html lang="tr" className="theme-randevu" suppressHydrationWarning>
      <body>
        <DsThemeProvider defaultTheme="randevu" defaultMode="system">
          {children}
        </DsThemeProvider>
      </body>
    </html>
  );
}
```

```js
// next.config.mjs — ÖNERİLİR
export default {
  experimental: {
    // Barrel import'larını ({ Button } from "@wowsyler/ds-ui") doğrudan modüle çevirir.
    // Olmadan tek bir bileşen bile tüm client modüllerini sayfaya taşır
    // (ölçüm: ~400 kB → ~148 kB First Load JS).
    optimizePackageImports: ["@wowsyler/ds-ui"],
  },
};
```

**Server / client sınırı.** Paket dosya başına ESM olarak derlenir; hook, olay
işleyicisi ya da Radix kullanan her modül kendi `"use client"` direktifini
taşır. Bu yüzden:

- Server component'lerde bileşenleri doğrudan kullanabilirsiniz
  (`<Card>`, `<Button>`, `<Stat>` …) — interaktif olanlar otomatik olarak
  client sınırı olur.
- `cn()`, `buttonVariants()`, `badgeVariants()` gibi saf yardımcılar server'da
  **çağrılabilir**.
- `useDsTheme`, `useBreakpoint` gibi hook'lar yalnızca `"use client"`
  dosyalarında kullanılır (React kuralı).
- **`next-themes` gerekmez** (0.2'de bağımlılıktan çıkarıldı). `Toaster` temayı sırasıyla `theme` prop'u →
  `DsThemeProvider` → `<html>` üzerindeki `dark`/`light` sınıfından okur. next-themes'i sınıf dışı bir
  ayarla (`attribute="data-theme"`) kullanıyorsanız `<Toaster theme={resolvedTheme} />` verin.

## 4. Vite + React

İki seçenek var:

- **Hazır CSS** (Tailwind kullanmıyorsanız): `main.tsx`'te
  `import "@wowsyler/ds-tokens/fonts.css"; import "@wowsyler/ds-ui/styles.css";`
- **Tailwind v4 kullanıyorsanız:** `styles.css` yerine `styles.layered.css` (bkz. [§ 6](#6-tailwind-v4-projeleri)).
- **Kendi Tailwind v3 derlemeniz varsa:** bir sonraki bölümdeki preset'i
  kullanın ve `styles.css`'i **import etmeyin** (Tailwind temel stilleri iki
  kez yüklenir).

```tsx
// main.tsx
import { createRoot } from "react-dom/client";
import { DsThemeProvider, Button } from "@wowsyler/ds-ui";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <DsThemeProvider defaultTheme="dolap" defaultMode="system">
    <Button>Kaydet</Button>
  </DsThemeProvider>,
);
```

## 4a. Alt girişler ve isteğe bağlı bağımlılıklar

Genel bileşenler kök girişte (`@wowsyler/ds-ui`), alana özgü olanlar alt girişlerdedir:

| Giriş | İçerik |
|---|---|
| `@wowsyler/ds-ui` | primitive'ler, layout, genel composite'ler (Meter, Stat, DataTable, StateView, Scheduler, sheet desenleri …), `DsThemeProvider`, `DsLocaleProvider`, `Icon` |
| `@wowsyler/ds-ui/charts` | grafikler + grafik primitive'leri (`ChartAxis`, `ChartTooltip`, `useChartInteraction` …) |
| `@wowsyler/ds-ui/commerce` | ürün kartı, sepet, ödeme, sipariş takibi … |
| `@wowsyler/ds-ui/marketing` | hero'lar, `PricingTable`, `CtaBanner`, `FooterColumns` … |
| `@wowsyler/ds-ui/iconic` | `BentoGrid`, `SpotlightCard`, `Marquee`, `Dock` … |
| `@wowsyler/ds-ui/devtools` | `CiPipeline`, `LogViewer`, `DiffViewer`, `DeploymentRow` … |
| `@wowsyler/ds-ui/wellness` | `FaceScanOverlay`, `SkinMetricCard`, `RoutineChecklist` … |
| `@wowsyler/ds-ui/finance` | `AccountCard`, `TransactionRow`, `CategoryBreakdown` … |
| `@wowsyler/ds-ui/form` | `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage` … + `useForm`, `Controller`, `zodResolver` |

- Kök giriş alan bileşenlerini 0.x boyunca **hâlâ** dışa aktarır (geriye uyumluluk). 1.0'da kalkacağı için
  yeni kodda alt girişi kullanın. Tam liste: [`migration-0.2.md` → Faz 4](migration-0.2.md#faz-4--paket-yapısı).
- **Form yalnızca `/form`'dadır** (kökten kaldırıldı). Bu giriş isteğe bağlı peer bağımlılıklar ister:

  ```bash
  pnpm add react-hook-form @hookform/resolvers zod
  # aralıklar: react-hook-form ^7.55 · @hookform/resolvers ^5 · zod ^3.25 || ^4
  ```

  ```ts
  import { Button } from "@wowsyler/ds-ui";
  import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage, useForm, zodResolver } from "@wowsyler/ds-ui/form";
  ```

  `/form` kullanmayan uygulama bu üç paketi kurmak zorunda değildir.
- `tailwindcss` peer'i `^3.4 || ^4` ve isteğe bağlıdır (yalnızca v3 preset'ini kullanıyorsanız gerekir).
- Metro (RN) ve Vite alt yolları `exports` alanından çözer. Next.js'te `optimizePackageImports: ["@wowsyler/ds-ui"]`
  alt girişleri de kapsar.

## 5. Tailwind v3 preset'i (kendi Tailwind derlemeniz varsa)

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";
import dsUiPreset, { dsUiContent } from "@wowsyler/ds-ui/tailwind-preset";

export default {
  presets: [dsUiPreset],
  // dsUiContent: paketin derlenmiş bileşenleri — bileşen sınıfları CSS'e girsin
  content: ["./index.html", "./src/**/*.{ts,tsx}", dsUiContent],
} satisfies Config;
```

```css
/* src/index.css */
@import "@wowsyler/ds-tokens/fonts.css";
@import "@wowsyler/ds-tokens/css/themes.css";

@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Yalnız kullandığınız bileşenlerin sınıfları: `dsUiContentFor` (0.5.2)

`dsUiContent` paketin **tüm** `dist` çıktısını tarar; Tailwind'iniz böylece kullanmadığınız ~330 modülün
sınıflarını da üretir (Dolap'ta ana CSS 38 kB → 159 kB oldu). Hangi bileşenleri kullandığınızı biliyorsanız
`dsUiContentFor` yalnız o modülleri ve paket içi bağımlılıklarını (ör. `alert-dialog` → `button`, her şey →
`lib/utils`) döndürür:

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";
import dsUiPreset, { dsUiContentFor } from "@wowsyler/ds-ui/tailwind-preset";

export default {
  presets: [dsUiPreset],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
    ...dsUiContentFor(["button", "card", "dialog", "dropdown-menu", "input", "badge"]),
  ],
} satisfies Config;
```

- Ad: dosya adı (`"dialog"`, `"dropdown-menu"`, `"data-table"`), klasörlü ad (`"ui/card"`, `"composite/filter-sheet"`)
  ya da bileşen adı (`"DropdownMenu"` → `dropdown-menu`). Bir dosya birden çok bileşen dışa aktarır
  (`dialog` → `Dialog`, `DialogContent`, `DialogFooter`…); listeye dosyayı bir kez yazın.
- Bilinmeyen ya da birden çok modüle uyan ad config yüklenirken **hata fırlatır** (yazım hatası sessizce stilsiz
  bileşen üretmez).
- **Yalnız bileşen modülleri** kısa adla kabul edilir. `"i18n"`, `"utils"`, `"i18n-core"` gibi `lib`/`hooks`
  modülleri **bilerek reddedilir** (hata fırlatır): sınıf üretmezler, listeye yazmak gerekmez. `lib/utils` her
  bileşenin iç bağımlılığı olarak zaten eklenir. (Klasörlü tam yol `"lib/i18n"` çözülür ama yalnız o modülün
  bağımlılıklarını — tüm sözlük ad alanlarını — ekler; content listesine katkısı yoktur, yazmayın.)
- Ölçüm (boş bir uygulama + Button, Card, Dialog, DropdownMenu, Input, Badge; minify): `dsUiContent` 147 kB
  (gzip 24 kB) → `dsUiContentFor` 20 kB (gzip 4,7 kB).
- **Bakım bedeli:** yeni bir DS bileşeni kullanmaya başladığınızda listeye eklemeyi unutursanız bileşen stilsiz
  görünür (sınıfları üretilmez). Listeyi tek bir dosyada tutup bir koruma testiyle doğrulayın; Dolap ve
  InspectRelease bu kalıbı kullanıyor:

  ```ts
  // ds-content.ts — tailwind.config.ts bu listeyi kullanır: ...dsUiContentFor(DS_MODULES)
  export const DS_MODULES = ["button", "card", "dialog"];

  // ds-content.test.ts — kaynakta import edilen her DS bileşeni listede mi?
  import { readFileSync } from "node:fs";
  import { globSync } from "glob";
  import { dsUiContentFor } from "@wowsyler/ds-ui/tailwind-preset";
  import { DS_MODULES } from "./ds-content";

  const modOf = (name: string) => {
    try {
      return dsUiContentFor([name])[0].match(/([\w-]+)\.js$/)?.[1];
    } catch {
      return undefined; // alt bileşen (DialogContent), hook, tip ya da sağlayıcı: ana bileşeni kontrol edilir
    }
  };

  test("kullanılan DS bileşenleri dsUiContentFor listesinde", () => {
    const allowed = new Set(dsUiContentFor(DS_MODULES).map((f) => f.match(/([\w-]+)\.js$/)?.[1]));
    for (const file of globSync("src/**/*.{ts,tsx}")) {
      const src = readFileSync(file, "utf8");
      for (const [, names] of src.matchAll(/import\s*{([^}]+)}\s*from\s*["']@wowsyler\/ds-ui["']/g)) {
        for (const name of names.split(",").map((n) => n.trim().split(/\s/)[0]).filter(Boolean)) {
          const mod = modOf(name);
          if (mod) expect(allowed.has(mod), `${name} (${file}) DS_MODULES listesinde yok`).toBe(true);
        }
      }
    }
  });
  ```

  `dsUiContentFor` yalnız modülün ana bileşen adını çözer (`Dialog` → `dialog`); `DialogContent` gibi alt
  bileşenler, hook'lar ve sağlayıcılar test tarafından atlanır. Yalnız alt bileşen import eden dosyalar
  (ör. sadece `CardTitle`) bu testten kaçar; ana bileşenin listede olduğunu başka bir dosyadaki import'u doğrular.
- `dsUiContent` değişmedi (geriye uyum); "her şey çalışsın, boyut önemsiz" durumunda onu kullanın.

**Alternatif — hazır `styles.css`:** Kendi Tailwind derlemeniz yoksa ya da liste tutmak istemiyorsanız
`@wowsyler/ds-ui/styles.css` (Tailwind v4 / CSS katmanı gerekiyorsa `styles.layered.css`) import edin. Bu dosya
**tüm** bileşenlerin sınıflarını ve tema değişkenlerini içerir (~200 kB minify, ~34 kB gzip) ama bir kez indirilir ve önbelleğe alınır;
sizin Tailwind derlemenizle sınıfları paylaşmaz (aynı utility iki kez bulunabilir) ve preset'teki tema
özelleştirmeleriniz (ör. `boxShadow` ezmesi, §5a) DS bileşenlerine yansımaz. Preset + `dsUiContentFor` en küçük
CSS'i verir; `styles.css` en az bakımı. İkisini birlikte kullanmayın (preflight iki kez yüklenir).

`dsUiPreset` şunları içerir: tüm semantik renkler (`bg-primary`,
`text-muted-foreground`, `bg-chart-1` …), tema yarıçapları ve fontları,
animasyonlar (`tailwindcss-animate` dahil), giriş cihazı variant'ları
(`pointer-coarse:`, `pointer-fine:`, `hover-none:`, `hover-hover:`) ve
`touch-hitbox` utility'si (dokunmatik cihazlarda görseli değiştirmeden ≥44px
dokunma alanı). Yalnızca tokenları isteyen projeler
`import { dsPreset } from "@wowsyler/ds-tokens/tailwind-preset"` kullanabilir.

Kendi kodunuzda da **yalnızca semantik sınıfları** kullanın (`bg-primary`,
`border-border`); ham renk (`bg-violet-600`) tema değişince uyum sağlamaz.

## 5a. Mevcut Tailwind uygulamasına geçişte bilinen görsel farklar

Preset'i halihazırda Tailwind (ve çoğunlukla yerel shadcn bileşenleri) kullanan bir uygulamaya
eklediğinizde, uygulamanın **kendi** sınıfları da iki noktada farklı görünebilir. İkisi de bilinçli
tasarım kararıdır; aşağıdaki gibi yönetin.

### Gölgeler (`boxShadow`)

Preset `theme.extend.boxShadow` altında `sm`, `DEFAULT`, `md`, `lg`, `xl`, `2xl` ve `inner`
anahtarlarını **yeniden tanımlar**: değerler temadan gelen `--shadow-color` ile tonlanmış katmanlı
yükselti ölçeğidir (`scales.elevation`; `shadow-sm`=1, `shadow`=2, `shadow-md`=3, `shadow-lg`=4,
`shadow-xl`=5). Bu yüzden uygulamadaki mevcut `shadow`, `shadow-md`, `shadow-lg` … sınıfları
Tailwind'in varsayılan gri gölgelerinden farklı (daha yumuşak, tema renginde) görünür. `shadow-glow`
ve `shadow-none` ek anahtarlardır, çakışmaz.

Tailwind'in varsayılan gölgelerini korumak için tüketici config'inde aynı anahtarları ezin
(kullanıcı config'inin `extend`'i preset'inkinden sonra uygulanır):

```ts
// tailwind.config.ts
import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";
import dsUiPreset, { dsUiContent } from "@wowsyler/ds-ui/tailwind-preset";

export default {
  presets: [dsUiPreset],
  content: ["./index.html", "./src/**/*.{ts,tsx}", dsUiContent],
  theme: {
    extend: {
      // Tailwind varsayılan gölgeleri (sm, DEFAULT, md, lg, xl, 2xl, inner, none) geri gelir;
      // preset'in ek anahtarı shadow-glow korunur.
      boxShadow: defaultTheme.boxShadow,
    },
  },
} satisfies Config;
```

- Bu ezme **DS bileşenlerini de** etkiler: v3 preset kullanımında bileşen sınıfları sizin
  derlemenizde üretildiği için `Card` (`shadow`), `Input`/`SelectTrigger` (`shadow-sm`) vb. de
  Tailwind gölgesine döner. Yalnızca birkaç anahtarı geri almak isterseniz sadece onları yazın
  (ör. `boxShadow: { md: defaultTheme.boxShadow.md, lg: defaultTheme.boxShadow.lg }`).
- Önceden derlenmiş `styles.css` / `styles.layered.css` kullanan (Tailwind v4 ya da Tailwind'siz)
  uygulamalarda DS bileşenlerinin gölgesi değişmez. v4'te `v4-bridge.css` `--shadow-sm` … `--shadow-xl`
  değişkenlerini DS değerlerine bağlar; Tailwind varsayılanlarını korumak için bu değişkenleri
  köprüden **sonra** kendi `@theme` bloğunuzda yeniden tanımlayın.

### Katmanlar (`zIndex`)

Preset z-index ölçeğini **genişletir** (Tailwind'in `z-10` … `z-50` sınıfları çalışmaya devam eder):

| Sınıf | Değer | DS'te kullanan |
|---|---|---|
| `z-dropdown` | 50 | `NavigationMenu` |
| `z-sticky` | 100 | `AppShell` yapışkan başlığı |
| `z-overlay` | 200 | uygulama örtüleri için ayrılmış |
| `z-modal` | 300 | `Dialog`, `Sheet`, `Drawer`, `AlertDialog` (örtü dahil) |
| `z-popover` | 400 | `Popover`, `Select`, `DropdownMenu`, `HoverCard`, `Menubar` |
| `z-toast` | 500 | `Toaster` |
| `z-tooltip` | 600 | `Tooltip` |

shadcn'in yerel kopyaları ve birçok uygulama overlay'leri için tek değer kullanır: `z-50`. İki dünya
karıştığında katman sırası bozulur:

- DS `Dialog`'u (`z-modal` = 300) içinde açılan **yerel** `Select`/`DropdownMenu` içeriği (`z-50`)
  diyaloğun **arkasında** kalır.
- DS `Dialog` içinde açılan **yerel** `Tooltip`/`Popover` (`z-50`) de diyaloğun arkasında kalır.
- Yerel `DropdownMenu`/`Select` içeriği (`z-50`) DS `AppShell`'in yapışkan başlığının (`z-sticky` = 100)
  **altında** açılır.

Bu yüzden **dialog, select, dropdown ve tooltip birlikte taşınır**: ya dördünü de aynı anda DS
bileşenlerine geçirin ya da yerel kopyalarda `z-50`'yi semantik sınıflarla değiştirin
(`DialogOverlay`/`DialogContent` → `z-modal`, `SelectContent`/`DropdownMenuContent`/`PopoverContent`
→ `z-popover`, `TooltipContent` → `z-tooltip`, toast → `z-toast`). Yalnızca birini taşımak
(ör. sadece DS `Dialog`) en sık görülen "menü diyaloğun arkasında açılıyor" hatasının kaynağıdır.
Ham `z-[…]` değeri yazmayın; ölçek tek kaynaktır (`packages/tokens/src/scales.ts`).

## 6. Tailwind v4 projeleri

Bileşen stilleri Tailwind v3 ile önceden derlenmiştir. v4 projelerinde **katmanlı** dosyayı kullanın:

```css
/* app/globals.css */
@layer theme, base, ds, components, utilities, ds-variants;   /* EN BAŞTA: katman sırası (0.5.3) */
@import "tailwindcss";
@import "@wowsyler/ds-tokens/css/v4-bridge.css";  /* bg-primary vb. v4 utility'lerini DS değişkenlerine bağlar */
@import "@wowsyler/ds-tokens/fonts.css";
@import "@wowsyler/ds-ui/styles.layered.css";     /* DS stilleri: @layer ds + @layer ds-variants */
```

| Dosya | İçerik | Ne zaman |
|---|---|---|
| `@wowsyler/ds-ui/styles.css` | derlenmiş stiller + temalar (katmansız) | Tailwind'siz uygulama, DS stilleri tek kaynak |
| `@wowsyler/ds-ui/styles.layered.css` | aynısı, iki katmana bölünmüş: `@layer ds` + `@layer ds-variants` | **Tailwind v4** ya da kendi CSS'i DS'i ezmesi gereken uygulama |

### Katmanlar (0.5.3)

DS stilleri ile uygulamanızın Tailwind v4 çıktısı **iki ayrı derlemedir** ve aynı sınıf adlarını üretir (`hidden`,
`flex-col`, `md:block` …). Tailwind'in kendi kuralı "varyantsız sınıf < varyantlı sınıf"tır (`hidden md:block`
masaüstünde görünür). `styles.layered.css` bu kuralı iki derleme arasında da korumak için DS çıktısını ikiye böler:

| Katman | İçerik | Konum | Sonuç |
|---|---|---|---|
| `ds` | tema değişkenleri, preflight, DS base, `@keyframes`, **varyantsız** utility'ler (`hidden`, `flex-col`, `bg-primary`, `max-w-none`) | `base`'in üstü, `components`/`utilities`'in altı | Uygulamanın base'i ve tüm utility'leri DS'in varyantsız sınıflarını ezer |
| `ds-variants` | **varyantlı** utility'ler (`md:block`, `sm:max-w-lg`, `hover:bg-accent`, `data-[state=on]:bg-accent`, `group-data-[…]:`, `[&>button]:hidden`) | `utilities`'in üstü | DS'in duyarlı/durum sınıfları uygulamanın varyantsız sınıflarına yenilmez |

Böylece iki yön de doğru çalışır (`pnpm smoke:consumer` v4 tüketicisinde Chromium'da 375/1024 px ölçülür):

- DS `Sidebar` kökü `hidden md:block`: uygulama da `hidden` kullansa masaüstünde görünür (0.5.2'de kayboluyordu).
- DS `Toggle` `bg-transparent data-[state=on]:bg-accent`: uygulama `bg-transparent` kullansa basılı durumda dolu görünür.
- Uygulamanın kendi öğeleri `flex-col lg:flex-row`, `w-full lg:w-[78%]`, `max-w-none sm:max-w-xl`: DS aynı varyantsız
  sınıfları üretse de duyarlı sınıf kazanır (katmansız `styles.css` ile bozuluyordu).
- DS bileşenine `className` ile verdiğiniz sınıf kazanır: bileşenler `cn()` (tailwind-merge) ile birleştirir, çakışan
  DS sınıfı (aynı varyantla) **silinir** — `<Button className="bg-destructive h-12">`, `<Card className="rounded-none">`,
  `<Sidebar className="w-72">`, `<Button variant="outline" className="hover:bg-destructive">`
  (`packages/ui/test/layered-css.test.tsx`).

Kurallar:

- `@layer …;` satırı **ilk satır** olmalı (Tailwind'in katmanları önce bildirilirse `ds` sona eklenir ve utility'lerin
  üstüne çıkar). `styles.layered.css` aynı satırı kendi başında da taşır.
- **0.5.2'nin beş katmanlı satırı** (`@layer theme, base, ds, components, utilities;`) değiştirilmeden de çalışır:
  `ds-variants` ilk kez DS dosyasında görüldüğü için sona (utilities'in üstüne) eklenir. Yeni satırı yazmak sırayı
  açıkça belgeler; önerilen budur.
- **Eski davranış (0.5.2):** tüm DS stillerini utilities'in altında tutmak isterseniz ilk satırı
  `@layer theme, base, ds, ds-variants, components, utilities;` yapın. Bu, Sidebar hatasını geri getirir; yalnız
  geçiş için.
- Uygulamanın kendi CSS'inden DS öğelerini hedefleyen kurallar: varyantsız bildirimleriniz DS'in varyantsız
  sınıflarını yine ezer; DS'in **varyantlı** sınıflarını (`hover:`, `md:` …) ezmek için kuralı katmansız yazın.
- `@import "…/styles.layered.css" layer(ds)` **yazmayın**: `ds.ds` / `ds.ds-variants` iç içe katmanları oluşur ve
  `ds-variants` utilities'in altında kalır.

**Bilinen kalıntı.** İki derleme tek sıralamaya birleşmediği için bir durum kalır: aynı öğede, aynı özellik için
**DS'in de ürettiği** bir varyantlı sınıf ile **DS'in üretmediği** daha geniş bir varyant. DS'in kopyası
`ds-variants`'ta olduğu için daha geniş varyant kaybeder:

| Durum | Sonuç | Çözüm |
|---|---|---|
| Uygulama öğesi `sm:p-6 lg:p-8` (DS `sm:p-6` üretir, `lg:p-8` üretmez) | 1024 px'te 24 px kalır | Aralık varyantı: `sm:max-lg:p-6 lg:p-8` (ya da `lg:!p-8`) |
| Uygulama öğesi `sm:grid-cols-2 xl:grid-cols-4` | xl'de 2 sütun kalır | `sm:max-xl:grid-cols-2 xl:grid-cols-4` |
| DS bileşenine `className="lg:hidden"`, DS `md:flex` taşıyor (farklı kırılım, tailwind-merge birleştirmez) | lg'de görünür kalır | Aynı kırılımı ezin (`md:hidden`) ya da `lg:!hidden` |

Hangi varyantlı sınıfları DS'in ürettiğini görmek için: `@layer ds-variants` bloğu (`dist/styles.layered.css`).
Smoke testi bu kalıntıyı ve çözümünü de ölçer; doküman yanlışlaşırsa test kırılır.

### Mevcut kurulumlardan geçiş (0.5.3)

- **0.5.2 `styles.layered.css` kullanan (Greetside web-admin / web-public / `site-ds.css`):** değişiklik gerekmez;
  ilk satır beş katmanlı kalabilir (ya da yeni satıra çevrilebilir). `public/ds/ds-ui.css`'e kopyalayıp `<link>` ile
  yükleyen düzen de çalışır: katman sırası sayfadaki ilk bildirimden gelir ve `ds-variants` sona eklenir. Yukarıdaki
  kalıntı Greetside web-admin'de beş yerde görülür; 0.5.3'e geçerken düzeltin:

  | Dosya | Şimdi | Olmalı |
  |---|---|---|
  | `components/layout/admin-shell.tsx` | `sm:p-6 lg:p-8` | `sm:max-lg:p-6 lg:p-8` |
  | `components/orders/KitchenBoard.tsx` | `md:grid-cols-2 xl:grid-cols-3` | `md:max-xl:grid-cols-2 xl:grid-cols-3` |
  | `components/orders/OrderBoard.tsx` | `md:grid-cols-2 xl:grid-cols-4` | `md:max-xl:grid-cols-2 xl:grid-cols-4` |
  | `components/reservations/AreaBoard.tsx` | `sm:grid-cols-2 xl:grid-cols-3` | `sm:max-xl:grid-cols-2 xl:grid-cols-3` |
  | `components/reservations/SessionBoard.tsx` | `sm:grid-cols-2 xl:grid-cols-3` | `sm:max-xl:grid-cols-2 xl:grid-cols-3` |

- **Katmansız `styles.css` kullanan v4 uygulaması (contents-automation):** `@import "@wowsyler/ds-ui/styles.css";`
  satırını `@import "@wowsyler/ds-ui/styles.layered.css";` yapın ve dosyanın **en başına**
  `@layer theme, base, ds, components, utilities, ds-variants;` ekleyin. Uygulamanın kendi katmansız kuralları
  (ör. metin rengi düzeltmeleri) her iki DS katmanını da ezmeye devam eder. Ardından `flex-col lg:flex-row`,
  `max-w-none sm:max-w-xl` gibi birleşimlerden kaçınmak için yazılan geçici çözümler kaldırılabilir; yukarıdaki
  kalıntı tablosundaki birleşimler (contents-automation'da üç yer: `system-health-view.tsx`, `kpi-grid.tsx`,
  `projects-page.tsx` — `sm:grid-cols-2 xl:grid-cols-*`) aralık varyantına çevrilmelidir.

### Diğer notlar

- Kendi yazdığınız utility'ler (`bg-primary`, `rounded-lg`, `font-sans`, `bg-primary-subtle`, `z-modal` …)
  v4 köprüsüyle DS temasına bağlanır. DS bileşenlerinin sınıflarını v4'ün yeniden üretmesi gerekmez, v3
  preset'i ve `content` taraması da gerekmez.
- Greetside'daki elle sarmalama (`scripts/build-ds-css.mjs`, `@import … layer(ds)`) artık gerekmez.
- Peer aralığı (0.4.0'dan itibaren): `@wowsyler/ds-tokens` ve `@wowsyler/ds-ui` ikisi de `tailwindcss`'i
  `^3.4.0 || ^4.0.0` olarak ve **isteğe bağlı** peer olarak bildirir. v4 projesinde artık peer uyarısı çıkmaz.
  ds-tokens'ın v3 preset'i Tailwind'i içe aktarmayan düz bir nesnedir. v4'te preset kullanılmaz, köprü CSS'i kullanılır.
  (0.3.0 ve öncesinde ds-tokens aralığı `^3.4.0` idi; v4 projesinde zararsız bir peer uyarısı verirdi.)
- v4'te `pointer-coarse:` yerleşiktir; `hover-none:` gerekiyorsa:
  `@custom-variant hover-none (@media (hover: none));`

## 7. Expo / React Native

```bash
pnpm add @wowsyler/ds-ui-native @wowsyler/ds-tokens react-native-safe-area-context
# Grafikler (./charts) kullanılacaksa:
npx expo install react-native-svg
```

```tsx
import { NativeThemeProvider, Screen, Button, ListRow, useBreakpoint } from "@wowsyler/ds-ui-native";
import { DonutChart } from "@wowsyler/ds-ui-native/charts"; // yalnızca react-native-svg kuruluysa

export default function App() {
  return (
    <NativeThemeProvider
      theme="fisly"
      mode="system"
      // İsteğe bağlı: expo-font ile yüklenen aileler (tek ad ya da ağırlık haritası)
      fonts={{
        body: { regular: "Inter_400Regular", medium: "Inter_500Medium", bold: "Inter_700Bold" },
        heading: "PlayfairDisplay_700Bold",
      }}
    >
      <Screen>
        <Button title="Kaydet" onPress={() => {}} />
      </Screen>
    </NativeThemeProvider>
  );
}
```

- **Metro** paketi `react-native` alanı/export koşuluyla doğrudan TypeScript
  kaynağından (`src/`) derler; ek Babel ayarı gerekmez. Tip çözümlemesi Expo'nun
  `tsconfig.base` ayarıyla (`customConditions: ["react-native"]`) ya da
  `dist/*.d.ts` üzerinden çalışır.
- **Expo SDK 52 ve öncesi:** Metro'da package `exports` desteği
  varsayılan kapalıdır; ana giriş çalışır ama `@wowsyler/ds-ui-native/charts`
  alt yolu için açın:

  ```js
  // metro.config.js
  const { getDefaultConfig } = require("expo/metro-config");
  const config = getDefaultConfig(__dirname);
  config.resolver.unstable_enablePackageExports = true;
  module.exports = config;
  ```

  SDK 53 ve sonrasında (ör. Fisly, SDK 57) `exports` desteği varsayılan açıktır; ek ayar gerekmez.
- **Jest (tüketici uygulama testleri):** paket TypeScript/ESM kaynağıyla gelir; jest-expo /
  react-native preset'inin `transformIgnorePatterns` listesine `@wowsyler` kapsamını ekleyin, yoksa
  testler `SyntaxError: Cannot use import statement outside a module` ile düşer:

  ```js
  // jest.config.js
  module.exports = {
    preset: "jest-expo",
    transformIgnorePatterns: [
      "node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|react-navigation|@react-navigation/.*|@wowsyler/.*))",
    ],
  };
  ```
- **TypeScript (RN 0.87+ katı tipleri):** 0.10.1'den itibaren `tsconfig`'de
  `react-native-legacy-deep-imports` koşulu gerekmez; Expo'nun varsayılan
  `customConditions: ["react-native"]` ayarı yeterlidir. Ref'i bileşenden türetin:
  `useRef<React.ComponentRef<typeof TextInput>>(null)`.
- Peer bağımlılıklar: `react >=18`, `react-native >=0.76`,
  `react-native-safe-area-context >=4.12`, isteğe bağlı `react-native-svg`
  (yalnız `./charts`). Reanimated / gesture-handler / expo-haptics **gerekmez**:
  sheet sürükleme, toast ve carousel `Animated` + `PanResponder` ile çalışır.
- Tablet: `useBreakpoint()` (`isPhone`, `isTablet`, `isLandscape`, `up("md")`),
  `useResponsiveValue({ base, md, lg })`, `<Show>` / `<Hide>`; `Screen` tablette
  içeriği okunabilir genişlikte ortalar.
- RTL: `I18nManager.isRTL` otomatik okunur; `direction="rtl"` ile
  zorlanabilir, `useIsRTL()` hook'u mevcuttur.
- NativeWind kullanan projeler (Dolap mobil) aynı renkler için
  `@wowsyler/ds-tokens/tailwind-preset`'i NativeWind'in `presets` alanına
  ekleyebilir.

**Önerilen kök sağlayıcı sırası:**

```tsx
import * as Haptics from "expo-haptics";
import {
  NativeThemeProvider, DsLocaleProvider, IconProvider, HapticsProvider, ToastProvider,
  type HapticsAdapter,
} from "@wowsyler/ds-ui-native";

const haptics: HapticsAdapter = {
  selection: () => Haptics.selectionAsync(),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
};

export default function Root() {
  return (
    <NativeThemeProvider theme="fisly" mode="system">
      <DsLocaleProvider locale="tr">
        <IconProvider render={(name, { size, color }) => <AppIcon name={name} size={size} color={color} />}>
          <HapticsProvider adapter={haptics}>
            <ToastProvider max={3} position="bottom">
              <App />
            </ToastProvider>
          </HapticsProvider>
        </IconProvider>
      </DsLocaleProvider>
    </NativeThemeProvider>
  );
}
```

- **Haptik:** varsayılan no-op'tur. `HapticsProvider adapter` ya da uygulama başında bir kez
  `setHapticsAdapter(adapter)`. Toast, ActionSheet, sheet snap ve ConfirmSheet kullanır. `useHaptics()` → `trigger(kind)`.
- **Toast:** `ToastProvider` + `const { toast, dismiss } = useToast()`; `toast.success("Kaydedildi")`,
  `toast({ title, tone, action: { label, onPress } })`. RN `Modal` ayrı pencere açtığından açık bir `Sheet`
  üstünde toast göstermek için Sheet içine ikinci bir `ToastProvider` koyun.
- **İkonlar:** paket ikon kütüphanesine bağlı değildir. `IconProvider` yoksa `Icon` hiçbir şey çizmez
  (kamera/görsel düğmeleri metin glifine düşer). `render` bilinmeyen ad için `null` döndürmelidir.
- **Tema köprüsü:** uygulamanın kendi tema nesnesi varsa DS'i çatallamadan eşleyin:

  ```tsx
  import { NativeThemeProvider, createThemeBridge } from "@wowsyler/ds-ui-native";
  const mapping = { colors: { primary: "colors.brand", background: "colors.background" }, radiusBase: "radius" };
  <NativeThemeProvider
    theme="glowscan"
    overrides={{ light: createThemeBridge(appLight, mapping), dark: createThemeBridge(appDark, mapping) }}
  >…</NativeThemeProvider>
  ```

  Çekirdek renk verilince türetilmiş token'lar (`primarySubtle`, `link` …) yeniden üretilir. Kontrast
  denetimi uygulamanın sorumluluğundadır. Ayrıntı: [`migration-0.2.md` → Faz 5f → Tema köprüsü](migration-0.2.md#tema-köprüsü-createthemebridge--overrides).
  Kalıcı bir tema için [`yeni-tema-ekleme.md`](yeni-tema-ekleme.md) dosyasına bakın.

## 8. Tema, karanlık mod ve RTL

**Web — `DsThemeProvider`:**

| Prop | Varsayılan | Açıklama |
|---|---|---|
| `defaultTheme` / `theme` | `"deploylens"` | `deploylens` · `dolap` · `randevu` · `glowscan` · `fisly` · `textmanipulator` · `inspectrelease` · `seoloader` |
| `defaultMode` / `mode` | `"system"` | `light` · `dark` · `system` |
| `defaultDir` / `dir` | `"ltr"` | `ltr` · `rtl` — Radix bileşenlerine de iletilir |
| `applyTo` | `"root"` | `root`: `<html>`'e sınıf/`dir` yazar (uygulamalar). `self`: sarmalayıcı `div`'e uygular (önizleme, iç içe tema) |

`default*` prop'ları kontrolsüz, `theme`/`mode`/`dir` kontrollü kullanım içindir.

```tsx
"use client";
import { ThemeSelect, ThemeModeToggle, ThemeDirectionToggle, useDsTheme } from "@wowsyler/ds-ui";

const { theme, setTheme, mode, setMode, resolvedMode, dir, setDir } = useDsTheme();
```

- Tailwind olmadan da çalışır: tema sınıfı (`theme-<ad>`) ya da
  `data-theme="<ad>"` + `dark` sınıfı CSS değişkenlerini değiştirir.
- **RTL:** bileşenler mantıksal utility'ler (`ms-*`, `pe-*`, `start-*`,
  `text-start`) kullanır; `dir="rtl"` ile otomatik aynalanır. Kendi kodunuzda da
  `ml-*`/`left-*` yerine mantıksal karşılıklarını tercih edin.

**React Native — `NativeThemeProvider`:** `theme`, `mode`, `fonts`,
`direction`, `overrides` (tema köprüsü); `useNativeTheme()` → `theme` (çözümlenmiş renk/ölçek), `mode`,
`setMode`, `toggle`, `fonts`, `direction`.

- **`textmanipulator`** (0.2.0'da eklendi, metin araçları sitesi): logo moru `#6C30ED` → mavi, zinc nötrler,
  Plus Jakarta Sans + JetBrains Mono (`fonts.css` içinde). Web'de `DsThemeProvider theme="textmanipulator"` ya da
  `<html class="theme-textmanipulator">`; RN'de `NativeThemeProvider theme="textmanipulator"`. Light `chart4`
  bu dalda kontrast testi (grafik rengi ≥ 3:1) için `#F59E0B` → `#CE8509` koyulaştırıldı.
- **`inspectrelease`** (0.4.0'da eklendi, browser-compare / InspectRelease): uygulamanın kendi kimliği. Primary
  neredeyse siyah `#171717` (dark'ta `#F7F7F8`), shadcn neutral nötrler, durum renkleri diff sınıflandırma
  token'larından (`--signal-*`), grafik/gradyan marka moru `#7C3BED` + camgöbeği. IBM Plex Sans + Archivo + IBM Plex Mono
  (`fonts.css` içinde), radius 8px. `DsThemeProvider theme="inspectrelease"` / `<html class="theme-inspectrelease">`;
  RN'de `NativeThemeProvider theme="inspectrelease"`. Uygulamaya özgü `--brand*`, `--signal-*`, `--risk-*` token'ları
  DS'te yoktur, uygulamanın Tailwind `extend`'inde kalır.
- **`seoloader`** (SEOLoader, seo-world): teal primary `#0F766E` (dark'ta `#2DD4BF`), teal → sky gradyan
  (`#0F766E` → `#0369A1`), slate nötrler, Plus Jakarta Sans + JetBrains Mono (`fonts.css` içinde), radius 10px.
  `DsThemeProvider theme="seoloader"` / `<html class="theme-seoloader">`; RN'de `NativeThemeProvider theme="seoloader"`.

Yeni bir proje teması eklemek için: [`yeni-tema-ekleme.md`](yeni-tema-ekleme.md).

## 8a. Metinler (i18n) ve ikonlar

**i18n — `DsLocaleProvider`** (web ve RN, aynı API):

```tsx
import { DsLocaleProvider } from "@wowsyler/ds-ui"; // RN: "@wowsyler/ds-ui-native"

<DsLocaleProvider locale="en" messages={{ dialog: { close: "Dismiss" } }}>{app}</DsLocaleProvider>
```

- `locale`: `"tr"` (varsayılan) | `"en"` gömülü; diğer diller aşağıda. `messages`: kısmi, derin birleşen override. Parametreli metinler fonksiyondur.
- Sağlayıcı olmadan bileşenler Türkçe varsayılanlarla çalışır.
- Öncelik: açık prop (`aria-label`, `labels`, `closeLabel` …) → `messages` → yerleşik sözlük.
- Diğer diller ayrı giriş noktasıdır: `import { de } from "@wowsyler/ds-ui/locales/de"` →
  `<DsLocaleProvider locale="de" messages={de}>`. Diller: de, fr, es, it, pt, pt-BR, nl, pl, ar, **zh**
  (Basitleştirilmiş Çince) ve **ja** (0.5.2). `zh-Hans`, `zh-CN`, `zh-TW` … `zh` sözlüğüne; `ja-JP` `ja`'ya çözülür.
- `useDsMessages()` etkin sözlüğü, `useDsLocale()` dil kodunu, `useDsIntlLocale()` (0.5.2) Intl etiketini verir.
  Sözlükler `dsMessagesTr` / `dsMessagesEn` olarak dışa aktarılır (başka dil için tam sözlük üretmekte kullanılabilir).
  Web'de `useDsMessages()` tüm tr + en sözlüğünü (~90 kB) paketinize taşır; DS bileşenleri bunu kullanmaz.
- Tarih adları (`MonthCalendar`, `Scheduler`, `MonthYearPicker`; RN `Calendar`, `WeekCalendar`, `DatePicker`) ve sayı
  biçimleri **istenen** dilden `Intl` ile üretilir (0.5.2): sözlüğü olmayan `locale="ko"` metinde `en`e düşer ama ay
  adları/sayılar Korece biçimlenir; `zh-TW` `zh` metinleriyle `zh-TW` biçimini kullanır. Web `Calendar`
  (react-day-picker) date-fns `locale` verilmezse ay başlığını, ay listesini ve gün adlarını da DS dilinden (Intl)
  üretir (0.6.0; önceden İngilizce/tarayıcı dili). `DatePicker` / `DateRangePicker` date-fns dili: sağlayıcısız `tr`,
  `en` → en-US, diğer dillerde Intl yedeği; tam yerelleştirme için `locale={de}` (`react-day-picker/locale`) verin —
  eşleme tablosu [migration § 0.6.0](migration-0.2.md#060--proje-istekleri-yeni-isteğe-bağlı-apiler).
- 0.2–0.3 ile gelen bileşenler de aynı kurala bağlandı: `NoticeStack` (`label`), `TextWorkspace`
  (`labels`, `downloadFileName`), `SplitWorkspace` (`tabLabels`, `handleLabel`), `OptionForm` (`labels`),
  `LanguageSelector` (`label`, `triggerAriaLabel`), `DiffViewer` (`labels`), `UserAccountMenu` (`*Label`),
  `Dialog`/`Sheet`/`ResponsiveDialog` (`closeLabel`). Prop verilmezse metin sözlükten gelir. **Varsayılan dil
  `tr`'dir**: İngilizce site (ör. textmanipulator) uygulamayı `<DsLocaleProvider locale="en">` ile sarmalıdır,
  yoksa ör. kapat düğmesi "Kapat" okunur.

**İkonlar — `Icon` + `IconProvider`:**

```tsx
// Web: lucide varsayılan; adla ya da bileşenle
import { Search } from "lucide-react";
import { Icon, IconProvider } from "@wowsyler/ds-ui";
<Icon as={Search} size="sm" />
<Icon name="close" label="Kapat" />   // label → role="img"; yoksa dekoratif
<IconProvider icons={{ close: MyCloseIcon }}>{app}</IconProvider>   // ad haritasını birleştirerek ezer
```

- Boyutlar token ölçeğinden: `xs · sm · md · lg · xl` (12/16/20/24/32 → `size-icon-*`).
- RN: `<IconProvider render={(name, { size, color }) => …}>` (bkz. § 7).

## 9. Sürüm yükseltme ve yayın

Sürümler [Changesets](https://github.com/changesets/changesets) ile yönetilir.
Üç paket **sabit grup**tur: biri yükselince hepsi aynı sürüme geçer.

**Katkı verenler için (bu repo):**

1. Değişikliği yapın, ardından `pnpm changeset` → paketleri ve sürüm tipini
   seçin (`patch` hata düzeltme, `minor` yeni özellik, `major` kırıcı
   değişiklik), açıklama yazın. Oluşan `.changeset/*.md` dosyasını PR'a ekleyin.
2. `main`'e push edilince **Release** iş akışı `changeset-release/main` dalını
   günceller (sürüm numaraları + CHANGELOG). Actions PR açamadığı için bu dal
   `git merge --ff-only origin/changeset-release/main` ile `main`'e alınıp push edilir.
3. Bir sonraki Release çalışması paketleri derleyip npmjs.com'a yayınlar
   (`scripts/publish-npm.mjs`). Kimlik doğrulama npm Trusted Publishing (OIDC)
   ile yapılır; token ya da secret gerekmez, provenance otomatik eklenir.

**Tüketiciler için:**

```bash
pnpm up "@wowsyler/ds-*" --latest
```

Değişiklikler her paketin `CHANGELOG.md` dosyasındadır. `major` yükseltmelerde
CHANGELOG'daki geçiş notlarını okuyun.

## Sık karşılaşılan sorunlar

| Belirti | Neden / çözüm |
|---|---|
| `401 Unauthorized` / `404 Not Found` (kurulumda) | `.npmrc`'de eski `@wowsyler:registry=https://npm.pkg.github.com` satırı kalmış ya da lockfile eski registry'yi gösteriyor; satırı silip lockfile'ı yeniden üretin (bkz. [§ 2](#2-github-packagestan-geçiş)). |
| Butonlar beyaz, renkler yok | Tema CSS'i yüklenmemiş: `styles.css` (veya `css/themes.css`) import edilmeli ve `<html>`/sarmalayıcıda `theme-<ad>` sınıfı olmalı. |
| Menü/diyalog içeriği serif fontla ya da temasız görünüyor | `DsThemeProvider`'ı `applyTo="root"` ile kullanın; portal içerikleri tema değişkenlerini `<html>`'den alır. |
| Kendi Tailwind derlemenizde bileşenler stilsiz | `content` dizisine `dsUiContent` eklenmemiş. |
| Next.js'te sayfa JS'i çok büyük | `experimental.optimizePackageImports: ["@wowsyler/ds-ui"]` ekleyin. |
| RN'de `./charts` import hatası | `react-native-svg` kurulu değil (`npx expo install react-native-svg`). |
| `Form`/`useForm` `@wowsyler/ds-ui`'de bulunamıyor | 0.2'de `@wowsyler/ds-ui/form` alt girişine taşındı. |
| `Cannot find module 'react-hook-form'` (ya da `zod`, `@hookform/resolvers`) | `/form` girişi isteğe bağlı peer'lar ister: `pnpm add react-hook-form @hookform/resolvers zod`. |
| Tailwind v4'te uygulama sınıfları DS stillerini ezemiyor | `styles.css` yerine `styles.layered.css` kullanın ve `@layer theme, base, ds, components, utilities, ds-variants;` satırını dosyanın en başına koyun. |
| Tailwind v4'te DS `Sidebar` masaüstünde görünmüyor / DS'in `md:`, `hover:` sınıfları çalışmıyor | 0.5.2 `styles.layered.css` tüm DS stillerini utilities'in altına koyuyordu; uygulamanın `.hidden`'ı DS `md:block`'u eziyordu. 0.5.3'e yükseltin ([§ 6](#6-tailwind-v4-projeleri)). |
| Tailwind v4'te uygulamanın `sm:p-6 lg:p-8` gibi iki kırılımlı sınıfı geniş ekranda küçük değerde kalıyor | DS de `sm:p-6` üretiyor (bilinen kalıntı, [§ 6](#6-tailwind-v4-projeleri)): `sm:max-lg:p-6 lg:p-8`. |
| RN'de `Icon` görünmüyor | `IconProvider render={…}` bağlanmamış. |
| RN'de haptik yok | Adaptör bağlanmamış: `HapticsProvider adapter` ya da `setHapticsAdapter`. |
