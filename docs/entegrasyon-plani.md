# Faz 7 — Proje Entegrasyon Planı

Tarih: 2026-12-06 · Kapsam: `@wowsyler/ds-tokens`, `@wowsyler/ds-ui`, `@wowsyler/ds-ui-native` → 5 tüketici proje.

> **Bu belge yalnızca bir plandır.** Kullanıcı kararı (2026-12-04): projelere şimdi kod yazılmaz.
> Aşağıdaki adımlar, her proje kendi reposunda bilinçli olarak ele alındığında uygulanır.
> Dosya yolları ve sayılar 2026-12-06'da repolar okunarak çıkarıldı. Projeler değiştikçe
> uygulamadan önce yeniden doğrulayın.

Kaynaklar: `docs/ui-ux-denetim-ve-plan-2026-12.md` (kararlar), `docs/migration-0.2.md` (0.1 → 0.2 kırılımları),
`docs/api-sozlesmesi.md`, `docs/kurulum.md`.

Güven etiketleri:
- **doğrudan**: DS bileşeni aynı işi aynı API şekliyle yapar. İçe aktarma yolunu değiştirmek yeterlidir.
- **uyarlama gerekir**: DS karşılığı var ama prop/olay adı, görünüm ya da davranış farklı. Çağrı yerleri değişir.
- **DS'te yok**: karşılığı yok. Yerel bileşen kalır ya da önce DS'e eklenmesi gerekir.

Efor: **S** ≤ 1 gün · **M** 2–4 gün · **L** 1–2 hafta.

---

## 0. Ön koşul: 0.2.0 henüz yayımlanmadı

> **Güncel durum (2026-12-07):** Bu bölüm tarihseldir. Paketler npmjs.com'da herkese açık yayında; registry/token adımları için §6.2'ye bakın.

- Üç paketin `package.json` sürümü hâlâ `0.1.0`. Repoda etiket yok. `.changeset/` altında bekleyen 8 changeset var.
  Faz 6 (kalite + yayın) tamamlanmadı. Yani **registry'de 0.2.0 yok**. Hiçbir proje adımı Faz 6 yayını bitmeden başlamaz.
- `packages/ui-native/package.json` içinde **`publishConfig` yok**. `ds-tokens` ve `ds-ui`'de
  `"registry": "https://npm.pkg.github.com"` var. CI'daki `release.yml`, `setup-node registry-url` ile
  GitHub Packages'a yönlendiriyor. Ama yerelden ya da başka bir akıştan yapılan `changeset publish`,
  ui-native'i **npmjs'e** itebilir. Greetside'ın CLAUDE.md'si de bu konuda uyarıyor.
  Yayın öncesinde ui-native'e diğer iki paketle aynı `publishConfig` eklenmeli (DS tarafında yapılacak iş).
  RN projeleri (NovaDermIQ, Fisly, Dolap mobil) bu düzeltmeye bağlı.
- `docs/kurulum.md` §7'deki "Expo SDK 52 ve öncesi (ör. Fisly)" notu eskidi. Fisly artık **Expo SDK 57** kullanıyor.
  Metro'da package `exports` varsayılan olarak açık (SDK 53+), `unstable_enablePackageExports` gerekmez.
  Ayrıca §6, v4 projeleri için hâlâ `styles.css` gösteriyor; `styles.layered.css` önerilmeli.
  Bu belge `kurulum.md`'yi değiştirmez; Faz 6 dokümantasyon işine not olarak düşülür.

---

## 1. Greetside (`appointment-global`) — 0.1.0 → 0.2.0

### 1.1 Mevcut durum

