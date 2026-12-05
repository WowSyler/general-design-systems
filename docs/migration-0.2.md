# 0.1 → 0.2 Geçiş Notları

Alias tutulmadı (kullanıcı kararı, 2026-12-04). Greetside 0.1.0'a pinli; yükseltirken bu listeyi uygulayın.

## Faz 1 — tokens
- `scales.shadows` kaldırıldı → `scales.elevation[n].web` (Tailwind `shadow-*` sınıfları aynı).
- Light temalarda bazı grafik renkleri 3:1 için koyulaştı (deploylens chart4; dolap chart2/4/5; glowscan chart2–5; fisly chart1/3).

## Faz 2 — API sözleşmesi (`docs/api-sozlesmesi.md`)
### Boyut: `default` → `md`
Button / `buttonVariants`, Toggle, ToggleGroup, ActionButton (`ActionButtonSize`), ExportShareMenu `triggerSize`,
SidebarMenuButton, NumberField, ShareButtons, BackToTop, WelcomeModal, ErrorPageStates ikon boyutları.
`size="default"` yazan her çağrıyı `size="md"` yapın (varsayılan zaten md).

### Callback: `onChange` → `onValueChange`
OtpVerification, ReactionBar (imza aynı), LocationPicker, NumericKeypad, TimePicker, DatePicker.

### ColorSwatches
`selected` → `value`; `onToggle(value)` → `onValueChange(values: string[])` (tam seçim dizisi); `defaultValue` eklendi.

### Ton: `error`/`danger` → `destructive`
AlertCallout `tone`, ResultState `tone` (`ResultStateTone`), SettingsRow ikon tonu (`danger`→`destructive`, `default`→`neutral`).