| Alan | Değer |
|---|---|
| Yapı | npm workspaces (kök yalnız `packages/*`); `apps/web-public` ve `apps/web-admin` bağımsız npm projeleri; .NET backend |
| Sürümler | Next `15.5.29`, React `19.0.0`, **Tailwind v4** (`@tailwindcss/postcss ^4`), TypeScript 5.6 |
| DS | `@wowsyler/ds-ui` + `@wowsyler/ds-tokens` **`0.1.0` pinli** (iki uygulamada da). `overrides` ile ds paketlerinin `tailwindcss` peer'ı uygulamanınkine bağlanmış |
| Registry | `apps/*/.npmrc` → `${GH_PACKAGES_TOKEN}` (DS'in önerdiği `NPM_TOKEN` değil). CI: `GITHUB_TOKEN` + `packages: read`; Docker: `--mount=type=secret,id=gh_packages_token` |
| CSS | web-public: `scripts/build-ds-css.mjs` (predev/prebuild) `styles.css`'i `public/ds/ds-ui.css` olarak `@layer ds { … }` içine sarıyor. Dosya `components/ds/DsStylesheet.tsx` içinde `<link precedence="ds">` ile yükleniyor. `components/site/site-ds.css` ise `@import "@wowsyler/ds-ui/styles.css" layer(ds);` kullanıyor. web-admin: `app/globals.css` içinde `@import "@wowsyler/ds-ui/styles.css" layer(ds);` + `@import "@wowsyler/ds-tokens/css/randevu.css";` + elle yazılmış `@theme inline` renk köprüsü |
| Tema | `randevu` (web-admin `<html class="theme-randevu">`). Tenant markası runtime'da `--primary`/`--ring`/`--secondary` ile eziliyor (RFC-0032). Pazarlama kabuğu `themeToCss(randevu)` çıktısını satır içi basıyor (`components/marketing/MarketingShell.tsx`) |

DS kullanımı (`grep "@wowsyler/ds-"`):
- **web-public:** 34 dosya bileşen içe aktarıyor. Yalnızca `Button`, `Card`, `Badge`, `Input`, `Label`, `Textarea`, `cn`, `CtaBanner`, `FeatureCard`, `SplitHero`,
  `CenteredHero`, `FooterColumns`, `MarketingShell` kullanılıyor. Ayrıca `ds-tokens` fontları (`lib/site/theme-fonts.ts`, `MarketingShell.tsx`, `_site-preview/layout.tsx`),
  `randevu`/`themeToCss` (`MarketingShell.tsx`, `lib/site/theme-parity.test.ts`).
- **web-admin:** `components/ui/{button,card,input,textarea,label}.tsx` DS bileşenlerini yeniden ihraç ediyor (115 dosya `@/components/ui/button`'ı içe aktarıyor).
  `components/theme/theme-provider.tsx` → `hexToHslTriplet`.

Yerel bileşen envanteri:
- web-admin `components/`: 31 klasörde yaklaşık 160 `.tsx`.
  - `ui/` altında 9 dosya: button, card, dialog, input, label, select, spinner, textarea, toast. Bunlardan 5'i DS sarmalayıcısı, 4'ü yerel.
  - `scheduling/` 19, `site/` 20 dosya.
- web-public `components/`: 17 klasörde yaklaşık 71 `.tsx`. `booking/` 15, `site/` 16 dosya.
  - `site/` blok render'ı kendi `sb-*` stillerini kullanıyor ve **bilinçli olarak DS'e bağlı değil**.

### 1.2 0.1.0 → 0.2.0 geçiş kontrol listesi

Kurulu 0.1.0 (`apps/web-public/node_modules/@wowsyler/ds-ui/dist`) ile DS `packages/ui/dist/` karşılaştırıldı: `.d.ts` dosyaları ve çalışma zamanı JS'i.

> **Karşılaştırma tabanı:** `dist/` 2026-12-06 03:53'te HEAD `0ddd439` üzerinden derlenmişti. Faz 6 paralel ilerliyor:
> çalışma ağacında 111 commit'lenmemiş dosya değişikliği var. Yayımlanacak 0.2.0 bundan farklı olabilir.
> Faz 6 yayını sonrasında aşağıdaki kontrol **kapı olarak yeniden çalıştırılmalı**:
>
> ```bash
> OLD=apps/web-public/node_modules/@wowsyler/ds-ui/dist/components   # 0.1.0
> NEW=<0.2.0 kurulumu>/node_modules/@wowsyler/ds-ui/dist/components
> for f in ui/button ui/card ui/label ui/input ui/textarea ui/badge marketing/feature-card marketing/split-hero \
>          marketing/footer-columns marketing/cta-banner marketing/centered-hero layout/marketing-shell; do
>   diff "$OLD/$f.d.ts" "$NEW/$f.d.ts"; diff "$OLD/$f.js" "$NEW/$f.js"
> done
> ```

**Bileşen API'si: kırılım yok.**

| Kırılmaması gereken öğe | 0.1 → 0.2 farkı | Greetside'daki kullanım | Eylem |
|---|---|---|---|
| `Button` / `buttonVariants` / `ButtonProps` | `size` tipi: `"default"` → `"md"` (varsayılan zaten `md`, sınıflar aynı `h-9 px-4 py-2`). Varyant adları **değişmedi** (`default·secondary·outline·ghost·link·destructive`) | `size="default"`: **0** kullanım (çok satırlı ve dinamik ifadeler dahil tarandı). Kullanılan boyutlar: `sm` 185, `icon` 13, `lg` 12. `variant="default"` dinamik olarak 15 yerde (ör. `SessionBoard.tsx:158`) geçerli kalıyor | Kod değişikliği yok. Yalnızca `web-admin/components/ui/button.tsx`'teki yorumda "sm/default/lg/icon" → "sm/md/lg/icon" |
| `Badge` | Artık `<span>` + `forwardRef`. `BadgeProps` artık `HTMLAttributes<HTMLSpanElement>`. Varyantlar aynı | `variant="secondary"` 2, `variant="success-soft"` 1 kullanım (`TenantHome.tsx`, `BookingPreview.tsx`, `PricingToggle.tsx`) | Kod değişikliği yok. `inline-flex` olduğu için düzen aynı. Rozeti `div` seçiciyle sorgulayan test varsa güncellenir |
| `Card`, `CardHeader`, `CardDescription`, `CardContent`, `CardFooter` | Fark yok | `web-admin/components/ui/card.tsx` (CardTitle yerel kalır, `as="h1"` a11y gereği) | Yok |
| `Label`, `Input`, `Textarea`, `cn` | Fark yok | `web-admin/components/ui/{input,textarea}.tsx` sarmalıyor (`aria-[invalid=true]:border-destructive`) | Yok |
| `FeatureCard`, `SplitHero`, `FooterColumns`, `CtaBanner`, `CenteredHero`, `MarketingShell` | Fark yok. Hepsi kök barrel'dan export edilmeye devam ediyor (`dist/index.d.ts` doğrulandı). `MarketingShell` `layout/` altında, diğerleri ayrıca `/marketing` alt girişinde | `HomeLanding.tsx`, `MarketingParts.tsx`, `_site-preview/theme/[key]/page.tsx` | Zorunlu değil. 1.0 hazırlığı için `@wowsyler/ds-ui/marketing` alt girişine geçiş isteğe bağlı |
| Silinen bileşenler (AlertCallout, AnnouncementBar, PromoBanner, BottomSheetDraggable, MetricBar, StatCard, KpiTile, EmptyState, ResultState, ErrorPageState, DataTableAdvanced, ResponsiveTable …) | Kaldırıldı | **Hiçbiri kullanılmıyor** | Yok |
| `Form*` → `/form` alt girişi | Kök barrel'dan kalktı | Kullanılmıyor (web-admin kendi formlarını `zod` ile kuruyor) | Yok |
| Ton adları (`error`/`danger` → `destructive`), `onChange` → `onValueChange` | — | Etkilenen bileşen kullanılmıyor | Yok |

**Asıl kırılma noktaları (TSX dışı):**

1. **`apps/web-public/lib/site/theme-parity.test.ts` kesin kırılır.**
   Test, `renderThemeCss(def) === themeToCss(asDsTheme(def))` eşitliğini kontrol ediyor.
   - 0.1.0'daki `themeToCss` yalnızca `theme.colors.light` değerlerini yazıyordu (`node_modules/@wowsyler/ds-tokens/dist/css.js:49`).
   - 0.2'deki `themeToCss`, `resolveColors()` ile türetilmiş değişkenleri de yazıyor (`packages/tokens/src/css.ts:76`):
     `--primary-subtle`, `--*-subtle-foreground`, `--*-border`, `--border-strong`, `--placeholder`, `--disabled*`, `--link`,
     `--focus-ring`, `--scrim`, `--on-media`, `--surface1..3`, `--chart-1..8`, `--chart6..8`, `--chart-grid/axis/seq*/div*`.
   - `packages/site-themes/src/css.ts` (`renderThemeCss`) yalnızca `COLOR_ROLES` çekirdek bloğunu yazıyor. Paket bilinçli olarak ds-tokens'a çalışma zamanı bağımlılığı taşımıyor (test yorumu).
   - Düzeltme iki yoldan biriyle yapılır:
     - (a) `renderThemeCss` aynı türetilmiş seti üretir. Türetme mantığı kopyalanır ya da bağımlılık kabul edilir.
     - (b) Test yalnızca çekirdek renk bloğunu (`--radius`/`--font-*` dahil) karşılaştıracak şekilde daraltılır.
   - **(b) önerilir.** Karar (2026-12-06, § 6.5 d): site temaları Greetside'da kalır, yani yol (b).
     - Site blokları kendi `sb-*` stillerini kullanıyor.
     - `_site-preview/theme` rotasında render edilen marketing bileşenleri ve kırılmaması gereken set türetilmiş değişkenleri okumuyor
       (0.2 `dist` JS'inde `subtle|border-strong|focus-ring|surface[123]` araması: Button/Card/Badge/Input/Textarea/Label/marketing/MarketingShell → eşleşme yok).
     - (a), site teması altında türetilmiş token okuyan bir DS bileşeni kullanılmaya başlandığında gündeme gelir.
   - Değişecek dosya: `apps/web-public/lib/site/theme-parity.test.ts` (ve (a) seçilirse `packages/site-themes/src/css.ts`).
   - Aynı testteki "renk rolleri ColorTokens anahtarlarıyla aynı küme" kontrolü geçer, çünkü `ColorTokens` çekirdek anahtarları değişmedi.
2. **Font eşitliği testi** (`theme-parity.test.ts` "fontlar"). `ds-tokens/fonts/` 0.1'den beri değişmedi, dosya listesi aynı.
   Test geçmeli; yine de `scripts/design/gen-site-fonts.mjs --check` ile doğrulanmalı.
3. **CSS görsel farkları (bileşen sınıfları aynı ama derlenmiş CSS değişti):**
   - z-index katmanları: modal 300, popover 400, toast 500, tooltip 600 (önceden hepsi `z-50`).
   - motion değişkenleri, elevation gölgeleri.
   - Diakritik düzeltilmiş `tr` sözlüğü (Dialog "Close" → "Kapat" vb. Greetside bu bileşenleri DS'ten almadığı için etkisi yok).
   - Kök `:root` üzerinde yeni `--duration-*`, `--ease-*`, `--z-*` değişkenleri. Bunlar `@layer ds` içinde olduğu için uygulamanın v4 utility'leri yine üstte kalır.
   - web-admin'in yerel `components/ui/dialog.tsx` ve `toast.tsx` dosyaları kendi z-index'ini kullanıyor. DS'in yeni katman değerleriyle yığılma sırası ayrıca kontrol edilmeli.
4. **`@theme inline` köprüsü** (`web-public/app/globals.css`, `web-admin/app/globals.css`). Yalnızca 0.1 renk satırlarını içeriyor.
   0.2'de uygulama kodunda `bg-primary-subtle`, `border-border-strong`, `z-modal`, `duration-base` gibi yeni utility'ler kullanılmak istenirse
   ilgili satırlar `@wowsyler/ds-tokens/css/v4-bridge.css`'ten eklenmeli. Zorunlu değil; yalnızca yeni token tüketilecekse gerekir.
5. **Tenant marka rengi ve türetilmiş token'lar:**
   - Runtime'da yalnızca `--primary`/`--ring`/`--secondary` eziliyor: web-admin `components/theme/theme-provider.tsx` ve web-public `(tenant)` layout'undaki `<style>` enjeksiyonu.
   - 0.2'de `--primary-subtle`, `--primary-border`, `--link`, `--focus-ring` derleme zamanında randevu çivit renginden türetiliyor. Tenant markası altında çivit kalırlar.
   - Kırılmaması gereken set bu değişkenleri okumuyor (yukarıdaki arama). Bu yüzden 0.2 yükseltmesini etkilemez.
   - Ama ikinci dalgadaki her bileşeni etkiler (Alert callout, StateView, Steps, Stat, Badge soft tonları …).
   - Çözüm: `deriveExtendedColors` ds-tokens'tan export ediliyor. Tema sağlayıcı aynı türetilmiş seti runtime'da üretip yazabilir.
6. **Bağımlılıklar (0.1 → 0.2 `package.json` farkı):**
   - `next-themes` kaldırıldı. Greetside kullanmıyor.
   - `react-hook-form`, `@hookform/resolvers`, `zod` isteğe bağlı peer oldu. web-admin `zod ^3.25.76`'yı zaten doğrudan kuruyor.
     `@hookform/resolvers` için yazılan `overrides` (`ajv 6.15.0`) artık gereksiz olabilir; `npm ls @hookform/resolvers` ile kontrol edilip kaldırılabilir.
   - Yeni doğrudan bağımlılıklar: `@radix-ui/react-menubar`, `react-navigation-menu`, `react-toolbar` (tam sürüm pinli).
   - `tailwindcss` peer aralığı `^3.4.0` → `^3.4.0 || ^4.0.0` (isteğe bağlı). Bu yüzden `overrides."@wowsyler/ds-ui".tailwindcss: "$tailwindcss"` ve
     `overrides."@wowsyler/ds-tokens".tailwindcss` **kaldırılabilir**. Kaldırmadan önce `npm ls tailwindcss` ile tek kopya kaldığı doğrulanmalı.
     ds-tokens'ın peer aralığı ayrıca kontrol edilir.

### 1.3 `build-ds-css.mjs` → `styles.layered.css`

- `dist/styles.layered.css` başlığı Greetside'ın ürettiğiyle birebir aynı:
  `@layer theme, base, ds, components, utilities;` + `@layer ds { … }`.
- **web-public `scripts/build-ds-css.mjs`: sadeleşir ama silinmez.**
  - Pazarlama kabuğu ve işletme ekranları CSS'i bundle'dan değil, `public/ds/ds-ui.css` + `<link precedence="ds">` ile alıyor.
    Amaç: DS CSS'inin aynı `/[locale]` rotasını paylaşan tenant/site HTML'ine sızmaması (`e2e/site-render.spec.ts` kapısı).
  - Bu yüzden dosyanın `public/` altına kopyalanması gerekmeye devam ediyor.
  - Script, sarmalama + `@import`/`@charset` denetimi yerine `require.resolve("@wowsyler/ds-ui/styles.layered.css")` → `copyFileSync` yapacak şekilde sadeleşir.
    Yaklaşık 5 satır; "Elle düzenlemeyin" başlığı korunur.
- **`apps/web-public/components/site/site-ds.css`:**
  - `@import "@wowsyler/ds-ui/styles.css" layer(ds);` → `@import "@wowsyler/ds-ui/styles.layered.css";`
  - **`layer(ds)` eklenmez.** Dosya zaten `@layer ds { }` içeriyor; eklenirse `ds.ds` iç içe katmanı oluşur.
  - Baştaki `@layer …` sıra bildirimi korunabilir (aynı sıra, zararsız).
- **`apps/web-admin/app/globals.css`:** satır 9 aynı şekilde `@import "@wowsyler/ds-ui/styles.layered.css";` olur.
  Satır 8'deki `@layer theme, base, ds, components, utilities;` `@import "tailwindcss"`ten önce kalmalı (ilk bildirim kazanır).
- `components/ds/DsStylesheet.tsx`: değişmez (`/ds/ds-ui.css` yolu aynı kalır).

### 1.4 Değişecek dosyaların tam listesi

| Dosya | Değişiklik | Zorunlu mu |
|---|---|---|
| `apps/web-public/package.json`, `apps/web-admin/package.json` | `@wowsyler/ds-ui` + `@wowsyler/ds-tokens` `0.1.0` → `0.2.0` (pinli kalır). `tailwindcss` override'larını kaldırmayı değerlendir | Evet |
| `apps/web-public/package-lock.json`, `apps/web-admin/package-lock.json` | `npm install` ile yenilenir | Evet |
| `apps/web-public/lib/site/theme-parity.test.ts` | Eşitlik testini çekirdek renk bloğuna daralt | Evet |
| `packages/site-themes/src/css.ts` | Yalnızca (a) seçilirse: türetilmiş token setini üret | Hayır |
| `apps/web-public/scripts/build-ds-css.mjs` | `styles.layered.css`'i kopyalayan tek adıma sadeleştir | Önerilir |
| `apps/web-public/components/site/site-ds.css` | `styles.layered.css` (layer() olmadan) | Önerilir |
| `apps/web-admin/app/globals.css` | `styles.layered.css` (layer() olmadan). İsteğe bağlı: v4 köprüsüne yeni token satırları | Önerilir |
| `apps/web-admin/components/ui/button.tsx` | Yorumdaki boyut adları (`default` → `md`) | Kozmetik |
| `CLAUDE.md` §"Tasarım sistemi paketi erişimi" | "Paketler pinli (`0.1.0`)" → `0.2.0` | Evet |
| e2e görsel temelleri (`apps/web-public` Linux temelleri) | `npm run test:e2e:visual:update --prefix apps/web-public` + fark incelemesi | Evet |

### 1.5 Yerel → DS eşleme (0.2 yükseltmesinden **sonra**, isteğe bağlı ikinci dalga)

| Yerel dosya | DS bileşeni (giriş) | Güven | Not |
|---|---|---|---|
| `web-admin/components/ui/spinner.tsx` | `Spinner` (kök) | doğrudan | DS Spinner sözlükten `aria-label` alıyor. Yerel olan `aria-hidden` |
| `web-admin/components/ui/dialog.tsx` (8 kullanım) | `Dialog` / `Sheet` (kök, Radix) | uyarlama gerekir | Yerel API `open` + `onClose` + `side`. DS API `open` + `onOpenChange`, yan panel `Sheet`. Odak tuzağı Radix'ten gelir |
| `web-admin/components/ui/toast.tsx` (**130** kullanım) | `Toaster` + `toast()` (sonner, kök) | uyarlama gerekir | Yerel `useToast().toast({ title, description, variant })` bağlam tabanlı. En ucuz yol: `useToast`'u sonner'a delege eden ince bir adaptör; çağrı yerleri değişmez |
| `web-admin/components/ui/select.tsx` (yerel `<select>`) | — | DS'te yok | Native `<select>` bilinçli tercih. DS `Select` Radix tabanlı; değiştirilmemeli |
| `web-admin/components/scheduling/working-hours/WeeklyHoursEditor.tsx` | `WeeklyHoursEditor` (kök) | uyarlama gerekir | Bileşen Greetside için yazıldı (Faz 5d). Değer şekli `WeeklyHours` (`migration-0.2.md` §5d); API DTO eşlemesi gerekir |
| `web-admin/components/scheduling/working-hours/DateExceptionList.tsx` | `DateExceptionList` (kök) | uyarlama gerekir | Aynı |
| `web-admin/components/site/editor/SectionList.tsx` (dnd-kit) | `SortableList` (kök, dnd-kit isteğe bağlı peer) | uyarlama gerekir | Greetside dnd-kit'i zaten kuruyor |
| `web-admin/components/dashboard/StatTiles.tsx` | `Stat` (kök) | uyarlama gerekir | `delta`/`trend` eşlemesi |
| `web-admin/components/dashboard/PeriodPicker.tsx` | `PeriodSwitcher` / `SegmentedControl` (kök) | uyarlama gerekir | Rol `radiogroup` olur; testlerin rol sorguları değişir |
| `web-admin/components/scheduling/shared/EmptyState.tsx` | `StateView` (kök) | doğrudan | `action` → `actions` |
| `web-admin/components/scheduling/shared/ErrorBanner.tsx`, `PlanLimitBanner.tsx` | `Alert appearance="callout"` (kök) | uyarlama gerekir | Ton adı `destructive` |
| `web-admin/components/scheduling/shared/TableSkeleton.tsx` | `SkeletonTable` (kök) | doğrudan | |
| `web-admin/components/layout/branch-switcher.tsx` | `AccountSwitcher` (kök) | uyarlama gerekir | Web'de `ContextSwitcher` adı yok (yalnızca native'de var) |
| `web-public/components/booking/ReservationSteps.tsx` | `Steps` (kök) | uyarlama gerekir | Tenant temasında görünür; görsel temel değişir |
| `web-public/components/booking/SlotGrid.tsx`, `DatePicker.tsx` | `TimeSlotGrid`, `Calendar` (kök) | uyarlama gerekir | Tenant yüzeyi. Önce görsel karar gerekir |
| `web-admin` takvim ekranları | `Scheduler`, `ResourceTimeline`, `MonthCalendar` (kök) | uyarlama gerekir | Faz 5d'de Greetside için eklendi. Ayrı iş paketi |

### 1.6 Adımlar, efor, risk, test

| # | Adım | Efor | Risk |
|---|---|---|---|
| 1 | 0.2.0 yayımlandıktan sonra iki uygulamada sürümü yükselt, lockfile'ları yenile | S | Düşük |
| 2 | Parity testini çekirdek bloğa daralt (ya da `renderThemeCss` türetme) | S | Düşük (b) / orta (a) |
| 3 | `styles.layered.css` geçişi (script + 2 CSS dosyası) | S | Düşük: katman sırası aynı |
| 4 | Görsel temeller + Lighthouse (`lighthouserc*.json`) | S | Orta: z-index ve gölge farkları beklenen değişiklik olarak onaylanmalı |
| 5 | (İsteğe bağlı) 1.5'teki ikinci dalga | M–L | Orta: toast adaptörü 130 çağrı yerine dokunur |
| 6 | (İkinci dalgadan önce) tenant marka rengi için türetilmiş token'ları runtime'da üret (`deriveExtendedColors`) | S | Orta: türetilmiş tonlar tenant rengine uymazsa soft yüzeyler çivit kalır |

Test:
- Her iki uygulamada `npm run lint && npm test && npm run build`.
- `test:e2e` (özellikle `e2e/site-render.spec.ts`: DS CSS'i site HTML'ine sızmamalı).
- `test:e2e:visual:update` sonrası farkları elle incele.
- axe testleri.
- web-admin'de dialog + toast + DS popover yığılma sırasını elle kontrol et.

---

## 2. InspectRelease (`browser-compare`)

### 2.1 Mevcut durum

| Alan | Değer |
|---|---|
| Yapı | pnpm 9 + turbo. Web: `apps/web` (`@inspectrelease/web`) |
| Sürümler | Next `^15.5.29`, React `^19`, **Tailwind `^3.4.14`** (PostCSS + autoprefixer), Radix (dialog, dropdown, label, scroll-area, select, slot, switch, tabs, toggle, toggle-group, tooltip), `sonner ^1.5`, `lucide-react ^0.454`, next-intl, zod 4 |
| Stil | shadcn/ui (`components.json`: new-york, neutral, cssVariables). `src/app/globals.css` (281 satır) `:root` HSL değişkenleri. Ek token'lar: `--brand*`, `--surface-1/2`, `--signal-*` (diff sınıflandırması), `--risk-*`. `tailwind.config.ts` → `darkMode: 'media'`, `content: ['./src/**/*.{ts,tsx}']` |
| Karanlık mod | `prefers-color-scheme` + `[data-theme-scope="product"|"marketing"]` kapsamları (RFC-0039/0041). `.dark` sınıfı **hiç yazılmıyor** |
| DS | Kullanmıyor. `.npmrc` yok |

Yerel bileşen envanteri (`apps/web/src`):
- `components/ui/`: 17 shadcn primitive. Kullanım sayıları:
  - `button` 79, `alert` 30, `skeleton` 30, `input` 28, `badge` 27, `card` 24, `label` 24
  - `select` 17, `dialog` 14, `table` 12, `textarea` 7, `switch` 5, `tabs` 4, `tooltip` 3, `scroll-area` 2, `toggle-group` 1, `dropdown-menu` 0
- `components/app-shell/` 7: AppContainer, AppFooter, Avatar, NavTabs, PageHeader, StatTile, Stepper.
- Diğer: `components/states/` 3, `components/form/` 4, `components/empty-state/` 1, `components/product/` 2.
- `features/`: 37 klasörde yaklaşık 150 `.tsx`. Öne çıkanlar: `marketing` 27, `diff-viewer` 14, `project-setup` 12, `onboarding` 10, `builds` 8, `billing` 7.

### 2.2 Eşleme tablosu

| Yerel dosya | DS bileşeni (giriş) | Güven | Not |
|---|---|---|---|
| `src/components/ui/button.tsx` (79) | `Button` (kök) | uyarlama gerekir | Varyant adları aynı (shadcn). Yerel `defaultVariants.size: 'default'` → DS `md`. Kullanımda yalnızca `sm` 71, `lg` 2 var. DS Button'da `bg-sheen` ve brightness hover var: görsel fark |
| `src/components/ui/label.tsx` (24) | `Label` (kök) | doğrudan | Görsel fark yok. Benimsenen tek primitive (aşağıdaki karar) |
| `src/components/ui/card.tsx` (24) | `Card` (kök) | uyarlama gerekir | DS `rounded-xl border bg-card shadow` (yükselti 2, tema-tonlu); IR `rounded-lg` + `shadow-sm`. 0.4.2'den itibaren `CardTitle as="h3"` ile başlık semantiği verilebilir |
| `src/components/ui/input.tsx` (28) | `Input` (kök) | uyarlama gerekir | DS `h-9` (dokunmatikte `pointer-coarse:h-11`); IR `h-10`. Formlarda satır yüksekliği değişir |
| `src/components/ui/switch.tsx` (5) | `Switch` (kök) | uyarlama gerekir | DS `h-5 w-9`; IR `h-6 w-11` |
| `src/components/ui/tabs.tsx` (4) | `Tabs` (kök) | uyarlama gerekir | DS `TabsList` `h-9 rounded-lg bg-muted/70 p-1`, tetikleyici `rounded-md`; IR'nin sekme ölçüsü ve köşe dili farklı |
| `src/components/ui/tooltip.tsx` (3) | `Tooltip` (kök) | uyarlama gerekir | DS `bg-primary text-primary-foreground` (IR temasında neredeyse siyah zemin) + `z-tooltip`; IR `bg-popover` + `border`. Overlay grubuyla birlikte taşınır |
| `src/components/ui/table.tsx` (12) | `Table` (kök) | uyarlama gerekir | DS satır `border-b` + `hover:bg-muted/50`, alt bilgi `bg-muted/50`, başlık hücresi `h-10 px-2 text-muted-foreground`; IR tabloları `--surface-1/2` yüzeyleri ve kendi kenarlık diliyle çiziliyor |
| `src/components/ui/dialog.tsx` (14), `select.tsx` (17), `dropdown-menu.tsx` (0) | `Dialog`, `Select`, `DropdownMenu` (kök) | uyarlama gerekir | Overlay grubu: DS `z-modal` (300) / `z-popover` (400) / `z-tooltip` (600); IR overlay'leri `z-50`. Tek tek taşınırsa yerel menü DS diyaloğunun arkasında açılır (`docs/kurulum.md` § 5a). DS "Kapat" metnini sözlükten alır; next-intl ile `DsLocaleProvider locale="en"` bağlanmalı. `select` Radix (yerel de Radix) |
| `src/components/ui/textarea.tsx`, `skeleton.tsx`, `scroll-area.tsx`, `toggle-group.tsx` | aynı adlı DS primitive'leri (kök) | doğrudan (teknik olarak) | shadcn kökenli, API uyumlu. Karar gereği yerel kopyalar şimdilik kalır; görsel karşılaştırma yapılmadan taşınmaz |
| `src/components/ui/badge.tsx` (27) | `Badge` (kök) | uyarlama gerekir | Yerel varyantlar `muted`, `riskLow/Medium/High/Critical`; `info/success/warning/destructive` soft görünümde ve `signal-*` renklerine bağlı. DS'te `*-soft` var ama `signal`/`risk` yok → alan rozetleri yerel `cva` olarak kalır ya da `StatusBadge` + `className` kullanılır |
| `src/components/ui/alert.tsx` (30) | `Alert` (kök) | uyarlama gerekir | `variant` → `tone` (`destructive`). `role="alert"` varsayılanı aynı |
| `src/components/app-shell/PageHeader.tsx` | `PageHeader` (kök, layout) | uyarlama gerekir | |
| `src/components/app-shell/StatTile.tsx` | `Stat` (kök) | uyarlama gerekir | |
| `src/components/app-shell/Stepper.tsx` | `Steps` (kök) | uyarlama gerekir | Onboarding akışı |
| `src/components/app-shell/Avatar.tsx` | `Avatar` (kök) | doğrudan | |
| `src/components/app-shell/NavTabs.tsx` | `NavTabs` (kök, composite) | uyarlama gerekir | |
| `src/components/empty-state/EmptyState.tsx`, `src/components/states/ErrorState.tsx`, `RouteError.tsx` | `StateView` (kök; `preset="500"` vb.) | uyarlama gerekir | `emptyStateRegistry.ts` preset'lere eşlenebilir |
| `src/components/states/Skeletons.tsx` | `SkeletonList`/`SkeletonTable`/`SkeletonCard` (kök) | doğrudan | |
| `src/components/form/ConfirmDestructiveDialog.tsx` | `AlertDialog` (kök) | uyarlama gerekir | |
| `src/components/form/FormField.tsx` | `FormField` (kök, ui-extras) | uyarlama gerekir | react-hook-form kullanılmıyorsa `/form` alt girişi gerekmez |
| `src/components/product/RiskGauge.tsx` | `Meter shape="ring"` + `thresholds` (kök) | uyarlama gerekir | Risk bantları (0–24/25–49/50–74/75–100) `thresholds` ile; renkler `risk-*` token'larında kalır |
| `src/components/product/ClassificationChip.tsx` | — | DS'te yok | Alan bileşeni (diff sınıflandırması) |
| `src/components/org-switcher.tsx` | `AccountSwitcher` (kök) | uyarlama gerekir | |
| `src/features/notification-center/NotificationBell.tsx`, `NotificationCenter.tsx` | `NotificationBell`, `NotificationCenterPanel` (kök) | uyarlama gerekir | |
| `src/features/diff-viewer/components/DiffModeToggle.tsx`, `AccessibleSlider.tsx` | `SegmentedControl` (kök), `CompareSlider` (kök) | uyarlama gerekir | CompareSlider 0.2'de klavye ve RTL düzeltmesi aldı |
| `src/features/diff-viewer/components/AiSummaryPanel.tsx` | `InsightCard` + `ConfidenceHint` + `AiBadge` (kök) | uyarlama gerekir | Faz 5c'de InspectRelease için eklendi |
| `src/features/diff-viewer/components/DrawRegionOverlay.tsx`, `IgnoreRegionEditOverlay.tsx`, `DiffRegionLayer.tsx`, `RegionNavigator.tsx` | `ImageAnnotator` (kök, composite; 0.4.0) | uyarlama gerekir | 0.4.0'da eklendi: dikdörtgen/elips/nokta/serbest çizim, 0–1 normalize koordinat, `label` + `tone`, `readOnly`, klavye ve erişilebilir liste. IR bölge modeli (`DiffRegion`) → `ImageAnnotation` eşlemesi gerekir. `RegionNavigator` → bileşenin listesi ya da `selectedId` ile dış gezinme |
| `src/features/builds/components/BuildListTable.tsx`, `features/billing/components/InvoiceHistoryTable.tsx` | `DataTable` (kök) | uyarlama gerekir | `@tanstack/react-virtual` kullanan listeler için `VirtualList` |
| `src/features/builds/components/BuildFilters.tsx` | `FilterToolbar` / `FacetedFilter` / `SavedFilterMenu` (kök) | uyarlama gerekir | nuqs URL durumu korunmalı |
| `src/features/builds/components/StatusBadges.tsx` | `StatusBadge` (kök) | uyarlama gerekir | Durum → ton eşlemesi (`badgeMaps.ts`) |
| `src/features/billing/components/PlanComparisonTable.tsx`, `CurrentPlanCard.tsx` | `PricingTable` (`/marketing`), `PlanCard` (kök) | uyarlama gerekir | Paddle akışı değişmez |
| `src/features/usage/*` | `Meter variant="card"` + `USAGE_THRESHOLDS`, `QuotaBadge` (kök) | uyarlama gerekir | |
| `src/features/marketing/components/*` (27) | `/marketing` alt girişi (SplitHero, FeatureCard, PricingTable, FooterColumns, LogoCloud …), `CodeBlock` (kök) | uyarlama gerekir | Pazarlama katmanı kendi `brand` diline sahip. Son dalgaya bırakılmalı |
| `sonner` `Toaster` (`src/components/providers.tsx`) | `Toaster` (kök, sonner 2) | uyarlama gerekir | Sonner `^1.5` → DS'in getirdiği `^2.0.7`. İki kopya olmaması için uygulamadaki sonner kaldırılır ya da yükseltilir |

- **Karar (2026-12-06, InspectRelease geri bildirimi → 0.4.2): yerel primitive'ler kalır.**
  - InspectRelease, görsel farkı olan yerlerde **yerel shadcn primitive'lerini korur** (`card`, `input`, `switch`, `tabs`, `table`, `button`, `badge`, `alert` …). DS'in görsel dili bu uygulama için değiştirilmez; alias da eklenmez.
  - DS'ten benimsenenler yalnızca **`Label`** ve IR'de karşılığı olmayan **yeni/alan bileşenleri**: `InsightCard` (+ `ConfidenceHint`, `AiBadge`), `ImageAnnotator`, grafikler (`./charts`), `Meter`/`QuotaBadge`, `CompareSlider`.
  - DS `Table`/`Card`/`Button` üzerine kurulu bileşir bileşenler (`DataTable`, `SkeletonCard`/`SkeletonChart`/`SkeletonDetail`, `StateView`) aynı görsel farkları taşıdığı için bu dalgada benimsenmez; tablodaki "uyarlama gerekir" satırları sonraki dalganın kapsamıdır.
  - **Overlay'ler** (`Dialog`, `Select`, `DropdownMenu`, `Tooltip`, gerekirse `Popover`/`Toaster`) daha sonra **tek grup halinde** taşınır: z-index ölçeği (`overlay 200 < modal 300 < popover 400 < toast 500 < tooltip 600`) IR'nin `z-50` varsayımıyla karışamaz.
  - Preset'e geçişte uygulamanın kendi `shadow-*` sınıfları da tema-tonlu yükselti ölçeğine döner; Tailwind gölgelerini korumak için `docs/kurulum.md` § 5a'daki `boxShadow` ezmesi kullanılır.

### 2.3 Tema

- En yakın DS teması **`deploylens`**. Light nötr değerleri shadcn neutral ile birebir aynı (`--background: 0 0% 100%`, `--foreground: 0 0% 3.9%` …).
- **Tema kimliği çatışması:**
  - InspectRelease'in `--primary`'si neredeyse siyah (`0 0% 9%`), marka moru ayrı bir `--brand` token'ında.
  - `deploylens` primary'si mavi (`#0B5CFF`). Doğrudan uygulanırsa paneldeki tüm `bg-primary` düğmeleri maviye döner.
- **Mevcut `:root` değişkenleriyle devam etmek yetmez.** 0.2 DS sınıfları, IR'nin tanımlamadığı değişkenlere bağlı:
  - `--primary-subtle`, `--*-subtle-foreground`, `--*-border`, `--border-strong`, `--surface1..3`
  - `--success`, `--warning`, `--info`, `--sidebar-*`, `--chart1..8`
  - `--duration-*`, `--ease-*`, `--z-*` (`styles.css` referansları tarandı)
- **Karar (2026-12-06, § 6.5 a): B — kendi tema.** DS'e 7. tema `inspectrelease` eklendi (0.4.0, `packages/tokens/src/themes/inspectrelease.ts`).
  Değerler bu uygulamanın `globals.css`'inden alındı: primary `#171717` / dark `#F7F7F8`, IBM Plex Sans + Archivo + IBM Plex Mono, radius 8px.
  Uygulama `<html class="theme-inspectrelease">` (ya da `DsThemeProvider defaultTheme="inspectrelease"`) kullanır; override seçicisine gerek kalmaz.
  Aşağıdaki seçenekler kayıt için korunuyor:
  - **A — `deploylens`'i benimse.** Mavi birincil; görsel değişikliği bilinçli kabul et.
  - **B — `deploylens` + `extended`/override.**
    - `themes.css` + `<html class="theme-deploylens">` yüklenir. Ardından daha özgül bir seçiciyle (`.theme-deploylens[data-app="ir"]`) `--primary`, `--ring` ve **türetilmiş** `--primary-subtle`, `--primary-border`, `--link`, `--focus-ring` değerleri ezilir.
    - Yalnızca `--primary` ezilirse türetilmiş tonlar mavi kalır.
    - Temiz yol: DS'e ayrı tema olarak `inspectrelease` eklemek. **Seçilen ve uygulanan yol budur** (7. tema, 0.4.0).
- IR'ye özgü token'lar (`--brand*`, `--signal-*`, `--risk-*`) DS'te yok ve kalır. Uygulama tailwind config'inde `extend` olarak durmaya devam eder.

### 2.4 Tailwind

- **v3 preset yolu:**
  ```ts
  presets: [dsUiPreset]
  content: ['./src/**/*.{ts,tsx}', dsUiContent]
  ```
  `styles.css` import **edilmez**. `globals.css` başına `@import "@wowsyler/ds-tokens/css/themes.css";` (+ isteğe bağlı `fonts.css`) eklenir.
- Çatışmalar:
  - **`darkMode`:** DS preset'i `["class"]`, IR `'media'`. Uygulama config'i preset'i ezer. `media` kalırsa DS'in `dark:` varyantları sistem şemasına bağlanır.
    Ama DS tema CSS'i karanlık değerleri `.dark` sınıfıyla verir. Bu yüzden `.dark` sınıfını `prefers-color-scheme`'e göre yazan küçük bir istemci betiği ya da `DsThemeProvider defaultMode="system"` gerekir.
    `[data-theme-scope]` kapsamlarındaki karanlık değerler DS değişkenleriyle birleştirilmeli.
  - **`colors.surface`:** DS preset'i `surface.1/2/3` → `--surface1..3`; IR `surface.1/2` → `--surface-1/-2`. `bg-surface-1` iki kaynaktan tanımlanır, uygulamanınki kazanır.
    IR değişkenleri `--surface1`'e taşınmalı ya da IR anahtarı yeniden adlandırılmalı.
  - **`borderRadius.xl`:** IR `var(--radius-xl)`. DS preset'inin radius ölçeğiyle karşılaştırılmalı.
  - **`:root` HSL değişkenleri:** `globals.css`'teki shadcn `:root` bloğu DS tema değişkenleriyle aynı adları taşıyor. Hangisinin kazanacağı seçici özgüllüğüne kalır.
    DS teması benimsendikten sonra bu blok silinmeli. Aksi halde tema geçişleri yarım kalır.
  - Fontlar: IR `next/font/local` (`--font-sans/display/mono`) kullanıyor. `deploylens` IBM Plex Sans + Sora. Değişkenler aynı adda; IR'nin font yüklemesi korunabilir.

### 2.5 Adımlar

| # | Adım | Efor | Risk |
|---|---|---|---|
| 1 | `.npmrc` + `NPM_TOKEN` (CI/Coolify). DS paketlerini kur. `optimizePackageImports: ["@wowsyler/ds-ui"]` | S | Düşük |
| 2 | Tema: `theme-inspectrelease` uygula (DS'te 0.4.0 ile hazır; karar B). `globals.css` `:root` shadcn bloğunu kaldır | S | Düşük |
| 3 | Tailwind preset + `dsUiContent` + `themes.css`. `darkMode` ve `surface` çatışmalarını çöz | M | Orta: karanlık mod kapsamları |
| 4 | `components/ui/*` 17 dosyayı DS'e yönlendir (önce yeniden ihraç sarmalayıcısı, sonra çağrı yerleri) | M | Düşük–orta |
| 5 | app-shell/states/empty-state → DS composite | M | Orta |
| 6 | Ürün özelinde: AI paneli, kullanım ölçerleri, build tablosu, filtreler | L | Orta |
| 7 | Pazarlama katmanı (`features/marketing`) | L | Yüksek: Lighthouse/SEO, marka dili |

Test:
- `pnpm typecheck && pnpm test`.
- `test:e2e`, `test:a11y` (axe).
- Lighthouse (`lighthouserc.json`).
- Önce/sonra ekran görüntüsü karşılaştırması: IR kendi görsel regresyon ürünüyle kendini test edebilir (plan Faz 6 notu).

---

## 3. Dolap (`myDolapApp`): web + mobil

### 3.1 Mevcut durum

| Alan | Web (`web/`) | Mobil (`mobile/`) |
|---|---|---|
| Sürümler | Next `^15.5.29`, React `^19`, **Tailwind `3.4.14`**, Radix (checkbox, dialog, dropdown, label, slot), `next-themes`, react-hook-form + zod 4, lucide-react | **Expo `~54`**, RN `0.81.5`, React `19.1.0`, expo-router 6, **NativeWind `^4.2.1`** + Tailwind 3.4.14, Reanimated `~4.1`, react-native-svg, lucide-react-native, `@gluestack-ui/overlay` + `@gluestack-ui/toast` |
| Stil | shadcn deseni. `tailwind.config.ts` → `presets: [dolapPreset]` (`@dolap/ui-tokens`) | Yalnızca NativeWind `className` (596 kullanım, **0** `StyleSheet.create`). `tailwind.config.js` → `nativewind/preset` + `dolapPreset`. Tema değişkenleri `vars()` ile (gluestack v2 deseni) |
| Token kaynağı | `packages/ui-tokens` (`COLOR_TOKENS` HSL üçlüleri, `RADIUS = '0.5rem'`). `web/src/app/globals.css` aynı değerleri `:root`'ta tekrar ediyor (drift testi var) | Aynı paket: `src/theme/tokens.ts` (`themeVars`), `src/theme/colors.ts` (`tokenColor` → `hsl()` dizesi) |
| Yerel bileşenler | `components/ui/` 13. Kullanım sayıları: `button` 87, `alert` 71, `input` 31, `card` 28, `dialog` 24, `select` 19, `mutation-error` 14, `checkbox` 11, `label` 11, `badge` 10, `form` 7, `dropdown-menu` 5, `avatar` 2. `components/` toplam 14 klasörde 59, `features/` 19 klasörde yaklaşık 160 `.tsx` | `src/components/ui/` 13. Kullanım sayıları: `button` 52, `keyboard-aware-screen` 17, `chip` 16, `stack-header` 16, `screen-state` 15, `inline-error` 4, `date-time-field` 4, `avatar` 3, `sync-badge` 3, `error-notice` 2, `offline-banner` 1. Toplam 87 bileşen `.tsx` (`wardrobe` 28) |
| DS | Kullanmıyor. `.npmrc`'de registry yok (`engine-strict`, `auto-install-peers` var) | Kullanmıyor |

### 3.2 Eşleme: web

| Yerel dosya | DS bileşeni (giriş) | Güven | Not |
|---|---|---|---|
| `web/src/components/ui/{button,card,input,label,checkbox,dialog,dropdown-menu,select,avatar,badge}.tsx` | aynı adlı DS primitive'leri (kök) | doğrudan | shadcn kökenli. `size="default"` kullanımı varsa `md` |
| `web/src/components/ui/alert.tsx` (71) | `Alert` (kök) | uyarlama gerekir | `variant` → `tone` |
| `web/src/components/ui/form.tsx` (7) | `@wowsyler/ds-ui/form` | doğrudan | react-hook-form/zod/resolvers zaten kurulu (zod 4 peer aralığında) |
| `web/src/components/ui/mutation-error.tsx` | `Alert appearance="callout" tone="destructive"` | uyarlama gerekir | |
| `web/src/features/wardrobe/components/bulk-action-bar.tsx` | `BulkActionBar` (kök) | uyarlama gerekir | |
| `web/src/features/wardrobe/components/tag-input.tsx` | `TagInput` (kök) | uyarlama gerekir | |
| `web/src/features/wardrobe/components/favorite-toggle.tsx` | `FavoriteButton` (`/commerce`) | uyarlama gerekir | |
| `web/src/features/wardrobe/components/photo-uploader.tsx`, `photo-manager.tsx`, `photo-gallery.tsx` | `FileDropzone`, `ImageGrid`, `LightboxViewer`, `CropRotateEditor`, `PhotoStrip` (kök) | uyarlama gerekir | |
| `web/src/features/wardrobe/components/color-multi-select.tsx`, `enum-multi-select.tsx`, `material-multi-select.tsx` | `MultiSelect` (kök) | uyarlama gerekir | |
| `web/src/features/wardrobe/components/status-badge.tsx`, `family/components/role-badge.tsx` | `StatusBadge`, `Badge` (kök) | doğrudan | |
| `web/src/features/wardrobe/components/wardrobe-toolbar.tsx` | `FilterToolbar` + `SavedFilterMenu` (kök) | uyarlama gerekir | |
| `web/src/features/dashboard/components/stat-card.tsx` | `Stat` (kök) | doğrudan | |
| `web/src/features/dashboard/components/distribution-chart.tsx` | `DonutChart`/`BarChart` (`/charts`) | uyarlama gerekir | |
| `web/src/features/dashboard/components/locked-insights-overlay.tsx` | `LockedOverlay` (kök) | doğrudan | |
| `web/src/features/family/components/family-context-switcher.tsx`, `active-family-context-switcher.tsx` | `AccountSwitcher` (kök) | uyarlama gerekir | |
| `web/src/features/family/components/confirm-dialog.tsx`, `delete-*-dialog.tsx` | `AlertDialog` (kök) | doğrudan | |
| `web/src/features/family/components/copy-button.tsx`, `qr-code.tsx` | `CopyButton`, `QrCode` (kök) | doğrudan | |
| `web/src/features/family/components/activity-feed.tsx` | `ActivityFeed` (kök) | uyarlama gerekir | |
| `web/src/features/family/components/seat-usage.tsx`, `stylist/components/quota-indicator.tsx` | `Meter variant="card"` + `USAGE_THRESHOLDS`, `QuotaBadge` (kök) | uyarlama gerekir | |
| `web/src/features/stylist/components/upsell-card.tsx`, `family/components/family-upsell.tsx` | `Paywall` / `PlanCard` / `TrialBanner` (kök) | uyarlama gerekir | |
| `web/src/features/stylist/components/chat-message-bubble.tsx`, `refine-chat.tsx` | `ChatBubble`, `MessageComposer` (kök) | uyarlama gerekir | |
| `web/src/features/stylist/components/outfit-result-card.tsx`, `ai-error-alert.tsx` | `InsightCard` + `AiBadge` (kök), `Alert` | uyarlama gerekir | |
| `web/src/features/planner/components/planner-screen.tsx` | `WeekCalendar` / `MonthCalendar` (kök) | uyarlama gerekir | Kombin planı |
| `web/src/components/pricing/PricingTable.tsx`, `BillingToggle.tsx` | `PricingTable` (`/marketing`), `SegmentedControl` (kök) | uyarlama gerekir | |
| `web/src/components/faq/FaqAccordion.tsx` | `Accordion` (kök) | doğrudan | |
| `web/src/components/landing/*` (12) | `/marketing` + `/iconic` | uyarlama gerekir | Marka sahneleri (FamilyScene, StylistScene, HangTag) yerel kalır |

### 3.3 Eşleme: mobil

Paradigma notu: DS native `StyleSheet` + `useNativeTheme()` ile çalışıyor; Dolap mobil yalnızca NativeWind kullanıyor.
İkisi aynı ağaçta sorunsuz yaşar (DS bileşenleri `className` almaz, `style` alır).
Öneri: ekran düzeni NativeWind'de kalsın. Karmaşık davranışlı bileşenler DS'ten alınsın.

| Yerel dosya | DS bileşeni (`@wowsyler/ds-ui-native`) | Güven | Not |
|---|---|---|---|
| `mobile/src/components/ui/button.tsx` (52) | `Button` / `IconButton` / `TextButton` | uyarlama gerekir | `className` → prop'lar. Basma ölçeği Reanimated yerine `Animated` |
| `mobile/src/components/ui/chip.tsx` (16) | `Chip` / `Tag` | doğrudan | |
| `mobile/src/components/ui/keyboard-aware-screen.tsx` (17) | `KeyboardAwareScreen` | doğrudan | |
| `mobile/src/components/ui/stack-header.tsx` (16) | `Header` | uyarlama gerekir | expo-router `Stack` başlıklarıyla birlikte |
| `mobile/src/components/ui/screen-state.tsx` (15) | `EmptyState` / `LoadingState` / `ErrorState` | uyarlama gerekir | |
| `mobile/src/components/ui/inline-error.tsx`, `error-notice.tsx` | `Banner tone="destructive"`, `FormField` hata metni | uyarlama gerekir | |
| `mobile/src/components/ui/offline-banner.tsx`, `sync-badge.tsx` | `OfflineBanner`, `SyncBadge`, `QueueStatus` | doğrudan | Faz 5c'de Dolap/Fisly için eklendi |
| `mobile/src/components/ui/avatar.tsx` | `Avatar` | doğrudan | |
| `mobile/src/components/ui/date-time-field.tsx` | `DatePicker` | uyarlama gerekir | `DatePicker` hâlâ `onChange` |
| `@gluestack-ui/toast` | `ToastProvider` + `useToast()` | uyarlama gerekir | Gluestack overlay/toast bağımlılıkları kalkabilir |
| `mobile/src/planner` ekranları | `WeekCalendar` (hafta şeridi), `Calendar mode="range"` | uyarlama gerekir | |
| `mobile/src/scan`, `wardrobe` fotoğraf akışları | `CaptureFrame variant="product"`, `PhotoStrip`, `ImageViewer`, `CropRotateEditor` | uyarlama gerekir | |
| `mobile/src/family` bağlam seçimi | `ContextSwitcher` | uyarlama gerekir | |
| `mobile/src/subscription` | `Paywall`, `PlanOptionGroup`, `TrialBanner`, `QuotaBadge`, `LockedOverlay` | uyarlama gerekir | |
| `mobile/src/stylist` | `InsightCard`, `AiBadge`, `ConfidenceHint` | uyarlama gerekir | |
| `mobile/src/stats` | `@wowsyler/ds-ui-native/charts` (`DonutChart`, `BarChart`) | uyarlama gerekir | react-native-svg kurulu |
| Toplu seçim çubuğu / FAB | `BulkActionBar`, `Fab` (native; 0.4.0) | uyarlama gerekir | 0.4.0'da native çalışma kolunda eklendi (§ 6.5 e) |

### 3.4 Tema

- DS **`dolap`** teması aynı mor primary'ye sahip: DS `#7C3AED`, Dolap `262.1 83.3% 57.8%` ≈ `#7C3AED`.
- **Kimlik çatışması:**
  - Radius: DS `dolap` `radius.base = 14`, Dolap `0.5rem` (8px).
  - Font: DS Manrope gövde + Fraunces başlık, Dolap sistem fontu.
  - Dark kart: DS'te ayrıştırılmış yüzeyler, Dolap'ta `card == background`.
- **Karar (2026-12-06, § 6.5 b):** entegrasyon sırasında uygulamanın mevcut görünümü (8px radius, sistem fontu)
  tema override'larıyla korunur, yani seçenek (B). DS `dolap` teması **değişmez**. `@dolap/ui-tokens` geçiş bitince emekliye ayrılır, yani tek kaynak seçeneği (a).
- Seçenekler:
  - (A) DS teması benimsenir.
  - (B) Web'de `--radius: 0.5rem` ve font değişkenleri `.theme-dolap` altında ezilir.
  - Mobilde: `NativeThemeProvider theme="dolap"` + `overrides={{ radiusBase: 8 }}`, `fonts` verilmez (sistem fontu).
- **Tek kaynak sorunu:** `@dolap/ui-tokens` bugün web + mobil için tek kaynak (drift testleri var).
  DS'e geçince iki seçenek var:
  - (a) `@dolap/ui-tokens` emekliye ayrılır, yerine `@wowsyler/ds-tokens` (`dsPreset` + `css/dolap.css`) gelir.
  - (b) Geçiş süresince `dolapPreset` DS preset'inden türetilir.
  - (a) önerilir; drift testleri ds-tokens'a karşı yeniden yazılır.
- **Mobil köprü taslağı.** Gerekli yalnızca (B) seçilirse ya da geçiş sırasında Dolap değerleri korunacaksa.
  `createThemeBridge` **yalnızca `#rrggbb` hex** kabul eder: `color.ts` `hexToRgb` hex dışı değerde hata fırlatır.
  `hsl()` dizesi verilirse tema çözümü çöker. Dolap HSL üçlüleri önce hex'e çevrilmeli.
  0.4.0'dan itibaren `hslToHex` ds-tokens'tan export ediliyor. `s` ve `l` 0–1 kesirdir:
  `"262.1 83.3% 57.8%"` → `hslToHex(262.1, 0.833, 0.578)`. Üçlüyü ayrıştıran tek satırlık yardımcı uygulamada kalır.

  ```ts
  import { COLOR_TOKENS } from '@dolap/ui-tokens';
  import { createThemeBridge, type NativeThemeOverrides } from '@wowsyler/ds-ui-native';
  import { hslToHex } from '@wowsyler/ds-tokens';

  // "262.1 83.3% 57.8%" → "#7C3AED" (s ve l yüzde değil kesir)
  const hslTripletToHex = (triplet: string) => {
    const [h, s, l] = triplet.replace(/%/g, '').split(/\s+/).map(Number);
    return hslToHex(h, s / 100, l / 100);
  };

  const pick = (mode: 'light' | 'dark') => (key: keyof typeof COLOR_TOKENS) => () =>
    hslTripletToHex(COLOR_TOKENS[key][mode]);

  const layer = (mode: 'light' | 'dark') => {
    const c = pick(mode);
    return createThemeBridge(null, {
      colors: {
        background: c('background'), foreground: c('foreground'),
        card: c('card'), cardForeground: c('card-foreground'),
        primary: c('primary'), primaryForeground: c('primary-foreground'),
        secondary: c('secondary'), secondaryForeground: c('secondary-foreground'),
        muted: c('muted'), mutedForeground: c('muted-foreground'),
        accent: c('accent'), accentForeground: c('accent-foreground'),
        destructive: c('destructive'), destructiveForeground: c('destructive-foreground'),
        border: c('border'), input: c('input'), ring: c('ring'),
      },
    });
  };

  export const dolapOverrides: NativeThemeOverrides = { radiusBase: 8, light: layer('light'), dark: layer('dark') };
  ```
- Mod: mobil `useColorScheme()` + gluestack `mode="system"`. DS `NativeThemeProvider mode="system"` ile aynı davranır.

### 3.5 Tailwind

- **Web (v3):**
  ```ts
  presets: [dsUiPreset]  // dolapPreset kalkar ya da önüne alınır
  content: ['./src/**/*.{ts,tsx}', dsUiContent]
  ```
  `globals.css`: `@import "@wowsyler/ds-tokens/css/themes.css";`. Elle yazılmış `:root` bloğu kaldırılır.
  - `next-themes` (`attribute="class"`) DS `Toaster`'ının `<html class="dark">` izlemesiyle uyumlu.
  - DS preset'i `darkMode: ["class"]`; Dolap'ın mevcut ayarı preset'ten geliyor, kontrol edilmeli.
- **Mobil (NativeWind):** `tailwind.config.js` içinde `presets: [require('nativewind/preset'), dsPreset]`
  (`@wowsyler/ds-tokens/tailwind-preset`, kurulum.md §7 notu).
  - DS preset'i `hsl(var(--x))` kullanır. NativeWind `vars()` köprüsü (`src/theme/tokens.ts`) DS değişken adlarıyla beslenmeli.
  - DS preset'indeki `calc()` tabanlı radius'lar NativeWind'de çözülmez. Mevcut config'teki literal radius ezmesi korunur.
  - Metro: `metro.config.js` pnpm `watchFolders`/`nodeModulesPaths` ayarlı. Expo 54'te package exports varsayılan açık.

### 3.6 Adımlar

| # | Adım | Efor | Risk |
|---|---|---|---|
| 1 | Kök `.npmrc`'ye registry satırları + `NPM_TOKEN` (CI, Docker `Dockerfile.next`, EAS) | S | Düşük |
| 2 | Tema kararı (radius/font) ve `@dolap/ui-tokens` kaderi | S | Yüksek: tek kaynak + drift testleri |
| 3 | Web: preset + `themes.css` + `components/ui/*` DS'e | M | Orta |
| 4 | Web: alan bileşenleri (wardrobe/family/stylist/dashboard) | L | Orta |
| 5 | Mobil: `NativeThemeProvider` + köprü + `ToastProvider` (gluestack toast kalkar) | M | Orta: NativeWind ve DS stilinin bir arada tutarlılığı |
| 6 | Mobil: ekran bileşenleri (button/chip/header/screen-state …) | L | Orta |
| 7 | Mobil: planner/scan/subscription/stats | L | Orta |

Test:
- `pnpm typecheck && pnpm test` (web vitest, mobil jest).
- Mobil jest: `transformIgnorePatterns` listesine `@wowsyler` eklenmeli (`mobile/jest.config.js:20`; pnpm lookahead deseni).
  DS ui-native `react-native` koşuluyla ham TS (`src/`) yayımlıyor.
- `qa/` paketindeki uçtan uca testler.
- iOS/Android'de karanlık mod ve RTL kontrolü.

---

## 4. NovaDermIQ (`face-analizy-app`)

### 4.1 Mevcut durum

| Alan | Değer |
|---|---|
| Sürümler | **Expo `~57.0.34`**, RN `0.86.3`, React `19.2.3`, React Navigation 7 (native-stack, bottom-tabs), react-native-svg 15.15, expo-camera, expo-font, `@expo/vector-icons`, zustand. **Reanimated ve gesture-handler yok** (DS'in gerektirmediği durum) |
| Paket yöneticisi | npm (`package-lock.json`). `.npmrc` yok |
| Tema | `src/theme/` (RFC-0005): `colors.ts` (light/dark hex), `scales.ts` (`radius {sm 6, md 12, lg 16, pill 999}`, `spacing {xs 4 … xxl 32}`, `fontFamily`, `typography`), `ThemeProvider.tsx` (iki bağlam: `useTheme()` ve `useThemePreference()`; tercih kalıcı, 89 dosya `useTheme` kullanıyor), `contrast.ts` (AA testleri) |
| Fontlar | `App.tsx` `useFonts`: Playfair Display SemiBold (başlık), Inter 400/500/600 (gövde). DS `glowscan` teması Cormorant + Playfair varsayıyor |
| Yerel bileşenler | `src/components/` 26 `.tsx`. Kullanım sayıları: `Button` 38, `Card` 33, `navigation/icons` 27, `feedback/ErrorState` 23, `feedback/LoadingState` 20, `form/FormField` 13, `feedback/EmptyState` 11, `ScoreBadge` 8, `navigation/AppHeader` 8, `form/KeyboardAwareScreen` 8, `HeroBackground` 7, `BrandBadge` 7, `sheet/BottomSheet` 6, `StatusChip` 5, `PlanBadge` 5, `PriorityLabel` 4, `MetricBar` 3, `GlassCard` 3, `FeatureCta` 3, `sheet/ConsentSheet` 2. `features/` 16 klasör (`settings` 15, `progress` 10, `analysis` 10) |

### 4.2 Eşleme tablosu

| Yerel dosya | DS bileşeni (`@wowsyler/ds-ui-native`) | Güven | Not |
|---|---|---|---|
| `src/components/Button.tsx` (38) | `Button` | uyarlama gerekir | Şeftali `cta` varyantı DS'te yok. `accent` tonuna köprülenir ya da `style` verilir |
| `src/components/Card.tsx` (33) | `Card` | doğrudan | |
| `src/components/feedback/EmptyState.tsx`, `ErrorState.tsx`, `LoadingState.tsx` | `EmptyState`, `ErrorState`, `LoadingState` | doğrudan | Metinler i18next'ten prop olarak verilir |
| `src/components/form/FormField.tsx`, `KeyboardAwareScreen.tsx` | `FormField`, `KeyboardAwareScreen` | doğrudan | |
| `src/components/ScoreBadge.tsx` | `ScoreBadge` | doğrudan | |
| `src/components/StatusChip.tsx` | `StatusChip` | doğrudan | |
| `src/components/MetricBar.tsx` | `MetricBar` | doğrudan | |
| `src/components/PriorityLabel.tsx`, `PlanBadge.tsx`, `BrandBadge.tsx` | `Badge` (`tone`) | uyarlama gerekir | `priority.*` renk çiftleri `*Subtle`/`*SubtleForeground` türetilmiş token'larına eşlenebilir |
| `src/components/sheet/BottomSheet.tsx` (6), `ConsentSheet.tsx` | `Sheet` (`snapPoints`), `ConfirmSheet` | uyarlama gerekir | Reanimated/RNGH olmadan `Animated` + `PanResponder` |
| `src/components/navigation/AppHeader.tsx` | `Header` | uyarlama gerekir | React Navigation başlıklarıyla |
| `src/components/navigation/icons.tsx` (27) | `IconProvider render={…}` + `Icon` | uyarlama gerekir | `@expo/vector-icons` render fonksiyonunda bağlanır |
| `src/components/GlassCard.tsx`, `HeroBackground.tsx`, `FeatureCta.tsx`, `BrandLogo.tsx` | — | DS'te yok | Marka yüzeyleri. Web'de `GlassCard`/`FeatureCta` var, native'de yok. Yerel kalır |
| `src/features/analysis/screens/CameraCaptureScreen.tsx`, `components/ScanBeam.tsx` | `CaptureFrame variant="face"` (tarama ışını dahil) | uyarlama gerekir | expo-camera önizlemesinin üstüne katman |
| `src/features/analysis/components/AnalysisProgressSteps.tsx` | `Steps` | doğrudan | |
| `src/features/analysis/components/UpgradeCallout.tsx`, `progress/components/UpgradeGate.tsx` | `LockedOverlay`, `TrialBanner` | uyarlama gerekir | |
| `src/features/analysis/screens/AnalysisResultScreen.tsx` | `SkinMetricCard`, `InsightCard`, `ConfidenceHint`, `AiBadge` | uyarlama gerekir | |
| `src/features/progress/components/ScoreTrendChart.tsx` | `LineChart` (`/charts`) | uyarlama gerekir | Dokunmatik tooltip dahil |
| `src/features/progress/components/SessionHistoryList.tsx` | `ListRow` + `FlatList` | doğrudan | |
| `src/features/progress/components/ComparisonView.tsx` | `CompareSlider` (native; 0.4.0) | uyarlama gerekir | 0.4.0'da native çalışma kolunda eklendi (§ 6.5 e) |
| `src/features/packages/components/PlanCard.tsx`, `CurrentPlanCard.tsx` | `Paywall` + `PlanOptionGroup` | uyarlama gerekir | IAP akışı (`useIap`) değişmez |
| `src/features/*/ClientPicker.tsx` | `Select` / `SearchBar` + `ListRow` | uyarlama gerekir | |

### 4.3 Tema köprüsü (`createThemeBridge`)

DS teması: **`glowscan`**. Bu tema NovaDermIQ'dan türetildi; dark değerleri birebir aynı (`#120506` zemin, `#E89DC0` primary).
Light'ta DS primary `#B34F82` (kontrast için koyulaştırılmış). Uygulama prototip paritesi nedeniyle `#C66897` kullanıyordu (beyaz metinle 3.6:1).
**Karar (2026-12-06, § 6.5 c):** NovaDermIQ, AA uyumlu DS primary'sini (`#B34F82`) benimser: erişilebilirlik prototip renginden önce gelir.
Uygulamanın light `colors.primary` (ve `ring`) değeri `#B34F82`'ye güncellenir. Ya da köprüde `primary`/`ring` eşlenmez, DS `glowscan` değeri kalır.
Köprü diğer değerlerde uygulamanın değerlerini korur.

```ts
// src/theme/dsBridge.ts
import { createThemeBridge, type NativeThemeOverrides, type ThemeBridgeMapping } from '@wowsyler/ds-ui-native';
import { lightTheme, darkTheme, type Theme } from '@/theme';

const mapping: ThemeBridgeMapping<Theme> = {
  colors: {
    background: 'colors.background',
    foreground: 'colors.foreground',
    card: 'colors.card',
    cardForeground: 'colors.cardForeground',
    popover: 'colors.popover',
    popoverForeground: 'colors.popoverForeground',
    primary: 'colors.primary',
    primaryForeground: 'colors.primaryForeground',
    secondary: 'colors.secondary',
    secondaryForeground: 'colors.secondaryForeground',
    muted: 'colors.muted',
    mutedForeground: 'colors.mutedForeground',
    accent: 'colors.accent',
    accentForeground: 'colors.accentForeground',
    destructive: 'colors.destructive',
    border: 'colors.border',
    input: 'colors.input',
    ring: 'colors.ring',
    chart1: 'colors.chart1', chart2: 'colors.chart2', chart3: 'colors.chart3',
    chart4: 'colors.chart4', chart5: 'colors.chart5',
    gradientFrom: 'colors.gradientStart',
    gradientTo: 'colors.gradientEnd',
    // Durum çiftleri → türetilmiş "subtle" token'ları (doğrudan kullanılır)
    successSubtle: 'colors.status.success.bg', successSubtleForeground: 'colors.status.success.fg',
    warningSubtle: 'colors.status.warning.bg', warningSubtleForeground: 'colors.status.warning.fg',
    infoSubtle: 'colors.status.info.bg', infoSubtleForeground: 'colors.status.info.fg',
    destructiveSubtle: 'colors.priority.high.bg', destructiveSubtleForeground: 'colors.priority.high.fg',
    // overlayScrim ('rgba(...)') EŞLENMEZ: çekirdek anahtarlar #rrggbb olmalı (hexToRgb hata fırlatır);
    // türetilmiş `scrim`e yazılabilir ama DS native bileşenleri saydamlığı withAlpha(hex) ile üretir → rgba güvenli değil.
  },
  space: { xs: 'spacing.xs', sm: 'spacing.sm', md: 'spacing.md', lg: 'spacing.lg', xl: 'spacing.xl', xxl: 'spacing.xxl' }, // değerler aynı; eşleme isteğe bağlı
  radius: { sm: 'radius.sm', md: 'radius.md', lg: 'radius.lg', pill: 'radius.pill' },
};

export const novaOverrides: NativeThemeOverrides = {
  light: createThemeBridge(lightTheme, mapping),
  dark: createThemeBridge(darkTheme, mapping),
};
```

```tsx
// App.tsx — mevcut ThemeProvider'ın İÇİNDE (tercih bağlamı okunabilsin)
const { resolvedMode } = useThemePreference();
<NativeThemeProvider
  theme="glowscan"
  mode={resolvedMode}            // kullanıcı tercihi; aksi halde DS sistem şemasını izler, uygulama tercihi izler
  overrides={novaOverrides}
  fonts={{ body: { regular: 'Inter', medium: 'Inter-Medium', semibold: 'Inter-SemiBold' }, heading: 'PlayfairDisplay-SemiBold' }}
>
```

Notlar:
- `destructiveForeground` uygulama renklerinde yok. Çekirdek bir `ColorTokens` anahtarı olduğu için eşlenmezse DS `glowscan` değeri kalır.
- `primaryForeground` light `#FFFFFF`. Kontrast denetimi uygulamanın sorumluluğunda (`contrast.ts` testleri genişletilir).
- `cta`, `hero`, `glass`, `skinType` DS'te karşılığı olmayan alan token'larıdır. Uygulamanın `useTheme()`'inde kalır.
- `useTheme()` imzası değişmez: 89 dosya etkilenmez. DS bileşenleri `useNativeTheme()` kullanır, iki sağlayıcı yan yana yaşar.
- `fonts` biçimi DS `NativeFonts` tipiyle uyumlu (`body`/`heading`/`mono`; ağırlık haritası `regular`/`medium`/`semibold`/`bold`).
- Alternatif: NovaDermIQ değerleri doğrudan DS `glowscan` temasına yazılabilir. Ama DS light primary'sini 3.6:1'e indirmek DS kontrast testlerini kırar; önerilmez.

### 4.4 Tailwind

Yok (StyleSheet). Uygulanmaz.

### 4.5 Adımlar

| # | Adım | Efor | Risk |
|---|---|---|---|
| 1 | `.npmrc` (registry + `NPM_TOKEN`), EAS secret. Kur: `@wowsyler/ds-ui-native @wowsyler/ds-tokens` | S | Orta: ui-native `publishConfig` (§0) |
| 2 | `dsBridge.ts` + `NativeThemeProvider` (mode senkronu) + `IconProvider` (vector-icons) + `DsLocaleProvider` (i18next dili) | S | Düşük |
| 3 | jest: `transformIgnorePatterns`'e `@wowsyler` ekle (`jest.config.js`'de bugün özel desen yok; jest-expo varsayılanı genişletilir) | S | Düşük |
| 4 | feedback/form/Card/ScoreBadge/StatusChip/MetricBar → DS | M | Düşük |
| 5 | Button (şeftali CTA kararı), BottomSheet → `Sheet` | M | Orta: CTA görseli |
| 6 | Analiz akışı: `CaptureFrame`, `Steps`, sonuç kartları, `LineChart` | M | Orta: kamera katmanı |

Test:
- `npm test` (jest-expo).
- `contrast.ts` testleri.
- `e2e` (`jest.e2e.config.js`).
- iOS/Android'de light/dark/system tercihi + yeniden açılışta kalıcılık.
- Büyük yazı tipi (`maxFontSizeMultiplier`).
- Kamera ekranında katman hizası.

---

## 5. Fisly (`gider-gelir-takibi-app/mobile`)

### 5.1 Mevcut durum

| Alan | Değer |
|---|---|
| Sürümler | **Expo `~57.0.27`**, RN `0.86.3`, React `19.2.3`, **expo-router `~57`**, Reanimated `4.5.1`, react-native-svg 15.15, expo-camera, `@expo/vector-icons`, zustand 5 |
| Paket yöneticisi | npm. `mobile/.npmrc` yalnızca `allow-scripts=@sentry/cli,fsevents` içeriyor. Registry satırları **eklenecek**, mevcut satır korunacak |
| i18n | 10 dil + **Arapça RTL** (`src/i18n/rtl.ts`, `src/hooks/useLocale.ts`) |
| Tema | `src/lib/theme/tokens.ts` (ham `palette`, `categoricalPalette`, `spacing` (DS ile aynı değerler), `radius {sm 6, md 10, lg 16, pill 999}`, `typography`, `typeScale`, `motion`, `elevation`). `src/lib/theme/theme.tsx` (semantik `ThemeColors`: `bg, surface, textPrimary, textMuted, primary, primaryText, primarySurface, danger, dangerText, warning, warningSurface, border, overlay`; `useTheme()` 111 dosyada). `src/store/themeStore.ts` (zustand, `light|dark|system`, SecureStore'da kalıcı) |
| Yerel bileşenler | `src/components/` 9. Kullanım sayıları: `Button` 45, `Screen` 31, `Card` 21, `Input` 16, `Sheet` 13, `EmptyState` 5, `Splash` 4, `FadeIn` 1, `Providers` 1. `features/` 17 klasörde yaklaşık 100 `.tsx` (`receipts` 24, `ledgers` 14, `expenses` 13, `summary` 12). `app/` 52 rota |

### 5.2 Eşleme tablosu

| Yerel dosya | DS bileşeni (`@wowsyler/ds-ui-native`) | Güven | Not |
|---|---|---|---|
| `src/components/Button.tsx` (45) | `Button` | uyarlama gerekir | `motion.pressScale` 0.97 karşılaştırılmalı |
| `src/components/Screen.tsx` (31) | `Screen` | uyarlama gerekir | Yerel RTL mantığı içeriyor. DS `Screen` `I18nManager.isRTL`'i otomatik okur |
| `src/components/Card.tsx` (21), `Input.tsx` (16), `EmptyState.tsx` (5) | `Card`, `Input`, `EmptyState` | doğrudan | |
| `src/components/Sheet.tsx` (13) | `Sheet` (`snapPoints`) | uyarlama gerekir | Scrim teması (`overlay`) DS `scrim`'ine bırakılır |
| `src/components/FadeIn.tsx`, `Splash.tsx`, `Providers.tsx` | — | DS'te yok | Uygulama altyapısı |
| `src/features/summary/components/PeriodSwitcher.tsx` | `PeriodSwitcher` | doğrudan | RTL ok yönleri DS'te ele alındı |
| `src/features/summary/components/CategoryBreakdownChart.tsx` | `DonutChart` (`/charts`) | uyarlama gerekir | `categoricalPalette` tema-değişmez kalmalı. DS chart paleti yerine `colors` prop'u verilir |
| `src/features/summary/components/SummaryTotalsCard.tsx`, `GrandTotalCard.tsx` | `StatCard` + `Money` | uyarlama gerekir | |
| `src/features/summary/components/MemberFilterChip.tsx`, `EstimatedBadge.tsx` | `Chip`, `Badge` | doğrudan | |
| `src/features/summary/components/QuarterlyPaywallGate.tsx` | `LockedOverlay` | uyarlama gerekir | |
| `src/features/expenses/components/ReceiptListItem.tsx` | `TransactionRow` | uyarlama gerekir | RTL tutar hizası |
| `src/features/expenses/components/ReceiptListSkeleton.tsx` | `SkeletonTransactionList` | doğrudan | |
| `src/features/expenses/components/CategoryPicker.tsx`, `CategoryChip.tsx` | `CategoryPicker` (FlatList), `Chip`/`Tag` | uyarlama gerekir | |
| `src/features/expenses/components/FilterSheet.tsx` | `FilterSheet` | uyarlama gerekir | |
| `src/features/expenses/components/StatusBadge.tsx` | `StatusChip` | doğrudan | |
| `src/features/expenses/components/DuplicateNotice.tsx` | `Banner tone="warning"` | doğrudan | |
| `src/features/expenses/components/ReceiptImageViewer.tsx` | `ImageViewer` | uyarlama gerekir | |
| `src/features/expenses/components/BulkActionBar.tsx` | `BulkActionBar` (native; 0.4.0) | uyarlama gerekir | 0.4.0'da native çalışma kolunda eklendi (§ 6.5 e) |
| `src/features/receipts/capture/components/ReceiptFrameOverlay.tsx` | `CaptureFrame variant="document"` (fiş oranı) | uyarlama gerekir | |
| `src/features/receipts/capture/components/CropRotateEditor.tsx` | `CropRotateEditor` | uyarlama gerekir | DS sürümü Reanimated olmadan çalışıyor. Davranış eşliği test edilmeli |
| `src/features/receipts/capture/components/AddActionSheet.tsx` | `ActionSheet` | doğrudan | |
| `src/features/receipts/capture/components/SyncStatusBadge.tsx` | `SyncBadge` / `QueueStatus` | doğrudan | |
| `src/features/receipts/capture/components/VerifyEmailBanner.tsx`, `review/ClarifyBanner.tsx` | `Banner` | doğrudan | |
| `src/features/receipts/capture/components/ScanFab.tsx` | `Fab` (native; 0.4.0) | uyarlama gerekir | 0.4.0'da native çalışma kolunda eklendi (§ 6.5 e) |
| `src/features/receipts/review/ConfidenceHint.tsx` | `ConfidenceHint` | doğrudan | Faz 5c'de Fisly için eklendi |
| `src/features/receipts/review/ProcessingView.tsx`, `FailedView.tsx` | `LoadingState`, `ErrorState` | uyarlama gerekir | |
| `src/features/subscription/PaywallSheet.tsx` | `Paywall` + `PlanOptionGroup` | uyarlama gerekir | `PaywallLegalLinks` testleri korunmalı |
| `src/features/subscription/QuotaBadge.tsx`, `TrialStatusBanner.tsx` | `QuotaBadge`, `TrialBanner` | doğrudan | |
| `src/features/budgets/BudgetProgress.tsx` | `BudgetBar` | doğrudan | |
| `src/features/ledgers/components/LedgerSwitcher.tsx`, `LedgerTargetPicker.tsx` | `ContextSwitcher` | uyarlama gerekir | |
| `src/features/ledgers/components/LedgerSheet.tsx`, `RoleSheet.tsx`, `InviteSheet.tsx` | `Sheet` / `ActionSheet` | uyarlama gerekir | |
| `src/features/ledgers/components/RoleBadge.tsx`, `LedgerBanner.tsx` | `Badge`, `Banner` | doğrudan | |
| Para giriş ekranları | `NumericKeypad`, `Money` | uyarlama gerekir | Para birimi biçimlendirmesi `formatMoney` ile aynı mı kontrol edilmeli |

### 5.3 Tema köprüsü (`createThemeBridge`)

DS teması: **`fisly`**. Primary aynı: light `#047857` (= `brand700`), dark `#10B981` (= `brand500`).
Fisly'nin semantik anahtarları DS adlarıyla örtüşmüyor; eşleme şöyle:

```ts
// src/lib/theme/dsBridge.ts
import { createThemeBridge, type NativeThemeOverrides, type ThemeBridgeMapping } from '@wowsyler/ds-ui-native';
import { lightTheme, darkTheme, type Theme } from './theme';

const mapping: ThemeBridgeMapping<Theme> = {
  colors: {
    background: 'colors.bg',
    foreground: 'colors.textPrimary',
    card: 'colors.surface',
    cardForeground: 'colors.textPrimary',
    popover: 'colors.surface',
    popoverForeground: 'colors.textPrimary',
    primary: 'colors.primary',
    primaryForeground: 'colors.primaryText',
    primarySubtle: 'colors.primarySurface',      // türetilmiş anahtar → doğrudan kullanılır
    muted: 'colors.bg',
    mutedForeground: 'colors.textMuted',
    destructive: 'colors.danger',
    destructiveForeground: 'colors.dangerText',
    warning: 'colors.warning',
    warningSubtle: 'colors.warningSurface',
    border: 'colors.border',
    input: 'colors.border',
    ring: 'colors.primary',
    // overlay ('rgba(...)') EŞLENMEZ: çekirdek anahtarlar #rrggbb olmalı (hexToRgb hata fırlatır);
    // türetilmiş `scrim`e rgba vermek de güvenli değil (DS withAlpha(hex) kullanır). DS `scrim` kalır.
  },
  // spacing DS ile birebir aynı (none/xs 4/sm 8/md 12/lg 16/xl 24/xxl 32) → eşleme gerekmez.
  // radius tek tabandan türetilemez (md 10 / lg 16): açık eşleme.
  radius: { sm: 'radius.sm', md: 'radius.md', lg: 'radius.lg', pill: 'radius.pill' },
};

export const fislyOverrides: NativeThemeOverrides = {
  light: createThemeBridge(lightTheme, mapping),
  dark: createThemeBridge(darkTheme, mapping),
};
```

```tsx
// src/components/Providers.tsx
const mode = useThemeStore((s) => s.mode);   // 'light' | 'dark' | 'system' — kalıcı kullanıcı tercihi
<NativeThemeProvider theme="fisly" mode={mode} overrides={fislyOverrides} direction={isRTL ? 'rtl' : 'ltr'}>
  <HapticsProvider …>
    <ToastProvider>{children}</ToastProvider>
  </HapticsProvider>
</NativeThemeProvider>
```

Notlar:
- `secondary`, `accent`, `success`, `info` Fisly'de yok. DS `fisly` değerleri kalır.
- `categoricalPalette` bilinçli olarak tema-değişmez. DS `chart*`'a **eşlenmez**, grafiklere prop olarak verilir.
- `typeScale`, `motion`, `elevation` DS köprüsünün kapsamı dışında. Uygulamanın `useTheme()`'inde kalır.
- `themeStore.hydrated` false iken DS'e `system` gider. Splash süresince sorun değil.
- Fontlar: Fisly sistem fontu kullanıyor. DS `fisly` Archivo varsayıyor. `fonts` verilmezse DS native'de sistem fontuna düşer; mevcut görünüm korunur.

### 5.4 Tailwind

Yok (StyleSheet). Uygulanmaz.

### 5.5 Adımlar

| # | Adım | Efor | Risk |
|---|---|---|---|
| 1 | `mobile/.npmrc`'ye registry satırlarını **ekle** (`allow-scripts` korunur). EAS secret `NPM_TOKEN`. Kurulum | S | Orta: ui-native `publishConfig` (§0) |
| 2 | `dsBridge.ts` + `Providers.tsx` (mode + RTL senkronu) + `IconProvider` + `DsLocaleProvider` | S | Düşük |
| 3 | jest: `mobile/jest.config.js:39` `transformIgnorePatterns` desenine `@wowsyler` ekle | S | Düşük |
| 4 | Basit eşlemeler (Card/Input/EmptyState/Badge/Banner/StatusChip/QuotaBadge/TrialBanner/BudgetBar/ConfidenceHint) | M | Düşük |
| 5 | Button/Screen/Sheet: en çok kullanılan üç bileşen | M | Orta: RTL ve basma geri bildirimi |
| 6 | Özet: PeriodSwitcher, DonutChart, StatCard/Money | M | Orta: RTL grafik etiketleri |
| 7 | Fiş akışı: CaptureFrame, CropRotateEditor, ImageViewer, ActionSheet | L | Yüksek: kamera/kırpma akışı ve Reanimated'lı yerel sürümle davranış eşliği |
| 8 | Defter/abonelik: ContextSwitcher, Paywall, Sheet'ler | M | Orta: IAP testleri |

Test:
- `npm test` (jest + coverage).
- `e2e/`.
- **Arapça RTL** (ok yönleri, tutar hizası, swipe yönleri).
- 10 dilde metin taşması.
- Kontrast matrisi (`src/lib/a11y/__tests__/contrast.test.ts`) köprülenmiş değerlerle.
- Light/dark/system tercihinin yeniden açılışta korunması.

---

## 6. Projeler arası

### 6.1 Önerilen sıra

| Sıra | Proje | Gerekçe |
|---|---|---|
| 0 | **DS Faz 6 yayını (0.2.0)** + ui-native `publishConfig` | Hiçbir proje yayımlanmamış sürümü kuramaz |
| 1 | **Greetside** (0.1 → 0.2) | Zaten tüketici. Bileşen API'sinde kırılım yok, iş CSS/test düzeyinde (S–M). 0.2 yayınının gerçek bir projede ilk doğrulaması olur. Görsel temelleri olan tek proje |
| 2 | **NovaDermIQ** | RN pilotu. En küçük yüzey (26 bileşen), dark değerler DS `glowscan` ile birebir. Reanimated/RNGH yok, yani DS'in "bağımlılıksız" iddiası gerçek koşulda sınanır. Köprü + mode senkronu deseni burada oturtulur |
| 3 | **Fisly** | NovaDermIQ'daki köprü desenini tekrar kullanır. Faz 5'teki en çok bileşen (PeriodSwitcher, ConfidenceHint, CaptureFrame, Paywall, QuotaBadge, ContextSwitcher) Fisly için yazıldı, bu yüzden kazanç yüksek. RTL'nin en zorlu sınavı |
| 4 | **InspectRelease** | TW 3.4 + shadcn: primitive'ler neredeyse 1:1. Tema kimliği kararlaştırıldı: DS `inspectrelease` teması (0.4.0). `media` karanlık modu için `.dark` köprüsü gerekiyor. Pazarlama katmanı ayrı dalga |
| 5 | **Dolap** (web + mobil) | En büyük ve en çok karar isteyen iş: `@dolap/ui-tokens` tek kaynağının kaderi, radius/font kimliği, NativeWind + gluestack ile DS'in bir arada yaşaması. Expo 54 (diğer RN projeleri 57) |

RN projeleri (2–3) ile web projeleri (4) birbirinden bağımsızdır, paralel yürüyebilir.

### 6.2 Ortak ön koşullar

- **Registry erişimi (2026-12-07 kararı):** 0.4.2'den itibaren paketler **npmjs.com'da herkese açık**.
  `.npmrc` satırı, `NPM_TOKEN`/`GH_PACKAGES_TOKEN`, Coolify build değişkeni, EAS secret, Docker secret mount
  ve paket erişim izni **gerekmez**. Önceki adımlarda bu maddelere yapılan atıflar geçersizdir; projeler
  `.npmrc`'deki `npm.pkg.github.com` satırlarını silip lockfile'ı yeniden üretir (bkz. `kurulum.md` §2).
  DS yayını CI'da npm Trusted Publishing (OIDC) ile yapılır.
- **Sürüm politikası:** Üç paket sabit grup ve aynı sürüm. Projelerde **tam sürüm pinlenir** (`0.2.0`, `^` yok). Greetside zaten böyle; diğerleri de aynı yolu izlemeli. 0.x'te minor kırıcı olabilir.
- **Peer'lar:**
  - Web: React 18/19.
  - RN: `react-native >=0.76` (Dolap 0.81, diğerleri 0.86), `react-native-safe-area-context >=4.12` (hepsinde 5.6–5.7), `./charts` için `react-native-svg` (hepsinde var).
  - Reanimated, gesture-handler ve expo-haptics gerekmez.
- **RN Jest:** `transformIgnorePatterns` allowlist'ine `@wowsyler` eklenir. ui-native `react-native` koşuluyla ham TS (`src/`) yayımlıyor; `main` ise ESM `dist/`.
- **Next.js:** `experimental.optimizePackageImports: ["@wowsyler/ds-ui"]`. Greetside'da var, IR ve Dolap'a eklenecek.
- **i18n:** Web `DsLocaleProvider locale` → next-intl/uygulama dili. RN → i18next dili. Sözlükte yalnızca `tr` ve `en` var.
  Diğer diller (Fisly'nin 10 dili, Arapça dahil) için `messages` override'ı ya da `labels`/`aria-label` prop'ları gerekir.

### 6.3 Geri alma stratejisi

- **Her proje, her dalga ayrı commit/PR.**
  - Önce bağımlılık + sağlayıcı (tema/ikon/locale) commit'i.
  - Sonra bileşen başına küçük commit'ler.
  - Geri almak tek `git revert` ile yapılır.
- **Sarmalayıcı katmanı:** Yerel `components/ui/*` dosyaları önce DS'i yeniden ihraç eden ince sarmalayıcılara dönüştürülür (Greetside web-admin deseni).
  Çağrı yerleri değişmez; geri dönüş tek dosyada yapılır. Not: `export … from` değil, `import` + `export` yazılmalı (optimizePackageImports, Greetside notu).
- **Sürüm pini:** `0.2.0` → önceki sürüme dönmek lockfile + `package.json` değişikliğidir. Greetside için `0.1.0` geri dönüşü,
  parity testi ve CSS dosyası değişikliklerinin de geri alınmasını gerektirir. Hepsi aynı commit'te tutulmalı.
- **RN:** EAS Update kanalında aşamalı yayın. Sorun olursa önceki update'e geri dönülür ya da önceki commit'ten republish yapılır.
  Native modül eklenmediği için (DS saf JS) mağaza sürümü gerekmez.
- **Özellik bayrağı:** gerekmez. Bileşen değişimleri görsel eşlik hedefliyor; görsel temel testleri kapı görevi görür.

### 6.4 Başarı ölçütleri

- Projenin typecheck + lint + birim + e2e + a11y (axe) kapıları yeşil. Mevcut test sayısı düşmemiş.
- Görsel fark yalnızca onaylanmış maddelerle sınırlı: z-index katmanları, kabul edilen tema kararları.
  Greetside'da `test:e2e:visual` temelleri incelenip güncellenmiş.
- Web: First Load JS artmamış (`optimizePackageImports` ile). Lighthouse skorları eşik altına düşmemiş (IR ve Greetside `lighthouserc*.json`).
- RN: kontrast testleri köprülenmiş renklerle geçiyor. Light/dark/system tercihi DS bileşenlerinde de uygulanıyor. Fisly'de Arapça RTL ekran turu sorunsuz.
- Yerel `components/ui` dosya sayısı azalmış (hedef: primitive'lerin %80'i DS'ten). Kalan yerel bileşenler bu belgede "DS'te yok" olarak gerekçelendirilmiş.
- DS'te karşılığı olmadığı için yerel kalanlar DS backlog'una işlenmiş:
  - ~~native `Fab`, `BulkActionBar`, `CompareSlider`~~ ve ~~web `ImageAnnotator`~~: 0.4.0'da eklendi (§ 6.5 e)
  - IR `signal`/`risk` rozet tonları

### 6.5 Kararlar (2026-12-06)

Önceki "Kullanıcıya açık sorular" listesindeki 1, 2, 3, 5 ve 7. sorular karara bağlandı:

- **(a) InspectRelease tema kimliği.** Kendi teması olur: DS'e 7. tema `inspectrelease` eklendi (0.4.0).
  Primary neredeyse siyah, değerler uygulamanın `globals.css`'inden alındı. Mavi `deploylens` benimsenmez (§ 2.3).
- **(b) Dolap kimliği.** Entegrasyon sırasında uygulamanın mevcut görünümü korunur: 8px radius ve sistem fontu,
  tema override'larıyla (web: `.theme-dolap` altında `--radius`/font değişkenleri; mobil: `overrides={{ radiusBase: 8 }}`, `fonts` verilmez).
  DS `dolap` teması değişmez. Geçiş bitince `@dolap/ui-tokens` emekliye ayrılır, tek kaynak `@wowsyler/ds-tokens` olur (§ 3.4).
- **(c) NovaDermIQ primary.** DS `glowscan`'ın AA uyumlu `#B34F82`'si benimsenir: erişilebilirlik prototip renginden önce gelir.
  `#C66897` köprüyle korunmaz (§ 4.3).
- **(d) Greetside site temaları.** `site-*` tenant temaları Greetside'da kalır, DS'e alınmaz.
  Parity testi çekirdek renk bloğuna daraltılır, yani yol (b) (§ 1.2). `packages/site-themes/src/export.ts`'in DS'e
  `site-<key>.ts` üretmesi beklenmez.
- **(e) DS eksikleri.** 0.4.0'da DS'e eklendi:
  - native `Fab`, `BulkActionBar`, `CompareSlider` (native çalışma kolu);
  - web `ImageAnnotator` (composite);
  - `hslToHex` export'u (kardeşleri `hexToHsl`, `hexToRgb`, `rgbToHex`, `rotateHue`, `isDark` ile).

  Eşleme tablolarındaki ilgili satırlar "uyarlama gerekir" olarak güncellendi (§ 2.2, 3.3, 3.4, 4.2, 5.2).

**Ek kararlar (2026-12-06):**

4. **ui-native yayını:** `publishConfig` eklendi; ui-native 0.4.0 ile (sabit grup) GitHub Packages'a çıkar.
6. **Greetside ikinci dalga:** web-admin yerel `toast.tsx` yerel kalır (130 kullanım, düşük kazanç); yeni
   ekranlar DS `Toaster`/`toast` kullanır. Yerel `dialog.tsx` kademeli olarak DS `Dialog`/`Sheet`'e taşınır
   (dokunulan ekranlarda, toplu değişiklik yok).
8. **RN pilotu:** NovaDermIQ (en küçük yüzey, düşük risk); kalıp oturunca Fisly.