### Davranış
- SegmentedControl, PeriodSwitcher, QuantityStepper: `value`/`onValueChange` artık opsiyonel (`defaultValue`).
- ChoiceCardGroup, CategoryPicker, TimeSlotGrid: `defaultValue` eklendi.
- SegmentedControl: `role="radiogroup"` + `role="radio"`/`aria-checked` (önceden `group` + `aria-pressed`) — testlerde rol sorgularını güncelleyin.
- Badge `<span>` render eder ve ref alır.
- Overlay z-index: modal 300, popover 400, toast 500, tooltip 600 (Sonner'ın kendi 999999999 değeri yerine 500).
- PricingTable kaydırma kabı klavyeyle odaklanabilir (yeni Tab durağı).

## Faz 3 — Meter / Stat
Altı ölçer tek `Meter` primitive'inde, iki metrik kartı tek `Stat`'te birleşti. Eski dosyalar ve export'lar silindi
(alias yok). Görünüm birebir korunur; eşleme aşağıda. Kota/bütçe eşikleri için `USAGE_THRESHOLDS`
(`{ warning: 0.8, destructive: 1 }` → oran >0.8 `warning`, ≥1 `destructive`) export edilir.

### Meter (`shape` · `variant` · `appearance` · `tone` · `thresholds`)
| Eski | Yeni |
|---|---|
| `<MetricBar label="Nem" value={72} tone="success" size="sm" />` | `<Meter label="Nem" value={72} tone="success" size="sm" />` |
| MetricBar `displayValue="8,4 / 10"` | `valueLabel="8,4 / 10"` |
| `<ProgressRing value={84} size={120} strokeWidth={10} tone="warning" />` | `<Meter shape="ring" value={84} diameter={120} strokeWidth={10} tone="warning" />` |
| ProgressRing `label={…}` (merkez içerik) | `valueLabel={…}`; `label` artık yalnızca erişilebilir ad |
| `<StatRing value={84} caption="Cilt Sağlığı" size={160} />` | `<Meter shape="ring" appearance="glow" value={84} label="Cilt Sağlığı" diameter={160} />` |
| StatRing `label={…}` (merkez) | `valueLabel={…}` |
| `<QuotaMeter label="Depolama" used={8.2} limit={10} unit="GB" icon={…} action={…} actionOnWarningOnly />` | `<Meter variant="card" thresholds={USAGE_THRESHOLDS} label="Depolama" value={8.2} max={10} unit="GB" icon={…} action={…} actionOnAlert />` |
| QuotaMeter `formatValue` | `format` |
| `<BudgetBar label="Market" spent={3680} limit={4000} icon={…} />` | `<Meter variant="row" thresholds={USAGE_THRESHOLDS} format={tl} label="Market" value={3680} max={4000} icon={…} />` |
| `<BudgetRing label="Market" spent={2340} limit={4000} currency="TRY" size={200} />` | `<Meter shape="ring" variant="summary" tone="success" thresholds={USAGE_THRESHOLDS} format={tl} label="Market" value={2340} max={4000} diameter={200} />` |

`tl` tarifi (eski BudgetBar/BudgetRing varsayılanı):
`const tl = (v: number) => v.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });`
Başka para birimi için `currency`'yi değiştirin.

Notlar:
- Rol her şekilde `role="meter"` (önceden çubuklarda `progressbar`); `aria-valuemax` artık gerçek `max`,
  `aria-valuenow` `max` ile sınırlı; `aria-valuetext` kullanılan/limit özetini taşır. Testlerde
  `getByRole("progressbar")` → `getByRole("meter")`.
- `size` yalnızca çubuk kalınlığı (`sm` h-1.5 · `md` h-2.5 · `lg` h-3); halka çapı `diameter` (varsayılan:
  default 96, summary 148, glow 140).
- `appearance="gradient" | "glow"` çubukta da kullanılabilir (marka gradyanı / + `shadow-glow`).
- Metinler: `labels={{ remaining, over, remainingCaption, overCaption }}` (varsayılan "kaldı"/"aşıldı"/"kalan";
  BudgetRing'deki "asildi" artık "aşıldı").
- `marker` (limit çizgisi) `row`'da varsayılan açık; diğer çubuklarda `marker` ile açılır.

### Stat (`variant="default" | "hero"`)
| Eski | Yeni |
|---|---|
| `<StatCard label value delta={{ value, trend }} icon footer loading />` | `<Stat label value delta={{ value, trend }} icon footer loading />` |
| `<KpiTile label value delta icon sparkline={…} />` | `<Stat variant="hero" label value delta icon sparkline={…} />` |
| KpiTile `accent` | `<Stat variant="hero" accent … />` |
| Tipler `KpiTrend` / `KpiDelta` | `StatTrend` / `StatDelta` |

Ek: `default` varyantta `sparkline` slotu, `hero` varyantta `footer` ve `loading` desteklenir;
`trendLabels` ile sr-only trend metinleri yerelleştirilir (varsayılan "artış"/"düşüş"/"değişim yok").

## Faz 3 — Segment / Drawer / Alert / Notification

Görsel dil değişmedi: eski bileşenlerin her görünümü yeni bileşenin prop'larıyla birebir aynı sınıflarla üretilir.

| Eski (silindi) | Yeni |
|---|---|
| `AlertCallout` (`composite/alert-callout`) | `<Alert appearance="callout">` |
| `AlertCallout appearance="banner"` | `<Alert appearance="banner" tone="info\|success\|warning\|destructive\|neutral">` |
| `AnnouncementBar` (`iconic/announcement-bar`) | `<Alert appearance="banner">` (varsayılan `tone="primary"` → marka gradyanı, `effect="shine"`) |
| `PromoBanner` (`marketing/promo-banner`) | `<Alert appearance="banner" size="sm" role="status">` |
| `BottomSheetDraggable` (`composite/bottom-sheet-draggable`) | `<Drawer snapPoints>` + `<DrawerContent variant="sheet">` |
| `alertCalloutVariants` | `alertCalloutVariants` (artık `ui/alert`'ten) |
| `bottomSheetDraggableVariants` | — (`DrawerContent surface="background\|card"`) |

Kalanlar: `SegmentedControl` kanonik segment; `PeriodSwitcher` artık `SegmentedControl variant="compact"` + önceki/sonraki
kompozisyonu (yalnızca segment gerekiyorsa `<SegmentedControl variant="compact" />`). `ToggleGroup` (Radix) çoklu seçim / araç çubuğu içindir.
`NotificationCenterPanel` satırları `NotificationItem variant="panel"` ile çizilir.

### Alert
- `variant` → `tone`: `<Alert variant="destructive">` → `<Alert tone="destructive">` (varsayılan `neutral`).
- Yeni prop'lar: `appearance` (`default`·`callout`·`banner`), `title`, `description`, `icon`, `hideIcon`, `action` (slot),
  `link` (`{ label, href?, onClick? }`), `effect` (`none`·`shine`), `size` (`sm`·`md`, gradyan banner), `dismissible`, `onDismiss`, `dismissLabel`, `role`.
- `AlertCallout actions` → `Alert action`.
- Varsayılan ton: default → `neutral`, callout → `info`, banner → `primary`. Callout'a `primary` tonu eklendi.
- Rol: default → `alert`; callout / tonlu banner → `destructive`·`warning` için `alert` (assertive), diğerleri `status`; gradyan banner → `region` + `aria-label="Duyuru"`.
- Kapatma artık `dismissible` ister (AnnouncementBar/PromoBanner'da `onDismiss` vermek yeterliydi) ve bileşen kendini gizler.

```tsx
// AlertCallout
<AlertCallout tone="destructive" title="Hata" description={msg} actions={<Button size="sm">Tekrar</Button>} dismissible />
<Alert appearance="callout" tone="destructive" title="Hata" description={msg} action={<Button size="sm">Tekrar</Button>} dismissible />

// AnnouncementBar
<AnnouncementBar icon={<Gift />} action={{ label: "Notlar", href: "#" }} onDismiss={close} shine={false}>Metin</AnnouncementBar>
<Alert appearance="banner" icon={<Gift />} link={{ label: "Notlar", href: "#" }} dismissible onDismiss={close} effect="none">Metin</Alert>

// PromoBanner
<PromoBanner message="Kampanya" action={<Button size="sm" />} onDismiss={close} />
<Alert appearance="banner" size="sm" role="status" action={<Button size="sm" />} dismissible onDismiss={close}>Kampanya</Alert>
```

### Drawer (snap noktaları)
- `Drawer`: `snapPoints`, `activeSnapPoint` + `setActiveSnapPoint` (kontrollü), yeni `defaultActiveSnapPoint` (kontrolsüz), `fadeFromIndex` — vaul'a iletilir.
- `DrawerContent`: `variant="sheet"` (BottomSheetDraggable görseli), `surface="background|card"` (eski `tone="default|card"`), `handleLabel`.
  Sheet kavrama kolu klavyeyle snap değiştirir (↑/↓, Home/End; en küçükte ↓ kapatır).
- `DrawerHeader` (sheet): `showCloseButton`, `closeLabel`. Yeni `DrawerBody` (kaydırılan gövde). `DrawerFooter` sheet'te buzlu sabit alan.
- `BottomSheetDraggable` prop eşlemesi: `snapIndex`/`onSnapIndexChange` → `activeSnapPoint`/`setActiveSnapPoint` (indeks değil snap değeri);
  `defaultSnapIndex` → `defaultActiveSnapPoint`; `trigger` → `<DrawerTrigger asChild>`; `title`/`description`/`footer`/`children` →
  `DrawerTitle`/`DrawerDescription`/`DrawerFooter`/`DrawerBody`; `dismissible` aynı; `showOverlay`/`closeOnOverlayClick` → vaul `modal`/`dismissible`.
  Snap'li içerik tam yükseklikte olmalı: `className="h-full max-h-[97%]"`. Arka plan ölçeklenmesin: `shouldScaleBackground={false}`.

```tsx
<Drawer snapPoints={[0.3, 0.58, 0.92]} defaultActiveSnapPoint={0.58} shouldScaleBackground={false}>
  <DrawerTrigger asChild><Button>Aç</Button></DrawerTrigger>
  <DrawerContent variant="sheet" surface="card" className="h-full max-h-[97%]">
    <DrawerHeader><DrawerTitle>Başlık</DrawerTitle><DrawerDescription>Açıklama</DrawerDescription></DrawerHeader>
    <DrawerBody>…</DrawerBody>
    <DrawerFooter>…</DrawerFooter>
  </DrawerContent>
</Drawer>
```

### SegmentedControl / PeriodSwitcher
- `SegmentedControl variant="sliding" | "compact"` (varsayılan `sliding`).
- `PeriodSwitcher` segmenti artık `role="radiogroup"` + `role="radio"`/`aria-checked` (önceden `group` + `aria-pressed`), ok tuşlarıyla gezinilir;
  `forwardRef` eklendi; yeni `labels={{ group, previous, next }}`.

### Notification
- `NotificationItem`: yeni `variant="list" | "panel"`, `tone`, `action` (`{ label, onClick }`), `onActivate` (satırı tıklanabilir yapar).
- `NotificationCenterPanelItem.tone`: `"default"` → `"neutral"` (`NotificationCenterTone` = `NotificationTone`).

## Faz 3 — DataTable / StateView / Steps

Alias yok: eski bileşen dosyaları ve export'ları silindi. Görsel dil değişmedi — eski her
görünüm yeni bileşende prop'larla birebir üretilir. Greetside bu bileşenleri kullanmaz
(yalnızca Button/Card/Label/Input/Textarea/Badge/`cn` ve marketing bileşenleri); geçiş gerekmez.

| Eski | Yeni |
|---|---|
| `DataTable` | `DataTable` (varsayılan `variant="simple"`, değişiklik yok) |
| `DataTableAdvanced` | `DataTable variant="advanced"` |
| `DataTableAdvancedColumn` / `DataTableAdvancedSort` | `DataTableColumn` / `DataTableSort` |
| `ResponsiveTable` | `DataTable mobileLayout="cards"` |
| `ResponsiveTableColumn` / `ResponsiveTableAlign` | `DataTableColumn` / `DataTableAlign` |
| `EmptyState` (`action`) | `StateView` (`actions`) — `size="inline"`, `tone="neutral"` (varsayılan) |
| `ResultState tone="…"` (`ResultStateTone`) | `StateView tone="…"` (`StateViewTone`) |
| `ErrorPageState variant="404"…` | `StateView preset="404"…` (`size="page"` preset'ten gelir) |
| `ErrorPageStateVariant` | `StateViewPagePreset` |
| `errorPageStateIllustration` (cva, `variant`) | `stateViewIllustrationVariants` (cva, `tone`) |
| FormWizard / SetupProgress iç adım göstergeleri | `Steps variant="emphasis"` / `variant="chips"` |

### DataTable
Tek generic `<T>` tablo; tüm özellikler opt-in:
- Kolon: `key`, `header`, `accessor?`, `cell?` (yoksa `row[key]`), `sortable`, `sortAccessor`, `align`,
  `width`, `headerClassName`, `className`, `hideOnMobile`, `hideable`, `toggleLabel`.
- Sıralama: `sort` / `defaultSort` / `onSortChange` (asc → desc → `null`), `manualSort`.
- Seçim: `selectable`, `selectedKeys` / `defaultSelectedKeys` / `onSelectionChange`, `bulkActions` (BulkActionBar).
- Sayfalama (yeni): `pageSize`, `page` / `defaultPage` / `onPageChange` (1 tabanlı).
- Kolon görünürlüğü (yeni): `columnVisibility` / `defaultColumnVisibility` / `onColumnVisibilityChange`,
  `columnToggle` (tablo üstünde ColumnToggle), `toolbar`.
- `variant="advanced"` görünüm prop'ları: `density`, `zebra`, `stickyHeader`, `maxHeight`, `bordered`.
- `mobileLayout="cards"` + `primaryColumn`: mobilde (<768px) kart listesi.
- `loading` / `loadingRows` (varsayılan simple 3, advanced 4), `emptyState`, `caption`, `labels`, `aria-label`.
- `forwardRef` artık kök `<div>`'e gider; `className` kök `<div>`'e uygulanır
  (eski DataTable/ResponsiveTable'da `<table>`'a uygulanıyordu).
- Varsayılan boş metin diakritikli: "Kayıt bulunamadı" (eski DataTableAdvanced'de "Kayit bulunamadi").

```tsx
// DataTableAdvanced → DataTable variant="advanced"
<DataTable<DeployRow>
  variant="advanced"
  columns={kolonlar}
  data={veri}
  rowKey={(r) => r.id}
  selectable
  selectedKeys={secili}
  onSelectionChange={setSecili}
  bulkActions={[{ id: "sil", label: "Sil", variant: "destructive" }]}
  defaultSort={{ key: "tarih", direction: "desc" }}
  zebra
/>

// ResponsiveTable → DataTable mobileLayout="cards"
<DataTable<Islem> mobileLayout="cards" primaryColumn="aciklama" columns={c} data={d} rowKey={(r) => r.id} />

// Yeni: sayfalama + kolon seçici
<DataTable columns={c} data={d} rowKey={(r) => r.id} pageSize={20} columnToggle />
```

### StateView
`tone` (`neutral | primary | success | warning | destructive | info`), `size` (`inline | page`),
`preset` (`empty | 404 | 500 | offline | maintenance | forbidden`), `icon`, `title`, `description`, `actions`;
sayfa boyutunda ayrıca `code` (`null` gizler), `homeHref`, `onRetry`, `onBack`, `primaryAction`,
`secondaryAction`, `footer`.
- `size="inline"` + `tone="neutral"` → eski EmptyState görünümü (ikon yalnızca `icon` verilirse; `preset="empty"` varsayılan ikon + "Kayıt bulunamadı" getirir).
- `size="inline"` + diğer tonlar → eski ResultState görünümü (`primary` tonu yeni).
- `size="page"` → eski ErrorPageState görünümü; preset olmadan da tonla kullanılabilir (yeni).

```tsx
<EmptyState icon={<Shirt />} title="…" action={<Button>Ekle</Button>} />
// →
<StateView icon={<Shirt />} title="…" actions={<Button>Ekle</Button>} />

<ResultState tone="success" title="Ödemeniz alındı" actions={…} />
// →
<StateView tone="success" title="Ödemeniz alındı" actions={…} />

<ErrorPageState variant="500" onRetry={retry} />
// →
<StateView preset="500" onRetry={retry} />
```

### Steps
`Steps` (composite/stepper) tek kanonik adım göstergesidir:
- Yeni `variant="default" | "emphasis" | "chips"`; `StepItem.optional` ("İsteğe bağlı" rozeti, `optionalLabel`).
- `FormWizard` kendi göstergesini bıraktı, `Steps variant="emphasis"` kullanır (görsel aynı; API değişmedi).
- `SetupProgress` bir adım göstergesi değil, başlık + yüzde çubuğu olan bir ilerleme başlığıdır; bu yüzden
  ayrı bileşen olarak kaldı ve göstergeyi `Steps`'ten alır (`variant="steps"` → `Steps variant="emphasis"`,
  `variant="bar"` → `Steps variant="chips"`). API değişmedi.
  Bilinen tek fark: SetupProgress adım öğeleri artık FormWizard ile aynı `min-w-0` sınıfını taşır; yalnızca
  kırılamayan çok uzun etiketlerde satır kaydırması farklılaşabilir (normal etiketlerde piksel aynı).

## Faz 4 — Paket yapısı

### Alt girişler (geriye dönük uyumlu)
`@wowsyler/ds-ui` artık alan (domain) alt girişleri sunar. Kök barrel bunları **şimdilik** export etmeye devam eder;
**1.0'da alan bileşenleri kökten kalkacak** — yeni kodda alt girişleri kullanın.

| Giriş | İçerik |
|---|---|
| `@wowsyler/ds-ui/charts` | AreaChart, BarChart, BulletChart, CandlestickChart, DonutChart, FunnelChart, GaugeChart, GroupedBarChart, HeatCalendar, LineChart, PieChart, RadarChart, ScatterPlot, Sparkline, StackedBarChart, WaterfallChart |
| `@wowsyler/ds-ui/commerce` | CartLineItem, CheckoutOrderSummary, ConditionSelector, FavoriteButton, MakeOfferPanel, PaymentMethodCard, PriceTag, ProductCard, ProviderCard, QuantityStepper, ReceiptCard, ServiceCard, VariantSizeSelector, CartDrawer, MiniCartBadge, OrderShipmentTracker, SellerProfileHeader, ListingPhotoUploader, CategoryNavTiles |
| `@wowsyler/ds-ui/marketing` | CenteredHero, CtaBanner, FeatureCard, FooterColumns, LogoCloud, MediaHero, PricingTable, SplitHero, StatsStrip, TestimonialCard, GradientHero, FeatureCta |
| `@wowsyler/ds-ui/iconic` | AnimatedCounter, AuroraBackground, BentoGrid, Dock, GradientMesh, Marquee, ShimmerButton, ShineBorder, SpotlightCard, TiltCard, GlassCard |
| `@wowsyler/ds-ui/devtools` | CiPipeline, BrowserMatrix, DeploymentRow, EnvSwitcher, StackTrace, LogViewer, FeatureFlagList, DiffViewer, StatusCheckList, GitRef, UptimeBars |
| `@wowsyler/ds-ui/wellness` | FaceScanOverlay, FaceZoneMap, SkinMetricCard, RoutineChecklist, IngredientList, ProductMatchCard |
| `@wowsyler/ds-ui/finance` | AccountCard, TransactionRow, RecurringBillItem, SavingsGoalCard, IncomeExpenseSummary, CategoryBreakdown, CategoryPicker |

(Her giriş ilgili dosyaların alt parçalarını — BentoCard, DeploymentRowGroup, TransactionRowGroup, IngredientRoleBadge… — ve prop tiplerini de export eder.) Genel bileşenler yalnızca kökte kalır:
Meter, Stat, ActivityFeed, CompareSlider, Rating/RatingInput, SegmentedControl, CommandPalette, Timeline,
CountdownTimer, MoneyAmount, CurrencySelector, NumericKeypad, CameraControls, PhoneFrame/TabletFrame/BrowserFrame,
DevicePreview, ScoreBadge, StreakTracker, IntegrationCard, MemberRoleRow, CodeBlock…

Kök `@wowsyler/ds-ui`'den alan bileşeni import eden kod 0.x'te çalışmaya devam eder; 1.0'a hazırlık için:
```ts
import { LineChart, Stat } from "@wowsyler/ds-ui";
// →
import { Stat } from "@wowsyler/ds-ui";
import { LineChart } from "@wowsyler/ds-ui/charts";
```

### KIRILIM: Form kökten kalktı → `@wowsyler/ds-ui/form`
`Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`, `useFormField`
ve yeniden export edilen `useForm`, `useFormContext`, `useWatch`, `useFieldArray`, `Controller`,
`SubmitHandler`, `UseFormReturn`, `zodResolver` artık **yalnızca** `/form` girişinde.
```ts
import { Button, Form, FormField, useForm, zodResolver } from "@wowsyler/ds-ui";
// →
import { Button } from "@wowsyler/ds-ui";
import { Form, FormField, useForm, zodResolver } from "@wowsyler/ds-ui/form";
```
Neden: ESM statik import'ları yüzünden, kök barrel bu paketleri import ettiği sürece onları isteğe bağlı
yapmak mümkün değildi.

### Bağımlılıklar
- `react-hook-form`, `@hookform/resolvers`, `zod` → **isteğe bağlı peerDependency** (`peerDependenciesMeta.optional`).
  `/form` kullanan uygulama bunları kendisi kurmalı: `pnpm add react-hook-form @hookform/resolvers zod`
  (aralıklar: `react-hook-form ^7.55`, `@hookform/resolvers ^5`, `zod ^3.25 || ^4`).
- `next-themes` bağımlılığı **kaldırıldı**. `Toaster` artık next-themes'i import etmez; tema önceliği:
  `theme` prop'u → `DsThemeProvider` → `<html>` üzerindeki `dark`/`light` sınıfı (next-themes `attribute="class"`
  bunu zaten yazar; sınıf değişimi izlenir) → `"system"`. next-themes'i `attribute="data-theme"` gibi sınıf
  dışı bir ayarla kullanıyorsanız `<Toaster theme={resolvedTheme} />` verin.
- `tailwindcss` peer aralığı `^3.4.0 || ^4.0.0` (hâlâ isteğe bağlı; v3 preset'i yalnız v3'te kullanılır).

### Tailwind v4 / Tailwind'siz dağıtım
Yeni `@wowsyler/ds-ui/styles.layered.css`: derlenmiş `styles.css`'in `@layer ds { … }` sarmalı (dosya başında
`@layer theme, base, ds, components, utilities;`). Greetside'ın elle yaptığı sarmalama (web-public
`scripts/build-ds-css.mjs`, web-admin `@import … layer(ds)`) yerine bu dosya kullanılabilir:
```css
@layer theme, base, ds, components, utilities;
@import "tailwindcss";
@import "@wowsyler/ds-tokens/css/v4-bridge.css";
@import "@wowsyler/ds-ui/styles.layered.css";
```
Ayrıntı: kök README → "Web — Tailwind v4".

## Faz 4 — İkon ve i18n

### İkon sistemi
- **Web** (`@wowsyler/ds-ui`): `<Icon as={Search} size="xs|sm|md|lg|xl" tone? label? />` (forwardRef → `<svg>`). Boyutlar tokens
  `scales.iconSize` (12/16/20/24/32 → `size-icon-*`). Varsayılan dekoratif (`aria-hidden`, `focusable="false"`);
  `label` verilirse `role="img"` + `aria-label`. `tone` verilmezse `currentColor`.
- `<Icon name="close" />` ad kayıt defterinden çözülür. Varsayılan harita (`defaultIcons`) lucide'dan:
  close/x, check, chevron-left/right/up/down, search, plus, minus, info, alert-triangle, alert-circle,
  check-circle, loader, more-horizontal, calendar, clock, eye, eye-off, copy, external-link, arrow-up/down.
  `<IconProvider icons={{ close: MyX }}>` haritayı birleştirerek ezer; bilinmeyen ad hiçbir şey çizmez.
- **RN** (`@wowsyler/ds-ui-native`): `<IconProvider render={(name, { size, color }) => …}>` + `<Icon name size tone label? />`.
  Paket bir ikon kütüphanesine bağımlı değildir (lucide-react-native / @expo/vector-icons uygulamada bağlanır).
  Sağlayıcı yoksa `Icon` hiçbir şey çizmez.
- Mevcut bileşenler henüz `<Icon>`'a taşınmadı (görsel değişiklik olmaması için); iç ikonlar lucide'dan gelmeye devam eder.

### i18n — `DsLocaleProvider`
```tsx
import { DsLocaleProvider } from "@wowsyler/ds-ui"; // RN: "@wowsyler/ds-ui-native"
<DsLocaleProvider locale="en" messages={{ tag: { remove: "Delete" } }}>…</DsLocaleProvider>
```
- `locale`: `"tr"` (varsayılan) | `"en"`. `messages`: kısmi, derin birleşen override (parametreli metinler fonksiyon).
- `useDsMessages()` etkin sözlüğü, `useDsLocale()` dil kodunu döndürür. Sözlükler: `dsMessagesTr`, `dsMessagesEn`,
  `dsMessages`, `mergeMessages`; tip `DsMessages` / `DsMessagesOverride`.
- **Davranış değişikliği yok:** sağlayıcı olmadan çıktı birebir eskisi gibidir. `tr` sözlüğü bugünkü metinleri
  aynen taşır — shadcn kökenli İngilizce metinler (Dialog/Sheet `Close`, Pagination `Previous/Next`,
  Breadcrumb `More`, Sidebar `Toggle Sidebar`) ve bazı diakritiksiz metinler (`Tarih secin`, `Saat secici`,
  `Yakinlastir`, `Kopyalandi`, `Kod blogu`, `Ogleden once / sonra`) dahil. Bunların düzeltilmesi ayrı bir
  (görünür metni değiştiren) adımdır.
- Açık prop her zaman sözlükten önce gelir. Yeni override prop'ları: `PasswordInput` `showLabel`/`hideLabel`,
  `Tag` `removeLabel`. Varsayılan değerli prop'lar (`placeholder`, `emptyMessage`, `optionalLabel`,
  `pageSizeLabel`, `closeLabel`, `handleLabel`, `prevLabel`/`nextLabel` …) artık sabit varsayılan yerine
  sözlükten beslenir; `undefined` geçmek sözlüğü kullanır.
- Kapsanan web bileşenleri: Dialog, Sheet, Drawer, Pagination, Breadcrumb, Sidebar, Alert, Slider, Progress,
  InputOTP, Combobox, MultiSelect, SearchBar, DatePicker, DateRangePicker, MonthYearPicker, TimePicker,
  NumberField, PasswordInput, CopyButton/CopyField, Tag, CodeBlock, QrCode, Carousel, LightboxViewer, Steps,
  CursorPagination, DataTable, StateView, FileDropzone, FilterToolbar, LogViewer, UploadFileList,
  ListingPhotoUploader, OnboardingChecklist, OnboardingCarousel, MessageComposer, CartLineItem,
  QuantityStepper, PeriodSwitcher, ShareButtons, LongPressMenu, DescriptionList, ThemeModeToggle,
  ThemeDirectionToggle, Spinner, CommandPalette, FacetedFilter, FilterPanel, LoadMore, RangeCalendar.
- RN: Banner, Calendar/DatePicker, SearchBar, PeriodSwitcher, ProductCard, PasswordInput, Spinner,
  QuantityStepper, ProgressBar, Slider, ProgressRing (`/charts`).
- Toast (`Toaster`/sonner) ve alan bileşenlerinin (commerce/devtools/wellness) özel metinleri henüz sözlükte
  değil; bunlar için `labels`/`aria-label` prop'larını kullanın.

### Faz 4 — `tr` sözlüğü düzeltmeleri (görünür/erişilebilir metin değişikliği)
shadcn'den kalan İngilizce ve diakritiksiz varsayılanlar Türkçeleştirildi: Dialog/Sheet "Close" → "Kapat",
Pagination "Previous/Next/More pages/Go to … page/pagination" → "Önceki/Sonraki/Diğer sayfalar/… sayfaya git/Sayfalama",
Breadcrumb "breadcrumb/More" → "İçerik yolu/Diğer", Sidebar "Toggle Sidebar" → "Kenar çubuğunu aç/kapat",
"Tarih secin" → "Tarih seçin", "Saat secici" → "Saat seçici", "Ogleden once / sonra" → "Öğleden önce / sonra",
"Yakinlastir/Uzaklastir" → "Yakınlaştır/Uzaklaştır", "Kopyalandi" → "Kopyalandı", "Kod blogu" → "Kod bloğu".
Bu metinlerle rol/ad sorgulayan testleri güncelleyin; eski metin gerekiyorsa `DsLocaleProvider messages` ile ezin.
