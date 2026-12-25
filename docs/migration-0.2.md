# 0.1 → 0.2 Geçiş Rehberi

`@wowsyler/ds-tokens`, `@wowsyler/ds-ui` ve `@wowsyler/ds-ui-native` 0.1.0'dan bu dalın ilk yayınına
geçiş. **Alias tutulmadı** (kullanıcı kararı, 2026-12-04): eski adlar doğrudan kaldırıldı. Greetside
0.1.0'a pinli; yükseltirken aşağıdaki kontrol listesini uygulayın.

> **Sürüm numarası notu (2026-12-06):** Bu rehber 0.1 → "0.2" olarak adlandırıldı; başlık tarihsel olarak
> korunuyor. `origin/main`'de ayrışan hatta 0.2.0, 0.2.1 ve 0.3.0 yayınlandı; o hat bu dala birleştirildi ve
> bu rehberdeki değişiklikler **0.4.0** olarak yayınlanır (üç paket sabit grup). Rehberin içeriği 0.1.0'dan
> farkları anlatır. 0.2.0–0.3.0 eklemeleri (textmanipulator teması, MegaMenu, NoticeStack, OptionForm,
> TextWorkspace, SplitWorkspace, LanguageSelectorTrigger, useHotkey …) için paketlerin `CHANGELOG.md` dosyalarına
> bakın.
>
> **0.3.0'dan 0.4.0'a geçenler (ör. textmanipulator) için ek kontrol listesi:**
> - [ ] Varsayılan metin dili artık `tr` sözlüğüdür (`useDsMessages`). İngilizce sitede uygulamayı
>       `<DsLocaleProvider locale="en">` ile sarın; aksi halde `Dialog`/`Sheet`/`ResponsiveDialog` kapat düğmesi
>       "Close" yerine "Kapat", `DiffViewer` metinleri "birleşik/eklendi" (diakritikli), `LanguageSelector` başlığı
>       "Dil seçin", `NoticeStack` bölgesi "Bildirimler" okunur. Açık prop'lar (`closeLabel`, `labels`, `label` …) önceliklidir.
> - [ ] `OptionForm`: `values` → `value` (ya da kontrolsüz `defaultValue`), `onValuesChange(next, name)` →
>       `onValueChange(next, name)`. `labels` artık isteğe bağlı (sözlük: `m.optionForm`, `m.quantity`).
> - [ ] `TextWorkspace` `labels`, `SplitWorkspace` `tabLabels`/`handleLabel` isteğe bağlı oldu (sözlükten gelir);
>       `TextWorkspace` `downloadFileName` varsayılanı tr'de `cikti.txt`, en'de `output.txt`.
> - [ ] `SegmentedControl` (OptionForm enum'u) `role="radiogroup"` + `radio`/`aria-checked`'tir; testlerde
>       `getByRole("group")`/`button`+`aria-pressed` yerine `radiogroup`/`radio` sorgulayın.
> - [ ] `ResultState` → `StateView size="inline" tone="…"` (`tone="error"` → `"destructive"`); 0.2.1'deki
>       `toneLabel` StateView'a taşındı. `BottomSheetDraggable` → `Drawer snapPoints` + `DrawerContent variant="sheet"`
>       (kapat düğmesi aynı `touch-hitbox` hedefiyle).
> - [ ] `useHotkey`: davranış upstream ile aynı (`window`, `allowInInputs`, `mod+…` yazı alanında da çalışır);
>       ek olarak harf kısayollarında Shift birebir eşleşir (`mod+k`, Ctrl+Shift+K ile tetiklenmez) ve
>       `event`/`platform` seçenekleri, `matchesHotkey`/`isEditableTarget`/`detectHotkeyPlatform` yardımcıları var.
> - [ ] `NoticeStack` yuvası `z-50` yerine `z-sticky` katmanındadır (modal örtüsünün altında).
> - [ ] Görsel: textmanipulator light `chart4` `#F59E0B` → `#CE8509` (grafik rengi ≥ 3:1 kontrast testi).
>       `DiffViewer` görünüm rozeti `text-xs` (0.3.0'daki upstream değişikliği korundu).

İlgili dokümanlar: [`api-sozlesmesi.md`](api-sozlesmesi.md) (prop sözleşmesi v2),
[`kullanim-kurallari.md`](kullanim-kurallari.md) (hangi bileşen ne zaman), [`kurulum.md`](kurulum.md).

## Özet

| Alan | Ne değişti | Kırıcı mı? |
|---|---|---|
| Token'lar (Faz 1) | Türetilmiş semantik renkler, motion/z/elevation/opacity ölçekleri, DTCG çıktısı. `scales.shadows` kaldırıldı. | Yalnız `scales.shadows` |
| API sözleşmesi (Faz 2) | `size="default"` → `md`, `onChange` → `onValueChange`, `error`/`danger` → `destructive`, controlled/uncontrolled, z-index katmanları | **Evet** |
| Birleştirme (Faz 3) | 17 web bileşeni silindi → `Meter`, `Stat`, `DataTable`, `StateView`, `Alert`, `Drawer snapPoints`, `Steps` | **Evet** |
| Paket yapısı (Faz 4) | Alan alt girişleri, `Form` yalnız `/form`'da, isteğe bağlı peer'lar, `next-themes` kaldırıldı, `styles.layered.css`, `Icon`, `DsLocaleProvider`, `tr` metin düzeltmeleri | **Evet** (`/form`, metinler) |
| Yeni bileşenler (Faz 5a–5e) | Grafik primitive'leri, sheet desenleri, çekim/görsel, AI, monetizasyon, sync, planlama, etiket/kanban, temel bileşenler, navigasyon | Eklemeli. Grafik rolü `img` → `figure` ve sekme durağı test kırar. |
| Native parity (Faz 5f) | Carousel, Steps, Tag, Tooltip, WeekCalendar, iskelet şablonları, tema köprüsü | `Calendar` `onChange` → `onValueChange` |

## Kırıcı değişiklikler — kontrol listesi

Ayrıntı ve örnek kod her maddenin bağlantılı faz bölümündedir.

### Token'lar ([Faz 1](#faz-1--tokens))
- [ ] `scales.shadows` → `scales.elevation[n].web` (Tailwind `shadow-*` sınıfları aynı).
- [ ] Görsel: light temalarda bazı grafik renkleri 3:1 için koyulaştı (deploylens chart4; dolap chart2/4/5;
      glowscan chart2–5; fisly chart1/3). Ekran görüntüsü testlerini güncelleyin.

### API yeniden adlandırmaları ([Faz 2](#faz-2--api-sözleşmesi-docsapi-sozlesmesimd), [Faz 3](#faz-3--segment--drawer--alert--notification))
- [ ] `size="default"` → `size="md"`: Button / `buttonVariants`, Toggle, ToggleGroup, ActionButton, ExportShareMenu
      `triggerSize`, SidebarMenuButton, NumberField, ShareButtons, BackToTop, WelcomeModal.
- [ ] `onChange` → `onValueChange`: OtpVerification, ReactionBar, LocationPicker, NumericKeypad, TimePicker, DatePicker (web).
- [ ] ColorSwatches: `selected` → `value`, `onToggle(value)` → `onValueChange(values: string[])`.
- [ ] Ton adları: `error` / `danger` → `destructive`. SettingsRow ikon tonu `danger` → `destructive`, `default` → `neutral`.
- [ ] `Alert variant="…"` → `Alert tone="…"` (varsayılan `neutral`).
- [ ] `NotificationCenterPanelItem.tone`: `"default"` → `"neutral"`.
- [ ] Tip/yardımcı adları: `KpiTrend`/`KpiDelta` → `StatTrend`/`StatDelta`; `DataTableAdvancedColumn`/`Sort` ve
      `ResponsiveTableColumn`/`Align` → `DataTableColumn`/`DataTableSort`/`DataTableAlign`; `ResultStateTone` →
      `StateViewTone`; `ErrorPageStateVariant` → `StateViewPagePreset`; `errorPageStateIllustration` →
      `stateViewIllustrationVariants`; `bottomSheetDraggableVariants` kaldırıldı (`DrawerContent surface`);
      `alertCalloutVariants` artık `ui/alert`'ten.

### Silinen / birleştirilen web bileşenleri ([Faz 3](#faz-3--meter--stat))

| Silindi | Yerine |
|---|---|
| `MetricBar`, `ProgressRing`, `StatRing`, `QuotaMeter`, `BudgetBar`, `BudgetRing` | `Meter` (`shape`, `variant`, `appearance`, `thresholds={USAGE_THRESHOLDS}`) |
| `StatCard`, `KpiTile` | `Stat`, `Stat variant="hero"` |
| `DataTableAdvanced`, `ResponsiveTable` | `DataTable variant="advanced"`, `DataTable mobileLayout="cards"` |
| `EmptyState`, `ResultState`, `ErrorPageState` | `StateView` (`size="inline" \| "page"`, `preset`) |
| `AlertCallout`, `AnnouncementBar`, `PromoBanner` | `Alert appearance="callout" \| "banner"` |
| `BottomSheetDraggable` | `Drawer snapPoints` + `DrawerContent variant="sheet"` |

- [ ] Meter prop eşlemesi: `displayValue` → `valueLabel`; halkada `size` → `diameter`, merkez `label` → `valueLabel`
      (`label` artık erişilebilir ad); StatRing `caption` → `label`; `formatValue` → `format`; `used`/`spent` + `limit` →
      `value` + `max`; `actionOnWarningOnly` → `actionOnAlert`.
- [ ] Kapatılabilir banner artık `dismissible` ister (`onDismiss` tek başına yetmez).
- [ ] Drawer snap: `snapIndex`/`onSnapIndexChange` → `activeSnapPoint`/`setActiveSnapPoint` (indeks değil değer).
- [ ] DataTable: `ref` ve `className` artık kök `<div>`'e gider (eskiden `<table>`).
- RN'deki `MetricBar`, `StatCard`, `BudgetBar`, `EmptyState` vb. **silinmedi**; değişiklik yalnız web paketindedir.

### Giriş noktaları ve bağımlılıklar ([Faz 4](#faz-4--paket-yapısı))
- [ ] `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`, `useFormField`,
      `useForm`, `useFormContext`, `useWatch`, `useFieldArray`, `Controller`, `SubmitHandler`, `UseFormReturn`,
      `zodResolver` → **yalnız** `@wowsyler/ds-ui/form`.
- [ ] `/form` kullanıyorsanız peer'ları kurun: `pnpm add react-hook-form @hookform/resolvers zod`
      (`^7.55` · `^5` · `^3.25 || ^4`).
- [ ] `next-themes` artık bağımlılık değil. `Toaster` temayı `theme` prop'u → `DsThemeProvider` → `<html>` sınıfından okur.
      Sınıf dışı next-themes ayarında `<Toaster theme={resolvedTheme} />` verin.
- [ ] `tailwindcss` peer aralığı `^3.4.0 || ^4.0.0` (isteğe bağlı).
- Önerilen (kırıcı değil): alan bileşenlerini `/charts`, `/commerce`, `/marketing`, `/iconic`, `/devtools`,
  `/wellness`, `/finance` girişlerinden alın. Kök barrel 1.0'da daralacak. Tailwind v4'te `styles.layered.css`.

### Erişilebilirlik ve test sorguları
- [ ] Meter: `getByRole("progressbar")` → `getByRole("meter")`. `aria-valuemax` gerçek `max`.
- [ ] SegmentedControl ve PeriodSwitcher: `group` + `aria-pressed` → `radiogroup` + `radio`/`aria-checked`.
- [ ] Grafikler: kök `role="img"` → `role="figure"`. `tooltip` açık grafikler yeni bir sekme durağı kazanır
      (`tooltip={false}` ile kapatılır). Tüm grafiklerde (sparkline/uptime hariç) sr-only veri tablosu var.
- [ ] Badge `<span>` render eder ve ref alır.
- [ ] Overlay z-index'leri: modal 300, popover 400, toast 500 (Sonner'ın 999999999 değeri yerine), tooltip 600.
- [ ] PricingTable kaydırma kabı yeni bir Tab durağıdır.
- [ ] **Görünür/erişilebilir metin değişiklikleri** (`tr` sözlüğü, [Faz 4](#faz-4--tr-sözlüğü-düzeltmeleri-görünürerişilebilir-metin-değişikliği)):
      "Close" → "Kapat", "Previous/Next" → "Önceki/Sonraki", "breadcrumb" → "İçerik yolu", "Toggle Sidebar" →
      "Kenar çubuğunu aç/kapat", "Tarih secin" → "Tarih seçin", "Kopyalandi" → "Kopyalandı" … Bu adlarla sorgulayan
      testleri güncelleyin. Faz 4 "i18n" bölümündeki "Davranış değişikliği yok" maddesi i18n altyapısının ilk adımını anlatır; ardından
      gelen düzeltme adımı metinleri **değiştirmiştir**. Eski metin gerekiyorsa `DsLocaleProvider messages` ile ezin.
- [ ] DataTable varsayılan boş metni "Kayıt bulunamadı" (eski DataTableAdvanced "Kayit bulunamadi"). Bütçe halkası "asildi" → "aşıldı".

### React Native ([Faz 5a](#faz-5a--native-toast--sheet--grafik), [Faz 5f](#faz-5f--native-parity))
- [ ] `Calendar`: `onChange` → `onValueChange` (`defaultValue` eklendi). `DatePicker` API'si değişmedi.
- [ ] `DsLocaleProvider locale="en"` altında `Calendar` ve `DatePicker` ay/gün adları İngilizce gösterilir (önceden hep Türkçe).
- [ ] `chartColors()` 8 renk döndürür: 6+ serili grafiklerde renkler değişir (1–5 aynı).
- Yeni bağımlılık yok (reanimated / gesture-handler / expo-haptics gerekmez).

### Greetside için kısa yol
Greetside yalnızca Button/Card/Label/Input/Textarea/Badge/`cn` ve marketing bileşenlerini kullanır. İlgili maddeler:
`size="default"` → `md`, Badge `<span>`, marketing bileşenlerini `@wowsyler/ds-ui/marketing`'ten almak (öneri) ve
elle CSS sarmalama yerine `styles.layered.css`. Faz 7 entegrasyon planına bakın.

---

# Faz bazında ayrıntılar

Aşağıdaki bölümler faz sırasıyla korunmuştur (yalnızca 5a–5d sırası düzeltildi, içerik değişmedi).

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

## Faz 5a — Grafik ve sheet

Web (`@wowsyler/ds-ui`). Mevcut grafiklerin görseli değişmedi (renk, boyut, gradyan,
yarıçap aynı); değişiklikler yapısal/erişilebilirlik ve yeni opt-in API'lerdir.

### Yeni API — grafik primitive'leri (`@wowsyler/ds-ui/charts` + kök)

- **Ölçek** (`src/lib/chart-scale.ts`, `chart-primitives` üzerinden export): `linearScale(domain, range)`
  (+ `invert`), `linearTicks(start, end, count)`, `niceCeil(v)`, `niceTicks(min, max, count)`,
  `bandScale(count, { start, step | width, fraction })`, `extent(values)`.
- **Renk:** `ChartColorIndex` artık `1–8` (`chart6–8` token'ları); `chartColor(i)` → `hsl(var(--chartN))`,
  `chartBgClass(i)` → `bg-chart-N`, `resolveChartColorIndex` (varsayılan döngü yine 1–5),
  `CHART_GRID_COLOR` (`--chart-grid`), `CHART_AXIS_COLOR` (`--chart-axis`).
- **`ChartGrid`** (SVG yatay/dikey kılavuz), **`ChartAxis`** (SVG `left`/`bottom` tik etiketleri),
  **`ChartLegend`** (`variant="inline" | "list"`, list'te değer sütunu).
- **`ChartTooltip`** — `x`/`y` (kapsayıcıya göre %), `title`, `items[{ label, value, colorIndex }]`,
  `placement="auto" | "top" | "bottom"`, `logical` (RTL'de aynalanan HTML grafikler). Token'lar:
  `bg-popover`, `z-tooltip`, `text-xs`/`text-2xs`; kenara yakınken içeri döner (taşmaz),
  `pointer-events-none`, `motion-safe` giriş animasyonu.
- **`useChartInteraction({ count, enabled, mirrorInRtl, onActiveIndexChange })`** +
  **`ChartInteractionArea`** — tek sekme durağı (`role="group"`), ← → ↑ ↓ / Home / End ile gezinme,
  Esc kapatır, fare ile üzerine gelme, etkin nokta `aria-live="polite"` ile duyurulur.
- **`ChartDataTable`** — `caption`, `rowHeader`, `columns`, `rows[{ label, values }]`; varsayılan `sr-only`,
  `visible` ile görünür tablo.
- Grafiklerdeki ölçek/tik, ızgara, eksen, lejand ve renk haritası tekrarları bu primitive'lere taşındı
  (line, area, bar, grouped-bar, stacked-bar, scatter, donut, pie, candlestick, radar, waterfall,
  bullet, funnel, gauge, heat-calendar). Izgara/eksen renkleri `--border`/`--muted-foreground` yerine
  aynı değerli `--chart-grid`/`--chart-axis` token'larından gelir.

### Yeni prop — `tooltip` (varsayılan `true`)

`LineChart`, `AreaChart`, `BarChart`, `GroupedBarChart`, `StackedBarChart`, `ScatterPlot`,
`DonutChart`, `PieChart`. `LineChart` ayrıca `labels?: string[]` alır (ipucu/tablo x etiketi).

### Davranış değişiklikleri

- **Rol:** grafik kökleri `role="img"` yerine **`role="figure"`** (aynı `aria-label` özeti). `role="img"`
  çocukları sunumsal yaptığı için veri tablosu ve odaklanabilir alan onun içinde kullanılamaz.
  `getByRole("img")` ile grafik arayan testleri `getByRole("figure")` olarak güncelleyin.
  (`HeatCalendar` iç ızgarasındaki `role="img"` ve `Sparkline`/`UptimeBars` değişmedi.)
- **Sekme durağı:** `tooltip` açık grafikler **bir sekme durağı** kazanır (çizim alanı, `role="group"`,
  odakta ilk/son noktanın ipucu açılır). İstemiyorsanız `tooltip={false}`.
- **Veri tablosu:** sparkline ve uptime-bars dışındaki tüm grafikler sr-only `<table>` içerir.
- **GroupedBarChart:** `tooltip` açıkken çubuklardaki yerel SVG `<title>` ipuçları çizilmez
  (çift ipucu olmasın); `tooltip={false}` ile eski davranış.
- Etkileşim sırasında etkin olmayan çubuk/dilimler hafifçe soluklaşır, çizgi/alan grafiklerinde
  dikey kılavuz + vurgulu nokta görünür (yalnız hover/odakta).

### Yeni API — sheet desenleri (kök)

Ortak `presentation?: "auto" | "sheet" | "dialog"` (varsayılan `auto` = `useIsMobile`; `sheet` = alttan
`Drawer variant="sheet"`), `open` + `defaultOpen` + `onOpenChange`, `trigger` (asChild).

- **`ActionSheet`** — `actions[{ key, label, description?, icon?, tone?: "neutral" | "destructive",
  disabled?, onSelect? }]`, `onAction(key)`, `title`/`description`, `showCancel`, `cancelLabel`.
  Seçim eylemi çalıştırır ve kapatır. **Masaüstü: `Dialog`** (capa gerektirmeyen, kontrollü açılan
  kullanım için; capalı menü gerekiyorsa `ResponsiveMenu`).
- **`FilterSheet`** — başlık + aktif filtre rozeti (`activeCount`), kaydırılabilir gövde (children;
  `FilterPanel hideActions` doğrudan konabilir), "Temizle" (`onClear`, açık kalır) / "Uygula"
  (`onApply`, `closeOnApply`). Masaüstü: sağdan `Sheet`.
- **`ConfirmSheet`** — `title`, `description`, `confirmLabel`, `cancelLabel`,
  `tone="primary" | "destructive"`, `onConfirm` (Promise ise bitene kadar düğmeler pasif ve açık),
  `onCancel` (vazgeç / Esc / dışarı). Masaüstü: `AlertDialog`.
- Yardımcı: `useSheetPresentation(presentation)`, tip `SheetPresentation`.

### i18n

Yeni anahtar grupları (web, `tr` + `en`): `chart` (tablo başlığı, sütun adları, nokta etiketi,
etkileşim alanı adı), `actionSheet`, `filterSheet` (`active(n)`), `confirmSheet`. Mevcut grafik
özet (`aria-label`) metinleri birebir korunmuştur.

## Faz 5a — Native toast / sheet / grafik

`@wowsyler/ds-ui-native` — yeni bağımlılık **yok** (reanimated / gesture-handler / expo-haptics gerekmez):
hareketler RN `Animated` + `PanResponder` (mümkün olan yerde `useNativeDriver`), güvenli alan mevcut
`react-native-safe-area-context` peer'ından.

### Haptik adaptörü
```tsx
import * as Haptics from "expo-haptics";
import { setHapticsAdapter /* ya da <HapticsProvider adapter={…}> */ } from "@wowsyler/ds-ui-native";
setHapticsAdapter({
  selection: () => Haptics.selectionAsync(),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
});
```
Varsayılan no-op. `HapticsProvider` globalden önce gelir; `useHaptics()` → `trigger(kind)`. Kullananlar: toast
(ton → success/warning/error), ActionSheet (selection), sheet snap değişimi (selection), ConfirmSheet.

### Toast kuyruğu
```tsx
<ToastProvider max={3} position="bottom">…</ToastProvider>
const { toast, dismiss } = useToast();   // abone olmaz; kuyruk durumu: useToastState()
const id = toast({ title: "Fiş silindi", tone: "neutral", action: { label: m.toast.undo, onPress: restore } });
toast.success("Kaydedildi"); toast.error({ title: "Ödeme başarısız", description: "…" }); toast.warning(…); toast.info(…);
dismiss(id); dismiss(); // hepsi
```
- `tone`: `neutral · primary · success · warning · destructive · info` (`toast.error` = `destructive`).
- Süre: varsayılan 4000 ms, eylemliyse 6000 ms; `duration: 0` / `Infinity` → kalıcı. Süre yalnızca toast
  görünürken işler; kaydırma sürerken durur. Aynı `id` ile çağrı toast'u günceller (Yükleniyor → Kaydedildi).
- FIFO kuyruk: en fazla `max` görünür (yığın), fazlası sırada (`state.queued`). Yatay kaydırma ile kapanır
  (`swipeToDismiss`). Kenar boşluğu güvenli alanı içerir. destructive/warning `aria-live="assertive"`, diğerleri polite.
  Hareketi azalt açıkken animasyon yok. iOS'ta ayrıca `AccessibilityInfo.announceForAccessibility` ile duyurulur.
- Mantık saf store'dadır: `createToastStore({ max, duration, actionDuration, exitDuration })` (test/uygulama dışı
  tetikleme için `ToastProvider store={…}`).
- Mevcut `Toast` aynen çalışır; yeni opsiyonel prop'lar: `tone` (variant'ı ezer), `action`, `closeLabel`
  (varsayılan sözlükten "Kapat"). Görünüm değişmedi (kart `internal/ToastCard`'a taşındı).
- Not: RN `Modal` ayrı pencere açar; açık bir Sheet'in üstünde toast için Sheet içine ikinci bir `ToastProvider` koyun.

### Sheet snap noktaları
```tsx
<Sheet visible onClose={close} title="İşlemler" snapPoints={["40%", "90%"]}
       defaultSnapPoint={0} /* ya da snapPoint={i} */ onSnapPointChange={setI} />
```
- `snapPoints` (artan; `"%"` ya da px) verilince panel tutamaç + başlık alanından sürüklenir, en yakın snap'e oturur
  (hız projeksiyonlu), en küçük snap'in yarısının altına sürükleme/fırlatma kapatır (`dragToDismiss`, `dismissable` ile).
  Tutamaç erişilebilir düğmedir ("Sayfa boyutunu değiştir" — basınca sıradaki snap).
- `avoidKeyboard` (snapPoints varsa varsayılan true) KeyboardAvoidingView ile sarar. Panel `aria-modal` +
  `accessibilityViewIsModal`. Yeni: `headerRight`, `flush`.
- **`snapPoints` verilmezse davranış ve görünüm birebir eski** (Select/ConfirmDialog/DatePicker etkilenmez).
  Tablette (`center`) snap yok sayılır. Alt snap'te içerik görünür yüksekliğe sığacak şekilde alttan boşluk alır.

### Sheet desenleri
- `ActionSheet` — `actions: { label, onPress, icon? (düğüm ya da Icon adı), description?, destructive?, disabled? }[]`,
  `title`, `message`, `cancelLabel`, `showCancel`. Basınca önce `onClose`, sonra eylem.
- `FilterSheet` — başlık (+ etkin sayı rozeti), kaydırılabilir gövde, alt bilgi: `onClear` (etkin yokken pasif) /
  `onApply` ("Uygula (n)"); `snapPoints` destekler.
- `ConfirmSheet` — `ConfirmDialog` ile aynı API, varsayılan `presentation="sheet"`, metinler sözlükten.

### Grafik etkileşimi (`@wowsyler/ds-ui-native/charts`)
- `BarChart`, `LineChart`, `DonutChart`, `HorizontalBarChart`: `onSelect(index | null, datum | null)`,
  `selectedIndex` / `defaultSelectedIndex`, `interactive`, `showTooltip` (Bar/Line), `accessibilityHint`.
  Etkileşim **opt-in**: bu prop'lar yoksa çıktı eskisiyle aynı (`role="img"` özet).
- Etkileşimliyken kap `role="group"` (özet etiketiyle), her çubuk/nokta/lejant satırı etiketli toggle düğme
  (`aria-pressed`); dokunma seçer, tekrar dokunma kaldırır; Bar/Line'da yatay sürükleme ile seçim. Seçimde
  `ChartTooltip` balonu (Bar/Line), donut'ta diğer dilimler soluklaşır ve merkez seçili dilimi okur.
- Yeni `HorizontalBarChart` (kategori dağılımı): değer + yüzde, `sort="desc"`, `maxItems` + `otherLabel`
  ("Diğer" toplaması), `scale="max" | "total"`, satır ikonları. Yardımcılar: `prepareBreakdown`, `bandIndex`,
  `nearestIndex`, `sliceAt`. `ChartTooltip` dışa aktarıldı. `ProgressRing`'e `accessibilityHint` eklendi.
- `Sparkline` zaten vardı (LineChart.tsx); yalnızca varsayılan etiketi sözlüğe taşındı.
- **Palet:** `chartColors()` artık chart1–chart8 (8 renk). 1–5 seri görünümü aynı; 6+ seride renkler eskiden
  chart1'den tekrar ediyordu, artık chart6–8 kullanılır.

### Performans
- `Select` seçenek listesi `FlatList` (sanallaştırılmış; görünüm aynı). `CategoryPicker` yeni `listHeight` verilince
  kendi içinde kayan `FlatList` ızgarası olur (verilmezse eski düz ızgara — ScrollView içinde iç içe sanal liste uyarısı yok).
- `ListRow` ve `TransactionRow` `React.memo` (FlatList satırlarında `onPress`'i `useCallback` ile sabitleyin).

### i18n (tr + en)
Yeni anahtarlar: `toast.{close,undo}`, `sheet.resize`, `actionSheet.cancel`,
`filterSheet.{title,clear,apply,applyCount(n),activeCount(n)}`, `confirmSheet.{confirm,cancel}`,
`chart.{bar,line,donut,breakdown,sparkline,selectHint,other}`. Grafiklerin varsayılan erişilebilir etiketleri
(Çubuk grafik / Çizgi grafik / Dağılım grafiği / Trend) artık sözlükten — `tr` metinleri aynı.

## Faz 5b — Çekim ve görsel araçları

Yeni, genel (alan bağımsız) bileşenler — web'de **kök barrel**, RN'de `src/index.ts`.
Hiçbiri kameraya bağımlı değildir: `expo-camera` / `<video>` önizlemesini uygulama
`children` olarak verir; DS piksel işlemez (kırpma/döndürme yalnızca geometri döndürür).

| Bileşen | Web | RN | Not |
|---|---|---|---|
| `CaptureFrame` | ✓ (`CameraControls` ile kompozisyon) | ✓ (yeni kontrol çubuğu) | `variant` face/document/product, `status` idle/aligning/ready/capturing/error, `warnings`, `scanBeam`, `documentAspect` a4/receipt/card/sayı |
| `ImageViewer` | ✓ tekerlek, sıkıştırma, çift tık, +/−, klavye | ✓ PanResponder sıkıştırma + çift dokunma + pan | `zoom` + `defaultZoom` + `onZoomChange` |
| `CropRotateEditor` | ✓ pointer + klavye | ✓ PanResponder + erişilebilirlik eylemleri (+ rn-web'de oklar) | `value` = `{ crop: {x,y,width,height} (0–1), rotation }` |
| `PhotoStrip` | ✓ | ✓ (FlatList horizontal) | `value` dizisi; ekle / kaldır / öne-arkaya taşı / kapak / `max` |
| `Image` | ✓ (`src`, iskelet, hata yedeği, `aspectRatio`) | ✓ (`source`, `placeholderColor`, hata yedeği) | durum `onStatusChange` |

### Kararlar

- **FaceScanOverlay korunur, CaptureFrame onu sarmaz.** Durum enum'ları farklı
  (`scanning/success` ↔ `capturing/ready`) ve iki canlı bölge oluşurdu. Yeni yüz
  taraması akışlarında `CaptureFrame variant="face"` önerilir; FaceScanOverlay görseli değişmedi.
- **CameraControls olduğu gibi kullanılır** (`CaptureFrame` deklanşör/flaş/çevir/galeri
  çubuğu). Görseli değişmedi. Not: CameraControls'ün flaş/zamanlayıcı etiketleri hâlâ sabit
  Türkçe; i18n geçişi ayrı iş.
- **LightboxViewer + ImageViewer:** Lightbox'a isteğe bağlı `viewer` prop'u eklendi
  (varsayılan `false` → mevcut tıkla-zoom davranışı ve görsel birebir aynı). `viewer`
  açıkken ana görsel `ImageViewer` ile çizilir; +/− kısayolları kademeli zoom yapar,
  oklar yakın değilken görsel değiştirir, yakınken görüntüleyici odaklıysa kaydırır.
- **Kırpma koordinatları DÖNDÜRÜLMÜŞ görsele göredir.** Uygulama önce `rotation` kadar
  döndürür, sonra `crop`'u uygular. 90° döndürmede kırpma dikdörtgeni de dönüştürülür
  (saat yönü: `(x, y, w, h) → (1 − y − h, x, h, w)`).
- **Oran kilidi piksel cinsindendir:** normalize koordinatlarda doğru kare için görselin
  doğal oranı gerekir — `imageAspectRatio` verin (yoksa yüklenince ölçülür, ölçülemezse 1).
- **Belge ön ayarları:** A4 = 210 × 297, kart = ISO/IEC 7810 ID-1 (85.6 × 53.98, yatay),
  fiş için standart yok → 80 × 200 varsayılan; özel oran için sayı verin.
- **RN'de react-native-svg kullanılmadı** (kök giriş isteğe bağlı peer'a bağımlı olmamalı):
  oval kılavuz daire + `scaleY`, kılavuz dışı karartma kalın kenarlıklı View ile çizilir.
- **RN ikonları:** düğmeler `IconProvider` adlarını kullanır (`flash`, `flash-off`,
  `switch-camera`, `images`, `image-off`, `image-plus`, `plus`, `minus`, `rotate-ccw`,
  `rotate-ccw-square`, `rotate-cw-square`); sağlayıcı yoksa metin glifine düşer.
- **RN `Image` adı** `react-native`'in `Image`'ı ile çakışabilir:
  `import { Image as DsImage } from "@wowsyler/ds-ui-native"`.
- **Erişilebilirlik:** CaptureFrame yönlendirme + uyarıları tek `role="status"` bölgesinden
  duyurur (hata durumunda `assertive`); RN'de ayrıca Android live region ve iOS
  `announceForAccessibility`. Tarama ışını web'de `motion-reduce:hidden`, RN'de
  `useReducedMotion` açıkken hiç çizilmez.
- **i18n:** yeni anahtar grupları `captureFrame`, `imageViewer`, `cropRotateEditor`,
  `photoStrip`, `image` (web + RN, `tr` ve `en`).

## Faz 5c — AI, monetizasyon, sync

Tümü genel bileşenlerdir: web'de **kök barrel** (`@wowsyler/ds-ui`), RN'de `@wowsyler/ds-ui-native`.
Mevcut bileşenlerin görünümü değişmedi. Yeni metinler `tr` + `en` sözlüklerinde: `aiBadge`, `insightCard`,
`confidenceHint`, `paywall`, `trialBanner`, `quotaBadge`, `lockedOverlay`, `offlineBanner`, `syncBadge`,
`queueStatus` (parametreli: `confidenceHint.value(n)`, `trialBanner.daysLeft(n)`, `quotaBadge.usage(used, limit)`,
`syncBadge.pending(n)`, `queueStatus.pending/syncing/failed(n)`).

### AI sonuç kalıpları (InspectRelease, Fisly, Dolap, NovaDermIQ)

- **`AiBadge`** — `variant="subtle" | "solid"`, `size="sm" | "md"`, `label`, `description` (ekran okuyucu metni,
  varsayılan "Yapay zekâ ile oluşturuldu"), `hideIcon`.
- **`InsightCard`** — `title`, `summary`, `verdict={{ label, tone }}` (sınıflandırma çipi), `confidence` (0–1; `Meter`,
  ton `confidenceLevel` ile), `riskScore` (0–100; ton `riskThresholds`, varsayılan `RISK_THRESHOLDS` =
  `{ warning: 0.33, destructive: 0.67 }` — Meter `meterLevel` kuralı), `reasons[]`, `actions` ya da
  `onAccept`/`onReject` (+ etiketler), `disclosure` (varsayılan "AI ile oluşturuldu…", `false` gizler),
  `loading` (iskelet + `aria-busy`), `streaming` (imleç, aksiyonlar pasif). Kök `<article>`.
- **`ConfidenceHint`** — alanı sarar: `confidence` (0–1) ya da `level="high" | "medium" | "low"`, `thresholds`
  (varsayılan `CONFIDENCE_THRESHOLDS` = `{ high: 0.85, medium: 0.6 }`; `>=` karşılaştırma), `description`,
  `showValue`, `showWhenHigh`, `verified`, `onVerify` ("Doğrula"). Web'de açıklama görünür metindir ve tek öğe
  çocuğa `aria-describedby` ile bağlanır (tooltip kullanılmaz — dokunmatikte de erişilebilir).
  Yardımcılar: `confidenceLevel(value, thresholds?)`, `confidenceTone(level)`.

### Monetizasyon kiti (5 uygulama)

- **`Paywall`** — `title`, `description`, `hero`, `features[]` (onay ikonlu), `plans[]` (`PlanOptionGroup`),
  `value`/`defaultValue`/`onValueChange` (varsayılan: ilk etkin plan), `ctaLabel`, `onSubscribe(plan)`, `loading`,
  `trialNote`, `onRestore` ("Satın alımları geri yükle"), `legal` (koşullar/gizlilik slotu), `onClose`,
  `children` (ör. `PlanCard` ızgarası). RN: gövde kayar, CTA alt bölümde sabit; `fill` ile tam ekran, `Sheet`
  içinde de kullanılabilir.
- **`PlanOptionGroup`** — kompakt seçilebilir plan listesi: `options[{ value, name, price, period?, description?,
  badge?, disabled? }]`, `value`/`defaultValue`/`onValueChange`, `size`, `disabled`. Web: WAI-ARIA radio grubu
  (roving tabindex, ok tuşları — RTL'de ters —, Home/End, devre dışı atlanır). RN: seçimde haptik `selection`.
- **`TrialBanner`** — `daysLeft`, `thresholds` (varsayılan `TRIAL_THRESHOLDS` = `{ warning: 3, destructive: 1 }`),
  `tone` (ezme), `onCtaClick` (RN `onCtaPress`) + `ctaLabel` ya da `action`. Ton: `> warning` info,
  `<= warning` warning, `<= destructive` / bitti destructive (`trialTone`). Web: `Alert appearance="banner"`
  (ya da `"callout"`) üzerine, rol varsayılan `status`; RN: `Banner` üzerine.
- **`QuotaBadge`** — `used`, `limit`, `thresholds` (varsayılan `USAGE_THRESHOLDS`: oran > 0.8 warning, >= 1 destructive),
  `tone`, `label`, `icon` (web), `size`, `format`. Ekran okuyucu: "5 hakkın 3 tanesi kullanıldı" (+ "Kota doldu").
  Yardımcı: `quotaLevel(used, limit, thresholds?)`.
- **`LockedOverlay`** — `locked` (varsayılan true), `title`, `description`, `onUnlock` + `ctaLabel` ya da `action`,
  `icon`, `blur="sm" | "md" | "lg"` (web). Kilitliyken içerik `inert` + `aria-hidden` (RN: `aria-hidden` +
  `importantForAccessibility="no-hide-descendants"` + `pointerEvents: "none"`, bulanıklık yerine soluklaştırma
  ve yarı saydam örtü); CTA içerik alt ağacının dışında kalır.

### Sync / çevrimdışı (Dolap, Fisly)

- **`OfflineBanner`** — `status="offline" | "reconnecting" | "online"`, `autoHideDelay` (ms, varsayılan 3000),
  `onHide`, `onRetry`. Yalnızca offline/reconnecting → online geçişinde "Tekrar çevrimiçisiniz" gösterilir ve
  süre sonunda gizlenir. Kibar canlı bölge her zaman bağlıdır. Web'de yeni; **RN'de mevcut `OfflineBanner`
  genişletildi**: `status` verilmezse eski `visible` davranışı birebir korunur (aynı uyarı şeridi; varsayılan
  metinler artık `m.offlineBanner.offlineTitle/offlineMessage`, Türkçe metinler aynı).
- **`SyncBadge`** — `status="synced" | "syncing" | "pending" | "error"` (durum enum'u, tone değil), `pendingCount`,
  `onRetry` (+ `retryLabel`), `label`, `size`.
- **`QueueStatus`** — `items[{ id, label, description?, status: "pending" | "syncing" | "error", error? }]`,
  `onRetry(id)` (hatalı öğeler), `onDiscard(id)` (eşitlenmekte olmayan öğeler), `onRetryAll`, `title` (`null`
  gizler), `emptyLabel`. Özet sayılar canlı bölgede. Yardımcı: `queueCounts(items)`.

## Faz 5d — Planlama bileşenleri

Yeni, **geriye dönük uyumlu** eklemeler (kök barrel, `@wowsyler/ds-ui`). Mevcut `WeekCalendar`
(salt okunur) ve `TimeSlotGrid` değişmedi; düzenlenebilir planlayıcı için `Scheduler`'a geçin.
Sürükle-bırak yeni bağımlılık olmadan işaretçi olayları + klavye ile yapılır.

### Yeni API

- **`Scheduler`** — gün / hafta planlayıcı. `view`/`defaultView`/`onViewChange` (`"day" | "week"`,
  `views` ile kısıtlanır), `date`/`defaultDate`/`onDateChange`, hafta görünümünde tek kaynak için
  `resourceId`/`defaultResourceId`/`onResourceIdChange`. Gün görünümünde `resources` sütunları
  (personel/oda/masa), hafta görünümünde 7 gün. `startHour`, `endHour`, `slotMinutes`, `slotHeight`,
  `weekStartsOn` (varsayılan 1), `businessHours` (+ kaynak bazında `resource.businessHours`) dışı gölgelenir,
  `now` + `showNowIndicator`. Etkinlik: `{ id, resourceId?, start, end, title, tone?, status?, editable? }`;
  çakışanlar yan yana şeritlere dizilir.
  - **`onEventChange({ event, start, end, resourceId, kind: "move" | "resize", source })`** — işaretçiyle
    sürükle-taşı / alt kenardan boyutlandır (slot'a yapışır; kaynaklar/günler arası taşıma) ve klavye:
    ↑/↓ taşı, **Shift+↑/↓ süre**, ←/→ komşu gün/kaynak (RTL'de ters), Esc hücreye döner. `events` bir veri
    prop'udur: yeni değeri üst bileşen yazar. `editable` varsayılanı `Boolean(onEventChange)`.
  - **`onSlotSelect({ start, end, resourceId })`** — boş aralık: fareyle tıkla/sürükle, dokunmatikte dokun,
    klavyede Enter (Shift+↑/↓ ile genişlet).
  - `renderEvent(event, { start, end, timeLabel, resource, dragging, compact })`, `onEventClick`,
    **`eventMenuItems(event) → ContextMenuEntry[]`** (sağ tık / Shift+F10; durum eylemleri), `statusLabels`.
  - Erişilebilirlik: `role="grid"` (satır = slot, `rowheader` saat, `columnheader` gün/kaynak), tek sekme
    durağı (roving), etkinlik düğmesi `aria-label` = başlık, gün, saat, kaynak, durum; değişiklikler
    `role="status"` ile duyurulur. Mobil: yatay kaydırma + yapışkan saat sütunu ve başlık.
  - Dokunmatikte etkinlik gövdesi sayfa kaydırmaya bırakılır (taşıma klavye/menü ile); boyutlandırma
    tutamacı dokunmatikte de çalışır.
- **`ResourceTimeline`** — kaynak × gün (Gantt benzeri, otel konaklamaları). `resources`, `items`
  `{ id, resourceId, start, end, title, tone?, status?, editable? }` — **`end` hariç gündür** (çıkış günü);
  `startDate`, `days` (14), `dayWidth`, `laneHeight`, `now`. `onItemChange` (gün/kaynak taşıma, bitiş
  boyutlandırma; saat bileşeni korunur), klavye ←/→ gün, ↑/↓ kaynak, Shift+←/→ bitiş. `onItemClick`,
  `onCellSelect({ resourceId, date })`, `renderItem`, `itemMenuItems`. Bugün sütunu işaretli, kaynak
  sütunu yapışkan, çakışan öğeler alt alta şeritlenir.
- **`MonthCalendar`** — ay ızgarası. Seçim **`value`/`defaultValue`/`onValueChange`** (gün), ay
  `month`/`defaultMonth`/`onMonthChange`; `events` `{ id, date, title, tone? }`, `maxEvents` (3) + "+N daha"
  (`onMoreClick`), mobilde nokta göstergesi; `renderDay(date, { events, selected, today, outside, disabled })`,
  `isDateDisabled`, `fixedWeeks`, `weekStartsOn`. Klavye: ok tuşları, Home/End, PageUp/PageDown (ay),
  Shift+PageUp/PageDown (yıl), Enter/Space. **`onDropItem(date, payload)`** — yerel HTML5 bırakma hedefi;
  kaynak öğeye `monthCalendarDragSource(payload)` yayın (`MONTH_CALENDAR_DRAG_TYPE`, `dropMimeType`).
- **`WeeklyHoursEditor`** — `value`/`defaultValue`/`onValueChange` (`WeeklyHours`), gün başına açık/kapalı
  anahtarı + çoklu aralık (ekle/kaldır, `maxRanges`), "tümüne kopyala", `minuteStep`, `defaultRange`,
  `weekStartsOn`. Doğrulama mesajları alan altında (`aria-invalid` + `aria-describedby`);
  `onValidationChange(issues)` (boş dizi = geçerli).
- **`DateExceptionList`** — `DateException[]` `{ id, start, end?, type: "closed" | "special", ranges?, note? }`
  (`end` dahil). Ekle (DatePicker) / düzenle / kaldır, satır içi form doğrulaması; `generateId`, `minDate`.
- **Saf yardımcılar** (sunucuda da kullanılabilir): `validateWeeklyHours`, `validateTimeRanges`,
  `isWithinHours`, `layoutOverlaps`, `monthMatrix`, `parseTimeOfDay`/`formatTimeOfDay`, `snapMinutes`,
  `minutesOfDay`/`withMinutesOfDay`, `orderedWeekdays`, `weekdayKey`, `DEFAULT_WEEKLY_HOURS`;
  ton yardımcıları `schedulerToneClasses`, `schedulerEventTone`.

### Değer şekli — `WeeklyHours`

```ts
type WeeklyHours = Partial<Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", {
  open: boolean;
  ranges: { start: "HH:mm"; end: "HH:mm" }[]; // bitiş hariç, 24 saat
}>>; // eksik gün = kapalı
```

`WeeklyHoursEditor` çıktısı doğrudan `Scheduler businessHours` / `resource.businessHours` olarak verilebilir.

### i18n

Yeni anahtar grupları (web, `tr` + `en`): `scheduler` (araç çubuğu, görünümler, talimat, duyurular,
`status.*`), `resourceTimeline` (`nights(n)`), `monthCalendar` (`more(n)`, `events(n)`, `dropped`),
`weeklyHours` (gün bazlı alan adları, `errors.*`), `dateExceptions`. Gün/ay adları `Intl.DateTimeFormat`
ile `DsLocaleProvider` dilinden (ya da bileşenin `locale` prop'undan) üretilir.

## Faz 5d — Etiket, sıralama, kanban, çok dilli alan

Tamamen eklemeli; mevcut bileşenlerin görünümü ve API'si değişmedi. Sürükle-bırak bağımlılıksızdır
(`@dnd-kit` eklenmedi): işaretçi olayları + WAI-ARIA klavye deseni; tüm yeni bileşenler **kök barrel**'dadır
(yeni alt giriş yok).

### Web (`@wowsyler/ds-ui`)

- **`TagInput`** — serbest metinli etiket girişi. `value` / `defaultValue` / `onValueChange(string[])`.
  Enter veya `separators` (varsayılan `[",", ";"]`) ekler; boş girişte Backspace son etiketi siler;
  yapıştırılan metin ayırıcı/satır sonlarından bölünür. Tekrarlar Türkçe küçük harf + `ı→i` katlamasıyla
  (`tagKey`) reddedilir; `max`, `validate(tag, current) → boolean | string`, `transform`, `allowCustom`,
  `addOnBlur`, `tagVariant`. `suggestions` verilince iç `<input>` WAI-ARIA **combobox** olur (liste kutusu,
  Yukarı/Aşağı, Enter, Escape, `aria-activedescendant`). Eklemeler/kaldırmalar/hatalar canlı bölgeden duyurulur.
  Yardımcılar: `splitTags(text, separators)`, `tagKey(tag)`.
- **`SavedFilterMenu`** — FilterToolbar'ın yanına konan kayıtlı filtre menüsü (tetik `Button variant="outline"`,
  aynı yükseklik). Popover içinde: ada basmak uygular (`value` / `defaultValue` / `onValueChange(id | null)`,
  `aria-pressed`), yıldız varsayılanı değiştirir (`onDefaultChange(id | null)`), kalem satır içi yeniden
  adlandırır (`onRename`), çöp kutusu siler (`onDelete`), "Mevcut filtreyi kaydet" ad ister (`onSave(name)`,
  `canSave`). Boş ad ve aynı ad reddedilir. `open` / `defaultOpen` / `onOpenChange`, `triggerLabel`, `iconOnly`.
  Satır başına birden çok eylem olduğundan menü rolleri yerine düz düğmeler kullanılır (iç içe etkileşim yok).
- **`SortableList`** — dikey yeniden sıralanabilir liste. `items[{ id, label, content?, disabled? }]`,
  `value` / `defaultValue` / `onValueChange(order: string[])` (yalnız bırakışta ve sıra değiştiyse),
  `renderItem(item, { index, dragging, disabled })`, `handle` (tutamaç görseli yuvası), `disabled`.
  Klavye: tutamaçta Boşluk/Enter tut → Yukarı/Aşağı/Home/End taşı → Boşluk/Enter bırak, Escape iptal, Tab
  bırakır. Her adım `role="status"` canlı bölgesinden duyurulur; tutamaç `aria-roledescription`,
  `aria-describedby` (talimat), tutulunca `aria-pressed`. İşaretçi: fare/kalemle satırdan, dokunmada yalnız
  tutamaçtan (`touch-none`; sayfa kaydırması korunur). Saf yardımcılar: `arrayMove`, `dropIndexFromMidpoints`,
  `resolveOrder`, `isFromNestedInteractive`.
- **`Kanban`** — `columns[{ id, title, limit?, description? }]`, `cards[{ id, label, content?, disabled? }]`,
  `value` / `defaultValue` / `onValueChange(Record<columnId, cardId[]>)`, `onCardMove({ cardId, from, to, index })`,
  `renderCard`, `renderColumnHeader`, kart ekleme yuvası (`renderAddCard` ya da `onAddCard` + `addCardLabel`),
  `enforceLimits`, `handle`. Başlıkta sayaç; `limit` varsa `n/limit` rozeti (sınırda uyarı, aşınca tehlike tonu).
  Klavye: Yukarı/Aşağı sütun içinde, Sol/Sağ sütunlar arası (RTL'de ters); sütun değişince odak tutamaçta
  kalır. Saf yardımcılar: `moveKanbanCard`, `findKanbanCard`, `kanbanDropTarget`.
- **`LocalizedField`** — çok dilli alan: `locales` (`"tr"` ya da `{ code, label?, flag? }`), değer
  `{ tr: "…", en: "…" }` (`value` / `defaultValue` / `onValueChange`), dil sekmesi `activeLocale` /
  `defaultActiveLocale` / `onActiveLocaleChange`. Boş diller sekmede nokta + sr-only "çeviri eksik", başlıkta
  eksik sayısı. `requiredLocales` (varsayılan ilk dil) boşsa `aria-invalid` + hata (alan ziyaret edilince ya da
  `showValidation`). `onTranslate(from, to, text) => Promise<string>` ile kaynak dil dışındaki sekmelerde
  "Çevir" (beklerken pasif, hata iletisi). `multiline` → Textarea; `name` → `${name}.${code}`; her alan
  `lang` + `dir="auto"`. Yardımcı: `getMissingLocales(value, codes)`.
- **ContextSwitcher (web)** eklenmedi: mevcut `AccountSwitcher` aynı kullanımı (avatar, rol, onay işareti,
  "Yeni hesap ekle", `value` / `defaultValue` / `onValueChange`) karşılıyor. Not: `AccountSwitcher`'da sözlüğe
  taşınmamış sabit metinler var (ayrı iş).

### Native (`@wowsyler/ds-ui-native`)

- **`TagInput`** — TextInput + kaldırılabilir çipler + öneri satırları; web ile aynı ekleme/tekrar/`max`/
  `validate` kuralları (`tagKey`, `splitTags` dışa aktarılır). Gönder (Enter) ve ayırıcılar ekler, boş girişte
  Backspace son çipi siler; `editable={false}` salt okunur.
- **`ContextSwitcher`** — aile / defter / organizasyon bağlamı: başlık tetiği (avatar + ad + rol + ⌄) →
  telefonda alttan sayfa, tablette kart; satırlar `role="radio"` + `aria-checked`, avatar, rol/açıklama, ✓;
  `onAdd` ile "Yeni ekle". `value` / `defaultValue` / `onValueChange`, `open` / `defaultOpen` / `onOpenChange`.
- **`SavedFilterMenu`** — `visible` + `onClose` (ActionSheet gibi). Liste satırına basmak uygular ve kapatır;
  "⋯" → `ActionSheet` (varsayılan yap/kaldır, yeniden adlandır, sil); "Mevcut filtreyi kaydet" ad istemi. Aynı
  anda tek modal açıktır.
- Dahili: `internal/useControllableState` (web hook'uyla aynı sözleşme).

### i18n

Yeni anahtar grupları — web (`tr` + `en`): `tagInput`, `savedFilterMenu`, `sortable`, `kanban`,
`localizedField`; native: `tagInput`, `contextSwitcher`, `savedFilterMenu`. Duyuru metinleri parametreli
fonksiyonlardır (ör. `m.sortable.moved(label, pos, total)`).

## Faz 5e — Temel bileşenler (tipografi, form, layout)

Hepsi eklemedir; mevcut bileşenlerin görünümü ve API'si değişmedi. Yeni alt giriş yok (kök barrel).

### Web (`@wowsyler/ds-ui`) — 5e-1

- **`Text`** — tipografi primitive'i. `variant` token metin stillerine (`scales.textStyles`) birebir:
  `display` · `h1`–`h4` · `bodyLg` · `body` (varsayılan) · `bodySm` · `label` · `caption` · `overline` · `code`
  (boyut, satır yüksekliği, ağırlık, harf aralığı, aile — `display`/`h1`–`h3` `font-display`).
  `tone` (`neutral` · `muted` · `primary` · `success` · `warning` · `destructive` · `info`; verilmezse renk
  kalıtılır), `weight` (`regular` · `medium` · `semibold` · `bold`), `align` (`start` · `center` · `end`,
  mantıksal), `truncate`, `lineClamp` (1–6). Polimorfik: `as` (varsayılan `p`) ya da `asChild`.
  Sınıf üreticisi `textStyles({...})` ve eşlemeler (`textVariantClasses`, `textToneClasses`) dışa aktarılır.
- **`Heading`** — `level` 1–6 anlamsal öğeyi (`h1`…`h6`), `size` (bir `TextVariant`) görseli belirler; ikisi
  bağımsızdır. `size` verilmezse düzeyden türetilir (1→`h1` … 4→`h4`, 5→`bodyLg`, 6→`label`, 5–6 yarı kalın).
- **`Link`** — `text-link` token rengi, `focus-visible:ring-2` odak halkası. `underline`
  (`always` · `hover` · `none`), `tone` (`link` · `neutral` · `muted`), `asChild` (router bağlantıları; ikon ve
  sr-only metin çocuğun içine eklenir). `external` → `target="_blank"`, `rel` içine `noopener noreferrer`
  (verilen `rel` korunur), dekoratif `external-link` ikonu (`hideExternalIcon`) ve sr-only
  "(yeni sekmede açılır)" (`externalLabel` ya da `m.link.opensInNewTab`).
- **`Fieldset` + `Legend`** — yerel `<fieldset>`: `disabled` alt kontrollere tarayıcıca yayılır (Input,
  Textarea, düğmeler, Radix Checkbox/Switch/Radio); mevcut `disabled:` stilleri olduğu gibi çalışır.
  `legend` prop'u ya da `<Legend>` çocuğu (her zaman ilk çocuğa taşınır; `variant="default" | "label"`),
  `description`, `error` (ikisi `aria-describedby` ile bağlı; hata `aria-invalid` + `role="alert"`), `gap`
  (`sm` · `md` · `lg`). `LabeledField` ile birlikte kullanılır. Form öğesi olmayan özel kontroller için
  `useFieldset()` → `{ disabled }`.
- **`Inline`** — sararak dizilen yatay küme ("cluster" deseni; ayrı `Cluster` adı yok). `Stack` ile aynı
  ölçek ve adlar: `gap` (`none` · `xs` · `sm` · `md` · `lg` · `xl`, varsayılan `sm`), `rowGap`, `align`
  (`Stack` değerleri + `baseline`, varsayılan `center`), `justify`, `wrap` (varsayılan `true`), `as`/`asChild`.
  Box/Flex primitive'i eklenmedi: `Stack`/`HStack`/`VStack` mevcut.
- **`Truncate`** — tek satır kırpma; `children` metindir. `position="end"` (CSS üç nokta) ya da `"middle"`
  (dosya adı / hash: baş kırpılır, son `tailLength` karakter — varsayılan uzantı + 4, en az 6 — sabit kalır).
  Tam metin `title`'da (`disableTitle`) ya da `tooltip` ile Tooltip'te (kendi `TooltipProvider`'ı vardır);
  ekran okuyucu metni bir kez ve bütün okur. Saf yardımcılar: `splitMiddle(text, tail)`, `defaultTailLength`.
- **`InlineEdit`** — görüntü kipinde düğme (tıklama / Enter / Boşluk → düzenle), düzenlemede Input ya da
  `multiline` Textarea. Enter kaydeder (`multiline`'da Shift+Enter yeni satır), Escape iptal eder, blur kaydeder
  (`saveOnBlur={false}` → blur iptal). Kaydet/iptal sonrası odak görüntü düğmesine döner.
  `value` / `defaultValue` / `onValueChange`, `editing` / `defaultEditing` / `onEditingChange`,
  `validate(next) → string | null` (hata → kipte kalır, `aria-invalid` + `aria-describedby`),
  `onSave(next) → void | Promise` (beklerken alan salt okunur + `aria-busy` + "Kaydediliyor" durumu; ret →
  hata, değer işlenmez), `showActions` (kaydet/iptal ikon düğmeleri), `label`, `placeholder`, `renderDisplay`,
  `selectOnEdit`, `maxLength`, `disabled`.
- **`PasswordStrength`** — `Meter` çubuğu (0–4) + kural listesi. `password` (salt okunur gösterge; giriş
  `PasswordInput`'tadır — o bileşen zaten vardı, yenisi eklenmedi), `minLength` (varsayılan 8), `rules`
  (`{ id, label?, test }`; yerleşik kimlikler `length` · `lowercase` · `uppercase` · `digit` · `symbol`
  sözlükten etiket alır), `scorer(password, results) → 0–4`, `showChecklist`, `label`, `onStrengthChange`.
  Seviyeler `veryWeak` · `weak` · `fair` · `good` · `strong` (ton: destructive → warning → success).
  Seviye `role="status"` canlı bölgesinden duyurulur; her kural sr-only "karşılandı / karşılanmadı" taşır.
  Saf yardımcılar: `scorePassword(pw, { rules, scorer })`, `createPasswordRules(minLength)`,
  `defaultPasswordScorer` (karşılanan oran × 4; uzunluk kuralı karşılanmazsa en çok 1; 16+ karakter +1).
  Büyük/küçük harf Unicode'dur (`\p{Lu}` / `\p{Ll}` — Ş, İ, Ç sayılır).

### i18n

Yeni anahtar grupları — web (`tr` + `en`): `link` (`opensInNewTab`), `inlineEdit`, `passwordStrength`
(`levels.*`, `rules.length(n)` parametreli).

## Faz 5e — Navigasyon ve sanal liste

Yalnız ekleme; mevcut bileşenlerin görünümü ve davranışı değişmedi. Kök barrel'dan (`@wowsyler/ds-ui`) export edilir.

### Yeni bağımlılıklar (web)

`@radix-ui/react-navigation-menu`, `@radix-ui/react-menubar`, `@radix-ui/react-toolbar` (mevcut Radix ailesi;
`dependencies`). Sanal liste bağımlılıksızdır — `@tanstack/react-virtual` eklenmedi.

### Bileşenler

- **`NavigationMenu`** (shadcn deseni) — `NavigationMenuList` · `Item` · `Trigger` · `Content` · `Link` ·
  `Indicator` · `Viewport` + `navigationMenuTriggerStyle()`. Paneller ortak viewport'ta açılır
  (`viewport={false}` ile kapatılır); kök `z-dropdown`, gösterge `z-raised`, panel boyut animasyonu
  `motion-safe:`. Yönler mantıksal (`start-0`). **Mobil:** yatay menüyü `md` altında gizleyip `Sheet` /
  `ResponsiveMenu` / `AdaptiveNavigation` ile hamburger menü gösterin (story: *NavigationMenu › Mobil yedek*).
- **`Menubar`** (shadcn deseni) — `MenubarMenu` · `Trigger` · `Content` · `Item` · `CheckboxItem` ·
  `RadioGroup`/`RadioItem` · `Sub`/`SubTrigger`/`SubContent` · `Label` · `Separator` · `Shortcut` · `Group` ·
  `Portal`. Öğe sınıfları `DropdownMenu` ile birebir (`z-popover`, `pointer-coarse:min-h-11`, `ps-8`); alt menü
  oku RTL'de döner; kök `gap-1` (shadcn'deki `space-x-1` RTL'de bozulduğu için).
- **`Toolbar`** — `ToolbarButton` (`buttonVariants`, varsayılan `ghost`) · `ToolbarLink` · `ToolbarToggleGroup`
  (`type="single" | "multiple"`) · `ToolbarToggleItem` (`toggleVariants`) · `ToolbarSeparator`. Roving tabindex
  (tek Tab durağı), ok tuşları odağı taşır ama **etkinleştirmez** (radyo grubundan farkı), Home/End, döngüsel.
  `orientation`, `size` (`sm` varsayılan · `md` · `lg`). Yön: `dir` prop → `DirectionProvider` → hesaplanmış
  `direction` (RTL'de ←/→ ters). Çoklu toggle grubu iç içe `toolbar` yerine `role="group"` alır. `aria-label` verin.
  `use-radio-group-navigation` seçim-odak birlikte çalıştığından kullanılmadı.
- **`KeyboardShortcutsHelp`** — Dialog; `groups: { group, items: [{ keys: ["Mod","K"], label, description? }] }`,
  `open`/`defaultOpen`/`onOpenChange`, `hotkey` (varsayılan `"?"`, `false` kapatır), `platform`
  (`"mac" | "other"`; verilmezse `navigator`'dan, SSR'da `other`), `searchable`, `title`, `description`,
  `searchPlaceholder`, `emptyMessage`. `Mod` macOS'ta ⌘, diğerlerinde Ctrl; sembol kapakları (⌘ ⇧ ⌥ ↵ ← …)
  `aria-hidden` + sr-only adla okunur. Arama etiket/açıklama/grup/tuşlarda, Türkçe İ/ı ve aksan duyarsız.
  Tuş kapakları mevcut `Kbd`/`KbdGroup` ile; tek başına `ShortcutKeys` (`keys`, `platform`) da export edilir.
  Saf yardımcı: `filterShortcutGroups(groups, query)`, hook: `useHotkeyPlatform(override?)`.
- **`useHotkey(hotkey, handler, options?)`** — tek kısayol hook'u (ayrı `useKeyboardShortcut` adı yok); 0.2.0'da
  yayınlanan upstream `useHotkey` ile birleştirildi (aynı ad, aynı `allowInInputs` seçeneği, `window` dinleyicisi).
  Söz dizimi `"?"`, `"mod+k"`/`"Mod+K"`, `"Ctrl+Shift+P"`, `"escape"`/`"esc"`, dizi = herhangi biri. Eşleşme `event.key`
  ile (Türkçe Q'da `?` doğru çalışır); Latin olmayan düzende harf kısayolu `event.code`'a düşer (Kiril'de Ctrl+K).
  Harf dışı tek karakterde Shift yok sayılır, harflerde birebir; belirtilmeyen Ctrl/Meta/Alt basılıysa eşleşmez.
  Varsayılan olarak input/textarea/select/contenteditable ve IME bileşiminde tetiklenmez (`mod+…` hariç;
  `allowInInputs` hepsini açar). Seçenekler: `enabled`, `allowInInputs`, `preventDefault` (varsayılan `true`), `event`,
  `platform`. Yardımcılar: `matchesHotkey`, `isEditableTarget`, `detectHotkeyPlatform`.
- **`VirtualList`** — bağımlılıksız pencereli liste (generic `<VirtualList<T>>`). `items`, `renderItem(item,
  index, { active })`, `getKey`, `itemHeight` (sayı ya da `(index) => px`; verilmezse `estimateItemHeight`
  (varsayılan 40) + ResizeObserver ölçümü), `overscan` (varsayılan 4), `height`, `gap`, `onRangeChange` (sonsuz
  yükleme), `itemClassName`. `ref` → `{ scrollToIndex(i, { align: "start"|"center"|"end"|"auto", behavior }),
  scrollToOffset(px), element }`. Erişilebilirlik: `role="list"` (varsayılan) / `"listbox"`, her öğede
  `aria-setsize`/`aria-posinset`; kök odaklanabilir kaydırma alanı. `listbox` modunda ↑/↓/Home/End/PageUp/PageDown
  etkin öğeyi taşır (`aria-activedescendant`; etkin öğe pencere dışında da DOM'da tutulur),
  `activeIndex`/`defaultActiveIndex`/`onActiveIndexChange`, Enter/tıklama `onItemActivate`. Saf yardımcı:
  `computeVirtualRange(offsets, scrollTop, viewportHeight, overscan)`.
- **DataTable ile:** `DataTable` değişmedi ve satırları sanallaştırmaz. Binlerce satır için aynı sütun ızgarasını
  başlık + `VirtualList` satırlarıyla kurun (story: *VirtualList › DataTable satırları*); sıralama/filtreyi veride
  yapıp `items`'a verin.

### i18n

Yeni anahtar grubu — web (`tr` + `en`): `keyboardShortcuts` (`title`, `description`, `search`,
`searchPlaceholder`, `empty`, `keyNames.*` — ⌘/⇧/⌥/ok tuşlarının ekran okuyucu adları).

## Faz 5f — Native parity

`@wowsyler/ds-ui-native` için web ile aynı adlı eksik bileşenler, tema köprüsü ve performans geçişi.
Yeni bağımlılık yok: kaydırma/sürükleme `FlatList` + `Animated` + `PanResponder` ile yapılır
(reanimated / gesture-handler / expo-* gerekmez). Mevcut bileşenlerin görünümü değişmedi.
**Alias yok:** web adıyla farklı olan native bileşenler için ikinci bir export eklenmedi; eşleme
aşağıdaki tabloda.

### Kırıcı değişiklik — `Calendar`

- `Calendar` artık `./components/Calendar`'da (kökten `import { Calendar }` aynı) ve sözleşme v2'ye
  uyar: **`onChange` kaldırıldı → `onValueChange`**; `defaultValue` (kontrolsüz) eklendi.
  `<Calendar value={d} onChange={setD} />` → `<Calendar value={d} onValueChange={setD} />`.
- `mode="range"`: `value` / `defaultValue` / `onValueChange` `DateRange` (`{ start, end }`) taşır. İlk
  dokunuş başlangıç, ikinci bitiş; bitiş başlangıçtan önceyse yeni başlangıç olur, tam aralıkta dokunuş
  yeniden başlatır (saf yardımcı `nextRange`). Ara günler `primarySubtle` bantla, uçlar dolu daireyle;
  ekran okuyucu "aralık başlangıcı / bitişi / aralıkta" der. Tek gün modunun görünümü aynıdır.
- `locale` (BCP 47; varsayılan `DsLocaleProvider` dili): ay/gün adları tr/en için yerleşik listelerden,
  diğer dillerde `Intl.DateTimeFormat`'ten (Hermes'te Intl yoksa İngilizce). `monthNames` / `weekdayNames`
  hâlâ ezer. "bugün" ekleri sözlükten (`calendar.today`).
- **Davranış değişikliği:** `DsLocaleProvider locale="en"` altında `Calendar` ve `DatePicker` tetik metni
  artık İngilizce ay/gün adlarıyla gösterilir (önceden her zaman Türkçe). Varsayılan `tr`'de görünüm aynı.
- `DatePicker` API'si değişmedi (`value` / `onChange`); içte `Calendar`'ı yeni API ile kullanır ve
  `CalendarSharedProps` (min/max, `isDateDisabled`, `weekStartsOn`, `locale`…) prop'larını iletir.

### Yeni bileşenler (native)

- **`Carousel<T>`** — yatay sayfalı `FlatList` (`pagingEnabled`, sanallaştırılmış). `data`, `renderItem(item,
  index)`, `keyExtractor`, `index` / `defaultIndex` / `onIndexChange`, `loop`, `autoplay` +
  `autoplayInterval` (varsayılan 4000; "hareketi azalt" açıkken ve sürüklerken durur), `showDots`
  (varsayılan açık), `showArrows`, `itemWidth` (verilmezse kapsayıcıdan ölçülür; başlangıç sayfasına ilk
  ölçümde animasyonsuz gider). Bilinen kısıt: Android RTL'de yatay sayfa ofseti ayrıca ele alınmadı.
  Erişilebilirlik: native'de
  nokta satırı "adjustable" (increment/decrement, değer "2 / 5"), web önizlemede her nokta "n. konuma git".
- **`OnboardingCarousel`** — web ile aynı ad/API: `slides: { icon?, media?, title, description }[]`,
  `index` / `defaultIndex` / `onIndexChange`, `onSkip`, `onComplete`, `showSkip`, `skipLabel`, `nextLabel`,
  `ctaLabel`. Altta "Atla" · "n / N" · "İleri" (son slaytta "Başla"). `Carousel` üzerine kurulu.
- **`WeekCalendar`** (native) — yatay **hafta şeridi**: 7 gün (kısa ad + tarih), önceki/sonraki hafta okları,
  yatay kaydırmayla hafta değişimi (RTL'de yön ters), `markedDates` / `isDateMarked` ile nokta. Seçili
  gün (kontrollü `value` dahil) görünen haftanın dışına çıkarsa şerit o haftaya geçer.
  `value` / `defaultValue` / `onValueChange`, `onWeekChange(weekStart)`, `minDate` / `maxDate` /
  `isDateDisabled`, `weekStartsOn`, `locale`, `hideArrows`. ⚠️ Web `WeekCalendar` saat ızgaralı etkinlik
  görünümüdür; adlar aynı, işlev farklı (tabloya bakın).
- **`Steps`** — web ile aynı API: `steps: { label, description?, optional? }[]`, `current`,
  `orientation` (`horizontal` | `vertical`), `variant` (`default` | `chips`), `optionalLabel`.
  Liste "Adım n / N" adını, her adım durumunu ("tamamlandı" / "geçerli adım" / "sıradaki") okur.
  Yardımcı: `getStepState(index, current)`.
- **`Tag`** — web `Tag` adı + `label`, `onRemove`, `icon`, `removeLabel`; renk ekseni sözleşmeye uygun `tone`
  (web'deki `variant` yerine), `size` (`sm` | `md`), native ek: `onPress` + `selected` (aç/kapa filtre).
  ✕ dokunma kutusu 44pt, görsel çip küçük; `onPress` + `onRemove` birlikteyken aç/kapa ve kaldır kardeş
  düğmelerdir (iç içe değil). Basit seçilebilir hap için mevcut `Chip` duruyor.
- **`Tooltip`** — dokunma (`trigger="press"`, varsayılan) ya da basılı tutma (`"longPress"`) ile açılır;
  çapa `measureInWindow` ile ölçülür, balon şeffaf Modal'da üstte/altta (sığmazsa çevrilir) ve ekran
  kenarına sıkıştırılarak gösterilir. `duration` (varsayılan 3000 ms, `0` = kapanmaz), dışarı dokunma /
  geri tuşu kapatır. `open` / `defaultOpen` / `onOpenChange`. İçerik çapanın `accessibilityHint`'idir
  (ekran okuyucu balonu açmadan duyar) ve açılınca duyurulur. Çapa kendisi ≥44×44 düğmedir: çocuk olarak
  etkileşimli öğe (`IconButton`, `Button`) vermeyin (iç içe düğme); ikon/metin + `accessibilityLabel` verin.
- **SkeletonTemplates** — tek paylaşılan nabızla (senkron) atan hazır iskeletler; kapsayıcı tek "meşgul"
  bölge, parçalar gizli: `SkeletonList` (web adı; `count`, `showAvatar`, `hideTrailing` — ListRow),
  `SkeletonCard` (web adı; `lines`, `showMedia`, `hideFooter`), `SkeletonProfileHeader` (`stats`,
  `centered`), `SkeletonTransactionList` (`count` — TransactionRow), `SkeletonThumbnailGrid` (`columns`,
  `count`, `gap`, `aspectRatio`). Nabız `internal/skeletonPulse`'a taşındı (SkeletonBlock/Text aynı).

### Genişletilen bileşenler (eklemeli)

- **`QuantityStepper`** — genel amaçlı "Stepper" budur (ayrı `Stepper` export'u yok; web adı da
  `QuantityStepper`). `value` / `onValueChange` artık isteğe bağlı, `defaultValue` (kontrolsüz; varsayılan
  `min`) eklendi. Basılı tutunca tekrar: `repeatOnLongPress` (varsayılan açık), `repeatDelay` (400 ms),
  `repeatInterval` (100 ms); sınırda, bırakınca ve unmount'ta durur, bırakış ek adım atmaz. Native'de
  "adjustable" rol + increment/decrement eylemleri önceden olduğu gibi.
- **`NativeThemeProvider`** — yeni `overrides` prop'u (tema köprüsü, aşağıda).

### Tema köprüsü (`createThemeBridge` + `overrides`)

NovaDermIQ ve Fisly gibi kendi tema nesnesi olan uygulamalar DS'i çatallamadan renk / aralık / köşe
değerlerini DS token'larına eşler:

```tsx
import { NativeThemeProvider, createThemeBridge, type NativeThemeOverrides } from "@wowsyler/ds-ui-native";

// Uygulamanın mevcut teması (herhangi bir biçim)
const appLight = { colors: { brand: "#0E7490", background: "#F7FBFC", text: "#0B2530" }, radius: 14 };
const appDark = { colors: { brand: "#67E8F9", background: "#061A21", text: "#E6F6FA" }, radius: 14 };

const mapping = {
  colors: {
    primary: "colors.brand",          // nokta yolu
    background: "colors.background",
    foreground: (t: typeof appLight) => t.colors.text, // ya da seçici fonksiyon
  },
  radiusBase: "radius",               // sm/md/lg/xl bundan türetilir
};

const overrides: NativeThemeOverrides = {
  light: createThemeBridge(appLight, mapping),
  dark: createThemeBridge(appDark, mapping),
};

<NativeThemeProvider theme="glowscan" overrides={overrides}>{app}</NativeThemeProvider>;
```

- **Çekirdek renk** (`ColorTokens`: `primary`, `background`, `foreground`, `border`, `ring`…) tema tanımına
  yazılır ve **türetilmiş token'lar yeniden üretilir** (`primarySubtle`, `primaryBorder`, `link`,
  `chartSeq*`…). Türetilmiş bir anahtar verilirse (`link`, `surface2`…) doğrudan kullanılır.
- `space` (`xs…xxl`) ve `radius` (`sm…pill`) çözümlenmiş temaya; `radiusBase` köşe ölçeğinin tamamına.
- Kök düzey değerler iki moda, `light` / `dark` katmanları yalnız o moda uygulanır.
- Çözülemeyen eşleme (yanlış yol / tür) atlanır, DS değeri kalır. `overrides` içerikle karşılaştırılır:
  satır içi nesne her render'da temayı yeniden çözmez. Kontrast denetimi uygulamanın sorumluluğundadır.
- Düşük düzey: `applyThemeOverrides(definition, overrides)` yalnız renkleri ve `radiusBase`'i tanıma uygular
  (özel `resolveNativeTheme` akışları için); `space` / `radius` ezmeleri yalnız `NativeThemeProvider
  overrides` üzerinden uygulanır.

### Performans

- `React.memo`: `ProductCard`, `StatCard`, `SkinMetricCard`, `InsightCard`, `Avatar`, `StatusChip`,
  `PriceTag`, `BudgetBar`, `MetricBar`, `ScoreBadge` (+ yeni `Steps`, `Tag`, Skeleton şablonları;
  `ListRow` / `TransactionRow` zaten memo). Prop'ları sabit tutun (satır içi `style` / fonksiyon memo'yu
  boşa çıkarır).
- `data` alan liste bileşenleri `FlatList` kullanır: `Select`, `CategoryPicker`, `PhotoStrip`,
  `Carousel`. Kısa ve kart içi listeler (`ActionSheet`, `ContextSwitcher`, `QueueStatus`,
  `TimeSlotPicker`) iç içe VirtualizedList uyarısı olmasın diye `map` ile kalır; uzun ekran listeleri için
  `ListRow` / `TransactionRow`'u doğrudan `FlatList` `renderItem`'ında kullanın.

### Web ↔ native ad eşlemesi

Aynı adlar (API'ler platforma göre sadeleşmiş olabilir): `Accordion`, `ActionSheet`, `Avatar`,
`AvatarGroup`, `Badge`, `BottomNav`, `Button`, `Calendar`, `Card`, `Carousel`, `Checkbox`, `DatePicker`,
`ListRow`, `OnboardingCarousel`, `QuantityStepper`, `RadioGroup`, `Rating`, `SearchBar`,
`SegmentedControl`, `Select`, `Sheet`, `SkeletonCard`, `SkeletonList`, `Slider`, `Spinner`, `Steps`, `Tabs`,
`Tag`, `TagInput`, `Tooltip`, `SavedFilterMenu`, `Paywall`, `InsightCard`, `AiBadge`.

| Web (`@wowsyler/ds-ui`) | Native (`@wowsyler/ds-ui-native`) | Not |
|---|---|---|
| `Dialog` | `ModalDialog` | Bilgi/form diyaloğu; tablette ortada |
| `AlertDialog` | `ConfirmDialog` / `ConfirmSheet` | Onay; telefonda alt sayfa tercih edilir |
| `Drawer` (snap) | `Sheet` (`snapPoints`) | Sürüklenebilir alt sayfa |
| `Sheet` (yan panel) | `Sheet` / `ModalDialog` | Native'de yan panel yok; tablette `presentation="center"` |
| `Popover` / `HoverCard` | `Tooltip` (kısa metin) / `ActionSheet` (eylemler) | Hover yok |
| `DropdownMenu` / `ContextMenu` | `ActionSheet` | |
| `Switch` | `ToggleSwitch` | |
| `Separator` | `Divider` | |
| `Alert` | `Banner` | |
| `MoneyAmount` | `MoneyText` | (düzeltme: native export adı `MoneyText`) |
| `StatusBadge` | `StatusChip` | |
| `Progress` | `ProgressBar` | |
| `Meter` | `MetricBar` | |
| `Stat` | `StatCard` | |
| `StateView` | `EmptyState` / `LoadingState` / `ErrorState` | |
| `InputOTP` | `OTPInput` | |
| `Textarea` | `TextArea` | |
| `Skeleton` | `SkeletonBlock` / `SkeletonText` | |
| `SkeletonDetail` | `SkeletonProfileHeader` | Yakın karşılık |
| `SkeletonTable` / `SkeletonStatGrid` / `SkeletonChart` | — / `SkeletonThumbnailGrid` (ızgara) | Tablo/grafik iskeleti native'de yok |
| — | `SkeletonTransactionList` | Native'e özgü (TransactionRow) |
| `Toggle` / `ToggleGroup` | `Chip` / `SegmentedControl` | |
| `Toaster` + `toast()` (sonner) | `ToastProvider` + `useToast()` | |
| `PageHeader` | `Header` / `AppBar` | |
| `Fab` | — | Native'de henüz yok |
| `WeekCalendar` (saat ızgarası, etkinlikler) | `WeekCalendar` (gün seçen hafta şeridi) | ⚠️ Aynı ad, farklı işlev |
| `RangeCalendar` / `Calendar mode="range"` | `Calendar mode="range"` | |
| — | `Screen`, `KeyboardAwareScreen`, `HapticsProvider` | Native'e özgü (düzeltme: `SwipeableRow` ve `NumericKeypad` web'de de aynı adla var) |

### i18n

Yeni anahtar grupları — native (`tr` + `en`): `carousel` (`label`, `previous`, `next`, `dots`, `goTo(n)`,
`position(n, count)`), `onboardingCarousel` (`label`, `skip`, `next`, `cta`, `position`), `calendar`
(`today`, `rangeStart`, `rangeEnd`, `inRange`), `weekCalendar` (`label`,
`previousWeek`, `nextWeek`, `marked`), `steps` (`optional`, `done`, `current`, `upcoming`,
`progress(n, count)`), `tag.remove(label)`, `tooltip.close`, `skeleton.loading`.

## Faz 6 — Metin temizliği

Bileşenlerde kalan kullanıcıya dönük sabit metinler (aria-label, placeholder, title, alt, varsayılan
parametre metinleri, JSX metinleri, bileşen içi etiket haritaları) `useDsMessages()` sözlüğüne taşındı.
**Public API değişmedi**: tüm metin prop'ları (`captureLabel`, `title`, `emptyMessage`…) eskisi gibi
çalışır ve sözlüğü ezer. `ReactNode` tipli metin prop'larında açık `null` hâlâ metni gizler
(`prop === undefined ? m.x : prop`). Export edilen veri sabitleri (`addressFormProvinces`,
`conditionOptions`, `stateViewPresets`, `dateRangePickerPresets`, `*Presets`, `phoneInputCountries`,
`monthYearPickerMonths`, native `TR_MONTHS`/`prepareBreakdown`) olduğu gibi bırakıldı.

### Varsayılan metin değişiklikleri

Türkçe varsayılan metinler birebir korunmuştur; **yalnızca eksik diakritikler düzeltildi**:

| Bileşen | Önce | Sonra |
|---|---|---|
| `CategoryPicker` (web) | Kategori bulunamadi | Kategori bulunamadı |
| `ActiveFilterChips` `resultNoun` | sonuc | sonuç |
| `CommentThread` | begeni · yaniti daha goster | beğeni · yanıtı daha göster |
| `DiffViewer` | birlesik · degismedi | birleşik · değişmedi |
| `EnvSwitcher` (sr-only ton) | canli · hazirlik · gelistirme · onizleme · notr | canlı · hazırlık · geliştirme · önizleme · nötr |
| `FacetedFilter` | {n} secili | {n} seçili |
| `IncomeExpenseSummary` (aria) | yuzde | yüzde |
| `LocationPicker` | Eslesen adres bulunamadi. · Haritada secilen konum · Adres onerileri · Konumu isaretlemek icin… · Henuz konum secilmedi. | Eşleşen adres bulunamadı. · seçilen · önerileri · işaretlemek için… · Henüz konum seçilmedi. |
| `LogViewer` | satir · seviye rozeti BILGI | satır · BİLGİ |
| `NumericKeypad` (aria) | Sayisal tus takimi · Ondalik virgul | Sayısal tuş takımı · Ondalık virgül |
| `ReceiptCard` (aria) | … fisi … | … fişi … |
| `ColorPicker` | Ozel renk (HEX) · Gecerli bir HEX kodu girin (orn. …) | Özel renk (HEX) · Geçerli … (örn. …) |
| `CurrencySelector` (aria) | Guncel kur | Güncel kur |
| `RangeCalendar` | {n} gun | {n} gün |
| Grafik sr özetleri (`AreaChart`, `LineChart`, `BulletChart`, `CandlestickChart`, `GaugeChart`, `GroupedBarChart`, `StackedBarChart`, `WaterfallChart`, `FunnelChart`, `HeatCalendar`) | grafigi, Cizgi, gerceklesen, Acilis/kapanis, yukselis/dusus, Aralik…arasi, degerleri, Yiginlanmis cubuk, Selale, gun | grafiği, Çizgi, gerçekleşen, Açılış/kapanış, yükseliş/düşüş, Aralık…arası, değerleri, Yığınlanmış çubuk, Şelale, gün |

`ui/sidebar` `SidebarMenuAction`: ölü kalmış `peer-data-[size=default]` seçicisi `peer-data-[size=md]`
oldu (temel sınıf zaten `top-1.5`, görsel değişmez). **Açık bulgu (değiştirilmedi):** `SidebarMenuBadge`'deki
aynı seçici Faz 2'deki `default` → `md` yeniden adlandırmasından beri ölü; `md` menü düğmesinde rozet
`top` almıyor. Düzeltme (görseli değiştirir, onay bekliyor): `peer-data-[size=default]` → `peer-data-[size=md]`.

### Yeni sözlük anahtarları (web, `tr` + `en`)

Yeni gruplar: `accountCard`, `accountSwitcher`, `actionButton`, `activeFilterChips`, `adaptiveNavigation`,
`addressCard`, `addressForm`, `appointmentCard`, `authForm`, `avatarGroup`, `avatarStatus`, `bookingSummary`,
`bottomNav`, `browserFrame`, `browserMatrix`, `bulkActionBar`, `cameraControls`, `cartDrawer`,
`categoryBreakdown`, `categoryNavTiles`, `categoryPicker`, `ciPipeline`, `columnToggle`, `commentThread`,
`conversationList`, `deploymentRow`, `devicePreview`, `diffViewer`, `envSwitcher`, `exportShareMenu`,
`faceScanOverlay`, `faceZoneMap`, `featureFlagList`, `formWizard`, `incomeExpenseSummary`, `infiniteScroll`,
`integrationCard`, `locationPicker`, `mapCard`, `memberRoleRow`, `miniCartBadge`, `notificationBell`,
`notificationCenterPanel`, `notificationPreferences`, `numericKeypad`, `orderShipmentTracker`,
`otpVerification`, `planCard`, `productTourCoachmark`, `profilePersonCard`, `pullToRefresh`, `ratingSummary`,
`reactionBar`, `recurringBillItem`, `responsiveDialog`, `responsiveMenu`, `reviewCard`, `routineChecklist`,
`savingsGoalCard`, `sellerProfileHeader`, `setupProgress`, `skinMetricCard`, `stackTrace`, `statusCheckList`,
`streakTracker`, `timeSlotGrid`, `transactionRow`, `userAccountMenu`, `welcomeModal`,
`checkoutOrderSummary`, `conditionSelector`, `favoriteButton`, `ingredientList`, `makeOfferPanel`,
`paymentMethodCard`, `priceTag`, `productMatchCard`, `providerCard`, `ratingInput`, `rating`, `receiptCard`,
`serviceCard`, `variantSizeSelector`, `countdownTimer`, `dock`, `segmentedControl`, `timeline`,
`resizableSplitPane`, `pricingTable`, `testimonialCard`, `areaChart`, `lineChart`, `bulletChart`,
`candlestickChart`, `donutChart`, `pieChart`, `gaugeChart`, `groupedBarChart`, `radarChart`,
`stackedBarChart`, `waterfallChart`, `funnelChart`, `heatCalendar`, `scatterPlot`, `sparkline`,
`compareSlider`, `meter`, `stat`, `uptimeBars`, `backToTop`, `colorPicker`, `colorSwatches`,
`currencySelector`, `labeledField`, `gitRef`, `languageSelector`, `moneyAmount`, `phoneInput`,
`skeletonTemplates`, `skipLink`, `skipLinkGroup`, `sliderRange`, `sortDropdown`, `statusDot`,
`timezoneSelect`, `trendDeltaBadge`.

Mevcut gruplara eklenenler: `carousel.roleDescription/slideRoleDescription`, `sidebar.mobileTitle/
mobileDescription` (tr'de de İngilizce korunur), `facetedFilter.selectedLabel()/filterLabel()/
selectedCount()`, `filterPanel.title/range()/min()/max()/active()`, `loadMore.showing`,
`filterToolbar.sortBy()`, `logViewer.searchPlaceholder/empty/live/lineCount()/autoScroll/wrap/levels.*`,
`listingPhotoUploader.hint/photoAlt()/addShort/count()/limit`, `uploadFileList.status.*/failed/
tooLarge()/uploaded()`, `onboardingChecklist.count()/start/done`, `onboardingCarousel.roleDescription/
slideRoleDescription`, `shareButtons.heading/email/emailSubject/shareOn.*`, `dateRangePicker.selected/
presets`, `monthYearPicker.yearMonths/months/monthsShort`, `qrCode.download/share`, `rangeCalendar.days`.

### Yeni sözlük anahtarları (native, `tr` + `en`)

Yeni gruplar: `avatar`, `avatarGroup`, `budgetBar`, `categoryPicker`, `confirmDialog`, `header`,
`modalDialog`, `adaptiveModal`, `money`, `numericKeypad`, `otpInput`, `priceTag`, `rating`, `scoreBadge`,
`select`, `skinMetricCard`, `statCard`, `statusChip`, `loadingState`, `errorState`, `textArea`,
`timeSlotPicker`, `transactionRow`. Mevcut gruplara eklenenler: `datePicker.placeholder/label/notSelected/
openHint`, `searchBar.cancel/placeholder`, `productCard.soldOut/soldOutA11y/openHint`,
`passwordInput.showText/hideText/strength()/strengthLevels`, `quantity.label`, `chart.points()/range()/
trendUp/trendDown/trendFlat`.

### Koruyucular ve testler

- `packages/ui/test/source-guards.test.ts` ve `packages/ui-native/test/source-guards.test.ts`: bileşen
  kaynağında `aria-label`/`placeholder`/`title`/`alt` (native: `accessibilityLabel`/`accessibilityHint`)
  öz niteliğine dilsel string literal ya da `fooLabel = "…"` varsayılanı yazılırsa test düşer.
- `packages/ui/test/interaction-smoke.test.tsx`: değer (`value`/`defaultValue`/`onValueChange`) ve
  açık/kapalı (`open`/`defaultOpen`/`onOpenChange`) sözleşmesi smoke testleri; yeni bileşen
  sınıflandırılmadan meta test düşer.
- `packages/ui-native/test/render-smoke.test.tsx`: kök ve `charts` girişindeki her bileşen sağlayıcılar
  içinde asgari prop'larla render edilir (vitest + react-native-web; jest-expo gerekmedi).

## 0.4.0 — web ve token eklemeleri (2026-12-06)

Kırıcı değişiklik yok. Yükseltme için kod değişikliği gerekmez.

### Görsel hata düzeltmesi: `SidebarMenuBadge` konumu

`default` → `md` boyut adı değişikliğinden beri `SidebarMenuBadge`'deki `peer-data-[size=default]/menu-button:top-1.5`
seçicisi hiçbir öğeyle eşleşmiyordu: `md` boyutlu menü düğmesinin yanındaki rozet dikeyde ortalanmıyordu.
Seçici `peer-data-[size=md]` olarak düzeltildi ve rozet yeniden doğru konuma oturuyor. Bu, onaylı bir **görsel
hata düzeltmesidir**. Sidebar içeren görsel temel (snapshot) testlerinde rozet konumu değişebilir. Temelleri
inceleyip güncelleyin.

### Yeni: `inspectrelease` teması (ds-tokens)

7. tema. InspectRelease (`browser-compare`) kendi kimliğini korur: primary neredeyse siyah `#171717`, dark'ta neredeyse
beyaz `#F7F7F8`. Font ailesi IBM Plex Sans + Archivo + IBM Plex Mono, radius 8px. Değerler uygulamanın
`globals.css`'inden alındı. Ayrıntı: `packages/tokens/src/themes/inspectrelease.ts`, `docs/kurulum.md` § 8.

### Yeni: renk yardımcıları dışa açıldı (ds-tokens)

`hslToHex`, `hexToHsl`, `hexToRgb`, `rgbToHex`, `rotateHue`, `isDark` artık `@wowsyler/ds-tokens` kökünden
export ediliyor. Önceden bunlar iç yardımcıydı; `contrastRatio`, `luminance`, `mix` ve `ensureContrast` zaten
dışa açıktı. `hslToHex(h, s, l)` fonksiyonunda `s` ve `l` **0–1 kesirdir**. Örnek:
`"262.1 83.3% 57.8%"` → `hslToHex(262.1, 0.833, 0.578)`.

### Yeni: `ImageAnnotator` (ds-ui, composite)

Görsel üzerinde dikdörtgen, elips, nokta ve serbest çizim işaretleri oluşturur. İşaretler seçilir, taşınır,
boyutlandırılır ve silinir. Her işaretin bir `label` ve `tone` alanı vardır. API'si:

- `value` / `defaultValue` / `onValueChange`, 0–1 normalize koordinatlarla;
- `selectedId` üçlüsü ve `tool` üçlüsü;
- `readOnly`.

Klavye: ok tuşları taşır (Shift ile 10 kat), Delete siler, Escape seçimi kaldırır, Tab işaretler arasında gezinir.
Yakınlaştırma `ImageViewer` bileşimiyle gelir. Bunun için `ImageViewer`'a ek bir `overlay` prop'u eklendi. Bu prop
isteğe bağlıdır ve görünümü değiştirmez. Yeni sözlük grubu: `imageAnnotator` (`tr` + `en`).

### Peer aralığı

`@wowsyler/ds-tokens` paketinin `tailwindcss` peer aralığı `^3.4.0` idi, artık `^3.4.0 || ^4.0.0`. Peer hâlâ
isteğe bağlıdır. Tailwind v4 projelerinde peer uyarısı artık çıkmaz.

## 0.4.0 ekleri — native

Kırıcı değişiklik yok. Faz 5 planında (#7) yer alıp yapılmamış native bileşenler eklendi. Adlar web ile aynı, alias yok.

| Native | Web karşılığı | Not |
|---|---|---|
| `Fab` | `Fab` | `icon`, `label` (extended), `position="static" \| "bottom-right"` web ile aynı. `bottom-right` web'deki gibi mantıksal uçtur (`end`): RTL'de sol alt, güvenli alan boşlukları eklenir. Native ekleri: `tone`, `size` (sm 40 · md 56 · lg 72), `visible` (kaydırınca gizle), haptik, `actions` hız menüsü (`open`/`defaultOpen`/`onOpenChange`, perde). |
| `BulkActionBar` | `BulkActionBar` | `count`, `actions[].id`, `onClearSelection`, `countLabel`, `clearLabel`, `forceVisible`, `tone` web ile aynı. Native'de eylem `onPress` alır, tehlike rengi `tone: "destructive"` ile verilir (web'deki `onClick`/`variant` yerine). `position` yalnızca `"fixed" \| "static"` olabilir. 3'ten fazla eylem varsa ilk 2'si satırda, kalanı "Diğer işlemler" ile ActionSheet'te. |
| `CompareSlider` | `CompareSlider` | `before`, `after`, `beforeLabel`, `afterLabel` web ile aynı. Native'de konum, sözleşmeye uygun olarak `value`/`defaultValue`/`onValueChange` ile ve **0–1** aralığında verilir. Web hâlâ statik `position` (0–100) kullanıyor; web tarafının sözleşmeye taşınması ayrı bir iş. Ek olarak `beforeSource`/`afterSource` görsel kaynakları, sürüklenebilir ayırıcı ve `role="slider"` (adjustable) var. |

Yeni sözlük grupları (`tr` + `en`): `fab`, `bulkActionBar` (web anahtarları + `more`), `compareSlider` (web anahtarları + `value`).

`Tag` (aç/kapa + kaldır birlikte): görünüm değişmedi. ✕'nin dokunma alanı artık etiketin üstüne binmiyor, yalnızca bitiş tarafına ve dikeye taşıyor. Aç/kapa en az 44pt ulaşılabilir; kısa etiketlerde başlangıç tarafına doğru genişler.

## 0.4.2 — NovaDermIQ, InspectRelease ve Fisly geri bildirimi

Çalışma zamanında kırıcı değişiklik yok. Bilinçli görsel değişiklikler iki tane, ikisi de onaylı: durum hapı/rozet renkleri (AA düzeltmesi) ve InspectRelease'in form denetimi hata stili (aşağıda). Yükseltirken dikkat edilecekler:

- **Tip daralması:** `dsMessages` artık `Record<DsBuiltinLocale, DsMessages>` (`"tr" | "en"`). Onu `DsLocale` ile indeksleyen kod derlenmez.
- **Geri dönüş dili:** bilinmeyen `locale` artık `tr` yerine `en`e düşer.
- **ScoreBadge:** tr'de görünen ve okunan değer "8.4" yerine "8,4" olur.
- **Skeleton (web):** etiketsiz `Skeleton` artık `aria-hidden`.
- **useNativeTheme (RN):** sağlayıcı dışında artık hata fırlatmaz; varsayılan temaya düşer (aşağıda). "Fırlatır" bekleyen testler güncellenmeli.
- **`pt_BR` / `pt-BR`:** artık `pt` (Avrupa) yerine yeni `pt-BR` diline çözülür.

### Çok dilli sözlükler: de, fr, es, it, pt, pt-BR, nl, pl, ar (ayrı giriş noktası)

Paket boyutu nedeniyle yeni diller **kök barrel'a gömülmez**. Gömülü sözlükler yine `tr` (varsayılan) ve `en`.
Diğer dilleri tüketici kendisi import edip `messages` ile verir:

```tsx
// web
import { de } from "@wowsyler/ds-ui/locales/de";
// RN
import { de } from "@wowsyler/ds-ui-native/locales/de";

<DsLocaleProvider locale="de" messages={de}>…</DsLocaleProvider>
```

- `locale` artık `"tr" | "en" | "de" | "fr" | "es" | "it" | "pt" | "pt-BR" | "nl" | "pl" | "ar"` ya da serbest bir kod alır. Bölgeli kodlar ana dile çözülür (`"de-AT"` → `de`, `"ar-SA"` → `ar`); tek istisna `pt-BR`/`pt_BR` → `pt-BR` (dışa aktarım adı `ptBR`). `pt` ve `pt-PT` → `pt`.
- **Arapça (RTL):** `import { ar } from ".../locales/ar"`. Yön sözlükten gelmez; uygulama ayarlar — RN'de `I18nManager.forceRTL(true)` (yeniden başlatma gerekir) ya da `NativeThemeProvider direction="rtl"` (yön ikonları/animasyonlar için), web'de `<html dir="rtl">`. DS yerleşimi mantıksal (start/end; web'de `ms-/me-/ps-/pe-` ve yön ikonlarında `rtl:rotate-180`) olduğundan büyük ölçüde kendiliğinden aynalanır. 0.4.2 denetiminde düzeltilenler: web Dialog/AlertDialog/Sheet alt bilgisi ve AvatarGroup `space-x` (`rtl:space-x-reverse`), native ImageViewer kontrolleri (`right` → `end`). Bilinçli fiziksel kalanlar: `Sheet side="left|right"`, güvenli alan boşlukları, kırpma/yakalama çerçevesinin görüntü koordinatları. SwipeableRow ve SegmentedControl `useIsRTL` ile yön çevirir. `isRtlLocale(locale)` ve `DS_RTL_LOCALES` yardımcıları eklendi. `intlLocale("ar")` `"ar"` döner; motor varsayılanı Arap-Hint rakamları olabilir — Latin rakam isteyen uygulama Intl biçimini kendisi verir (`format` prop'ları).
- **Çoğul:** `PluralForms` artık `zero`/`two`/`few`/`many` kategorilerini de alır (pl: few/many, ar: altı kategori); verilmeyen kategori `other`a düşer.
- Yerleşik sözlüğü olmayan ya da `messages` verilmeyen dil `en` sözlüğüne düşer. Eskiden `tr`ye düşüyordu. Sağlayıcı yoksa varsayılan yine `tr`.
- `locale`, sözlük verilmese bile Intl biçimini belirler (sayı, yüzde, tarih, `intlLocale`: `de` → `de-DE`, `pt` → `pt-PT`).
- `dsMessages` yalnızca gömülü dilleri içerir. Tipi `Record<DsBuiltinLocale, DsMessages>` (`DsBuiltinLocale = "tr" | "en"`). `dsMessages[locale]` ifadesini `DsLocale` ile indeksleyen kod artık `DsBuiltinLocale` kullanmalı.
- Yeni dışa aktarımlar: `DS_LOCALES`, `resolveDsLocale`, `plural(locale, n, { one, other })` (Intl.PluralRules; yoksa basit kural), `PluralForms`.
- Ölçüm (esbuild, minify, React harici, yalnız `DsLocaleProvider`): 0.4.1'de 92,3 KB / 30,5 KB gzip, 0.4.2'de 92,5 KB / 30,7 KB gzip (pl/ar çoğul kuralları ve RTL yardımcıları dahil). Bir dil (`de`) import edilirse yaklaşık +49 KB / +16 KB gzip eklenir; `ar` tek başına 136 KB / 22 KB gzip. Altı dil gömülseydi toplam 386 KB / 126 KB gzip olurdu.
- `en` gömülü kaldı, böylece `locale="en"` kırılmadı. Bunun maliyeti yaklaşık 42 KB / 14 KB gzip. `en`in ayrı girişe taşınması kırıcı bir değişiklik olur; 0.5'e bırakıldı.
- Pakete yeni metin eklerken anahtar 11 sözlüğe birden eklenir. Şekil testi tüm dilleri karşılaştırır (`test/i18n-icon.test.tsx`, web ve native).

### Native düzeltmeler

- **FormField**: `required` iken ekran okuyucu metni sözlükten gelir (`formField.required(label)`). Eskiden Türkçe "zorunlu" sabit yazılıydı.
- **ScoreBadge**: değer `Intl.NumberFormat` ile etkin dile göre biçimlenir (tr "8,4", en "8.4"). `value={null | undefined}` "skor yok" durumunu gösterir: görünürde "—", etiket olarak `scoreBadge.empty` ya da `emptyLabel`. Yeni prop'lar: `format(value)`, `emptyLabel`. **Davranış notu:** tr'de görünen metin "8.4"ten "8,4"e değişti.
- **Yüzde metinleri**: `MetricBar`, `ProgressBar`, `ProgressRing`, `DonutChart` (varsayılan `formatValue`), `HorizontalBarChart`, `BudgetBar` ve `PriceTag` yüzdeyi `Intl.NumberFormat({ style: "percent" })` ile biçimler. tr çıktısı değişmedi ("%72"); en "72%", de/fr/es "72 %". `MetricBar` yeni prop'ları: `valueLabel` (metni doğrudan verir ve `aria-valuetext` olur), `format`. `HorizontalBarChart`ın "Diğer" varsayılanı sözlükten (`chart.other`) gelir.
- **Rating, TransactionRow, CategoryPicker**: ondalık ve baş harf büyütme etkin dile göre yapılır. Eskiden `tr-TR` sabitti.
- **StatusChip (onaylı görsel AA düzeltmesi)**: zemin artık `${tone}Subtle`, metin `${tone}SubtleForeground` (token testinde ≥ 4.5:1). `pending` primary çiftini kullanır. `neutral` görünümü değişmedi (muted + foreground). Nokta ham ton renginde kaldı. Eski `ton %12 + ham ton metni` çifti açık temalarda 3.7–4.4:1, bazı koyu temalarda 2.9:1'e kadar düşüyordu. Yeni yardımcı: `statusChipColors(theme, tone)`. `statusColor` değişmedi.
- **testID**: tüm bileşenler `testID`'yi kök öğeye iletir. Modal/sheet bileşenlerinde bu, modal içeriğinin kök kabıdır. `StatusChip`, `LoadingState` ve `ErrorState` ayrıca diğer `ViewProps`'u da iletir. Render smoke testi bunu her dışa aktarılan bileşen için doğrular. Muaf olanlar (kök öğesi yok): `Show`, `Hide`, sağlayıcılar, ve `IconProvider` render'ı olmadan çizmeyen `Icon`.
- **KeyboardAwareScreen `scroll={false}`**: kendi `ScrollView`/`FlatList`'i olan ekranlar için çıplak `KeyboardAvoidingView` (flex: 1, tema zemini) çizer. İç içe kaydırma olmaz; `Screen`'e özgü prop'lar bu kipte yok sayılır. Varsayılan (`scroll`) davranış değişmedi. `Screen`'e `testID` eklendi.
- **Alan zemini (`fieldTone` / `fieldStyle`)**: `Input`, `TextArea`, `Select` tetiği, `OTPInput` haneleri ve `SearchBar` alan zemini artık sabit değil. `fieldTone`: `"background"` (Input/TextArea/Select/OTPInput varsayılanı), `"surface"` (`colors.card` — kart/sheet üstündeki formlar), `"muted"` (SearchBar varsayılanı). `fieldStyle` kenarlıklı alan kapsayıcısına en son uygulanır (TextArea'da TextInput'un kendisi). Varsayılan görünüm değişmedi. Örn. Fisly açık temada zemin `#F8FAFC`, kart `#FFFFFF`: kart içindeki alana `fieldTone="surface"`.
- **EmptyState `iconTone` / `iconBackground` / `actionLayout`**: `iconTone` (DsTone) daireyi `${tone}Subtle` zemine alır; `icon` fonksiyon olarak verilirse `${tone}SubtleForeground` rengini alır (`icon={(c) => <Icon name="receipt" color={c} />}`). `iconBackground` token dışı zemin içindir. `actionLayout="stretch"` aksiyon sarmalayıcısını tam genişliğe yayar (eskiden sarmalayıcı içerik genişliğindeydi, `fullWidth` buton bile daralıyordu). `ErrorState`'e de `actionLayout` eklendi (yeniden dene butonu). `LoadingState`'te daire/aksiyon yok, değişiklik gerekmedi. Varsayılanlar (muted daire, ortalı aksiyon) değişmedi.
- **Sağlayıcısız hook'lar**: `useNativeTheme` `NativeThemeProvider` dışında artık hata fırlatmaz; ilk kayıtlı temaya (açık mod) düşer ve geliştirmede bir kez `console.warn` basar (`setMode`/`toggle` etkisiz). `useDsMessages` zaten `tr`ye, `useHaptics` zaten no-op'a düşüyordu (fırlatmıyordu); testle sabitlendi. `useToast` bilinçli olarak hâlâ fırlatır (sağlayıcısız toast sessizce kaybolurdu).
- **Erişilebilir ad `aria-label` ile verilir**: `Badge`, `Input`, `Select`, `SearchBar` vb. RN ≥ 0.71 `aria-label` prop'unu kullanır, `accessibilityLabel` prop'unu değil (dışarıdan verilen `accessibilityLabel` yine öncelikli ve `aria-label`a aktarılır). Testlerde `props.accessibilityLabel` beklemek yerine rol/etiket sorgusu kullanın: RNTL'de `getByLabelText("E-posta")` / `getByRole("button", { name: … })` hem `aria-label` hem `accessibilityLabel` ile eşleşir; react-native-web + Testing Library'de de `getByLabelText` çalışır.
- **Button `variant="cta"`**: temanın `accent` / `accentForeground` çiftiyle çizilir. Bu çift kontrast testinde ≥ 4.5:1. GlowScan'de şeftali vurgu verir. dolap ve inspectrelease temalarında accent nötre yakın olduğundan cta orada düşük vurgulu görünür.

### Web düzeltmeler

- **Button `variant="cta"`**: native ile aynı ad. Görünüm `bg-accent text-accent-foreground`, default ile aynı yüzey dili (sheen + gölge).
- **Badge `*-soft` ve StatusBadge (AA)**: `bg-{ton}/15 text-{ton}` açık temaların çoğunda 3.5–4.3:1'di, bir koyu temada 2.9:1'e kadar düşüyordu. Artık `bg-{ton}-subtle text-{ton}-subtle-foreground` (≥ 4.5 testli). StatusBadge `running` primary-subtle kullanır, `neutral` değişmedi. Aynı desen kalan yerlerde hâlâ var ve ayrı iş olarak izleniyor: `kanban` öncelik rozetleri ve `appointment-card` durum rozetleri. `state-view` simge daireleri metin olmadığı için kapsam dışı.
- **InsightCard / QuotaBadge**: Intl yerel ayarı `intlLocale` ile seçilir. Eskiden tr dışındaki her dil `en-US` biçimine düşüyordu.

### Web — InspectRelease geri bildirimi

- **CardTitle başlık semantiği:** `CardTitle` artık `as` (`"h1"`…`"h6"` | `"div"`) ve `asChild` alır. Varsayılan hâlâ `div` olduğundan mevcut kod değişmez. Kart başlığı sayfa hiyerarşisinin parçasıysa `as="h3"` vb. verin (WCAG 1.3.1). `AlertTitle` sabit `h5` olarak kaldı; seviyesinin ayarlanabilir olması ayrı bir iş.
- **Skeleton erişilebilirliği ve hareket:** `Skeleton` artık `forwardRef` kullanır. Parıltı animasyonu `motion-safe:animate-shimmer` oldu; azaltılmış harekette düz zemin görünür. **Davranış değişikliği:** etiketsiz `Skeleton` varsayılan olarak `aria-hidden="true"` alır. `aria-label` verilirse `role="status"` ve `aria-busy="true"` ile duyurulur. Testlerinizde `.animate-shimmer` seçicisini kullanıyorsanız `[class*="animate-shimmer"]` ile değiştirin. `LoadMore` ve `TimeSlotGrid` yükleme animasyonları da `motion-safe:` altına alındı.
- **Geçersiz alan görünümü (onaylı görsel düzeltme):** `aria-invalid="true"` olan şu bileşenler artık destructive çerçeve ve destructive odak halkası gösterir: `Input`, `Textarea`, `SelectTrigger`, `InputOTP`, `NumberField`, `PhoneInput`, `TimePicker`, `Combobox`, `MultiSelect`, `DatePicker`, `DateRangePicker`, `TimezoneSelect`, `CurrencySelector`, `MonthYearPicker`. Bunlardan açık prop listesi olanlara yeni bir `aria-invalid` prop'u eklendi. `FormControl`'ün verdiği hata durumu önceden bu bileşenlerde sessizce düşüyordu, artık gerçek denetime ulaşır. Sınıflar önceden derlenmiş `styles.css` ve `styles.layered.css` içinde de bulunur.
- **Belgeler:** `docs/kurulum.md` § 5a, preset mevcut bir Tailwind uygulamasına eklenirken görülen gölge (`boxShadow`) ve katman (`zIndex`) farklarını anlatır; Tailwind varsayılan gölgelerini korumanın yolunu da gösterir. `docs/entegrasyon-plani.md` §2.2'de Card, Input, Switch, Tabs, Tooltip, Table ve overlay grubu "uyarlama gerekir" olarak işaretlendi. Karar şu: InspectRelease görseli farklı olan yerlerde kendi shadcn primitive'lerini korur. DS'den yalnızca Label'ı ve yeni/alan bileşenlerini alır. Overlay'leri daha sonra tek grup olarak taşır.

## 0.5.1 — tüketici uygulama geri bildirimi (çoğunlukla RN)

Kırıcı değişiklik yok, varsayılan görünüm değişmedi. Eklemelerin hepsi isteğe bağlı prop'lardır;
erişilebilirlik düzeltmeleri dışında davranış aynı kalır. Tek görsel fark, GlowScan koyu modunda
`Button variant="cta"` renginin değişmesidir (aşağıda).

### Tüketici etiketi sözlüğü ezer (RN)

RN ≥ 0.71'de `aria-label`, `accessibilityLabel`'ı ezer. Adını sözlükten ya da veriden üreten bileşenler
`aria-label`'ı kendileri yazdığı için tüketicinin verdiği `accessibilityLabel` okunmuyordu. Artık sıra şöyle:
tüketicinin `aria-label`'ı, sonra `accessibilityLabel`'ı, en son bileşenin ürettiği ad.

- Düzeltilen bileşenler (`...rest` yayıyordu ama `accessibilityLabel` kaybediliyordu): `ScoreBadge`, `StatusChip`,
  `MetricBar`, `Badge`, `StatCard`.
- Prop'u hiç almayan bileşenlere `accessibilityLabel` ve `aria-label` eklendi: `BudgetBar`, `QuotaBadge`,
  `SkinMetricCard`, `MoneyText`.
- `Button` zaten `accessibilityLabel ?? title` kullanıyordu. Artık `aria-label` da açıkça önceliklidir.
- Denetlenip değişmeyenler: `Avatar`, `Chip`, `Input`, `ProgressBar`, `Spinner`, `SearchBar`, `TextArea`, `TextButton`
  zaten `accessibilityLabel ?? …` kullanıyor ve `aria-label` `...rest` ile sonradan yayılıyor. Alt öğe adları
  (karusel noktaları, satır içi yeniden dene düğmeleri) kapsam dışıdır.
- Yeni dahili yardımcı: `consumerLabel(ariaLabel, accessibilityLabel, fallback)` (`src/internal/a11y.ts`).

### ScoreBadge `size` ve `shape` (RN)

- `size`: `sm` · `md` · `lg`. Varsayılan `md`, önceki görünümün aynısıdır (dolgu 12/4, değer 18, "/max" 12).
- `shape="circle"`: hero skorlar için daire. Çap `sm` 40, `md` 56, `lg` 72 pt (`SCORE_BADGE_CIRCLE_SIZE`).
  "/max" değerin altında durur.
- Yeni dışa aktarımlar: `SCORE_BADGE_CIRCLE_SIZE`, `ScoreBadgeSize`, `ScoreBadgeShape`.

### Button (RN)

- **`numberOfLines`** (varsayılan 1, değişmedi): 1 dışındaki değerde (0 = sınırsız) yüzey sabit `height` yerine
  `minHeight` ve dikey boşluk kullanır, metin sarar. Uzun çeviriler için.
- **`tone`** (`"neutral"` varsayılan · `"primary"`): yalnız `variant="ghost"`'ta geçerlidir. `primary` metni
  `colors.link` ile çizer, bu renk zemine karşı ≥ 4.5:1 garantilidir. Native'de `link` varyantı yoktur; bağlantı
  görünümü için `TextButton` / `Link` kullanın.
- **`layout`** (`"start"` varsayılan · `"auto"`): Dış kutu varsayılan olarak `alignSelf: "flex-start"` alır.
  Bu yüzden `alignItems: "stretch"` kaptaki buton içerik genişliğinde kalıyordu. Bu davranış artık belgelendi.
  `layout="auto"` `alignSelf`'i kaldırır ve buton üst kabı izler; `width: "100%"` gerekmez. `fullWidth` ikisini de ezer.
- **`pressScale`** (varsayılan kapalı): `true` ya da 0–1 arası bir sayı verilirse basılıyken yüzey küçülür
  (`BUTTON_PRESS_SCALE` = 0.97). Yalnız `Animated` kullanılır (reanimated yok, native driver). Hareketi azalt
  açıkken uygulanmaz. Tüketicinin `onPressIn` / `onPressOut`'u yine çağrılır. Kapalıyken render ağacı değişmez.
- Yeni dışa aktarımlar: `ButtonTone`, `ButtonLayout`, `BUTTON_PRESS_SCALE`.

### `cta` / `ctaForeground` token'ı (tokens, web, RN)

- `ColorTokens`'a **isteğe bağlı** `cta` ve `ctaForeground` eklendi. Tema tanımlamazsa `resolveColors` bunları
  `accent` / `accentForeground` ile doldurur. Bu yüzden her temanın CSS'inde `--cta` / `--cta-foreground`,
  v4 köprüsünde `--color-cta`, native'de `colors.cta` bulunur. Tipte isteğe bağlı kaldıkları için elle kurulan
  `NativeTheme` nesneleri derlenmeye devam eder. Bileşenler `colors.cta ?? colors.accent` ile okur.
- Tailwind v3 preset: `bg-cta` / `text-cta-foreground`, `hsl(var(--cta, var(--accent)))` değerini kullanır.
  Böylece eski bir `themes.css` ile de çalışır.
- `Button variant="cta"` (web ve RN) artık bu çifti kullanır. Web sınıfları `bg-cta text-cta-foreground` oldu.
- **Yalnız `glowscan`** tanımlar. Açık modda değerler mevcut accent çiftidir (`#EEB4AA` / `#573746`), görünüm
  değişmez. Koyu modda NovaDermIQ CTA'sı kullanılır: `#E39A8C` / `#241012`, kontrast ≈ 8:1. **Görsel değişiklik:**
  GlowScan koyu modda cta butonu biraz daha açık ve sıcak bir şeftali olur, metni koyu kahve olur
  (önceden `#CD958B` / `#120506`).
- Kontrast: `ctaForeground / cta` her tema ve modda ≥ 4.5 olarak test edilir (çözümlenmiş renklerle).
- **Tema köprüsü notu:** GlowScan açık modda artık açık bir `cta` değeri var. `createThemeBridge` / `overrides`
  ile `accent`'i değiştiren uygulamada cta eski değerde kalır. `accent`'i köprülüyorsanız `cta` /
  `ctaForeground`'u da eşleyin. `cta` tanımlamayan temalarda cta yeni accent'i izler.
- `ThemeDefinition.extended` ile `cta` ezilebilir. `NativeThemeProvider overrides={{ colors: { cta } }}` de çalışır.

### QuotaBadge (RN)

- **`mode="remaining"`**: görünen metin kalan haktır (`quotaBadge.remaining`: tr "2 kaldı", en "2 left").
  Okunan cümle `quotaBadge.remainingUsage` ile gelir ("5 hakkın 2 tanesi kaldı"). Kalan 0'ın altına inmez. Ton
  yine kullanıma göre yükselir; doluysa "Kota doldu" eklenir. İki yeni anahtar 11 sözlüğün hepsinde var
  (fr/es/it/pt/pt-BR'de `plural` ile).
- **`valueLabel`**: görünen değer metnini ("3/5" ya da "2 kaldı") doğrudan verir. `label` önek olarak kalır.
  Erişilebilir cümle sözlükten gelmeye devam eder. **Not:** Mevcut `label` prop'u zaten görünen önekti
  ("AI 3/5"). Anlamını değiştirmemek için özel görünen metin ayrı bir prop olarak eklendi (`MetricBar`'daki
  `valueLabel` ile aynı ad).
- **`onPress`** (+ `disabled`, `accessibilityHint`): kök `role="button"` olan bir `Pressable` olur. Dokunma kutusu
  ≥ 44 × 44 pt'dir. Dikeydeki negatif margin sayesinde yerleşim çip yüksekliğinde kalır. Ad kaptadır; iç çip ayrı
  erişilebilir öğe değildir, bu yüzden çift durak oluşmaz. Dahili `ToneChip`'e `accessible` prop'u eklendi.

### Sheet erişilebilirliği (RN)

- **`closeLabel`**: scrim (kapatma) düğmesinin adı. Varsayılan sözlükten gelir (`adaptiveModal.close`, "Kapat").
  `AdaptiveModal`'a da eklendi.
- **Kaçış hareketi**: dialog kapları `onAccessibilityEscape` taşır. iOS'ta iki parmakla Z hareketi `onClose`'u
  çağırır. Snap modu da buna dahildir.
- **Scrim erişilebilir**: `accessibilityViewIsModal` eskiden paneldeydi ve iOS'ta kardeş scrim'i gizliyordu.
  VoiceOver kullanıcısının kapatma düğmesi yoktu. Artık bu prop scrim ile paneli saran kaptadır, scrim
  "Kapat, düğme" olarak okunur. `role="dialog"` ve `aria-modal` panelde kaldı. `dismissable={false}` iken scrim
  native erişilebilirlik ağacından gizlenir ve kaçış hareketi etkisizdir. Bu değişiklik `Sheet`, `Select`,
  `DatePicker`, `ConfirmDialog` / `ConfirmSheet` gibi `AdaptiveModal` kullanan her katmanı kapsar.
- Web eşdeğeri: `Sheet`, `Drawer` ve `Dialog` `closeLabel`'ı zaten alıyordu. Değişiklik gerekmedi.

### KeyboardAwareScreen (RN)

- `scroll={false}` kipi kapta tema zeminini (`colors.background`) uygular. Bu davranış artık belgelendi.
- **`transparent`** (varsayılan false): bu kipte zemini kaldırır, böylece alttaki gradyan ya da görsel görünür.
  `scroll` kipinde etkisizdir, çünkü zemin `Screen`'den gelir.

## 0.5.2 — Dolap entegrasyonu geri bildirimi (+ Fisly modal erişilebilirliği)

Kırıcı API değişikliği yok; tüm eklemeler isteğe bağlıdır. Görsel fark yalnız bir hata düzeltmesinde vardır:
Dialog / AlertDialog / Sheet footer'ı mobil dikey yerleşimde artık düğmeler arasında 8 px bırakır.

### Web paket boyutu: sözlükler bileşen başına (ui)

`lib/messages.ts` tüm `tr` + `en` sözlüğünü (minify ~90 kB) statik import ediyordu ve bağlamın varsayılan değeri
`tr` olduğu için `useDsMessages()` çağıran her bileşen (Dialog dahil) bu sözlüğü her Next sayfasına taşıyordu.

- Metinler 214 ad alanı modülüne bölündü: `src/lib/dict/<ad>.ts` → `export const dialogMessages = { tr, en }`.
  `lib/messages.ts` yalnızca birleştirir (`tr`, `en`, `dsMessages`, `DsMessages` tipi aynı).
- `DsLocaleProvider` ve bağlam (`lib/i18n-core.tsx`) sözlük içermez: yalnız `locale`, Intl etiketi ve tüketicinin
  `messages` override'ını taşır. Bileşenler `useDsMessagesFor({ dialog: dialogMessages })` ile yalnız kendi ad
  alanlarını yükler; `locale === "tr"` ise `tr`, diğer her dilde `en` tabanı + `messages` override'ı (önceki kural).
- **`locale="en"` aynen çalışır** — `en` metinleri de bileşenin ad alanı modülündedir; sağlayıcıya `messages={en}`
  vermek gerekmez (Greetside web-admin vb. değişiklik yapmaz). `en`'i ayrı girişe taşımayı bu yüzden seçmedik.
- `useDsMessages()` herkese açık kalır ve tam sözlüğü döndürür; çağıran tüketici tüm sözlüğü (~98 kB, ad alanı
  sarmalayıcıları dahil; önceden ~90 kB) paketine alır. DS bileşenleri artık onu çağırmaz (kaynak koruyucu testi).

esbuild ölçümü (minify, ESM, react/react-dom harici; "DS payı" = `@wowsyler/ds-ui` dosyalarından gelen bayt):

| Import | Önce (toplam / DS payı) | Sonra (toplam / DS payı) |
|---|---|---|
| `DsLocaleProvider` | 90,8 kB / 90,7 kB | 0,9 kB / 0,9 kB |
| `Dialog` + `DialogContent` + `DialogFooter` | 107,5 kB / 52,4 kB (sözlük 49,8 kB) | 57,7 kB / 2,6 kB (sözlük 0,06 kB) |
| `Button` | 24,8 kB / 1,7 kB | 24,8 kB / 1,8 kB |
| `DropdownMenu` + `DropdownMenuItem` | 103,8 kB / 4,0 kB | 98,8 kB / 0,7 kB |

(Toplamın geri kalanı Radix / lucide / tailwind-merge bağımlılıklarıdır.)

RN (`ui-native`): `DsLocaleProvider` tek başına 19,2 kB sözlük taşıyor (Sheet 10,6 kB). Metro varsayılan olarak
ağaç sallamadığı ve paket `react-native` koşulunda kaynaktan çözüldüğü için bölme kazancı yoktur; bilinçli olarak
değiştirilmedi.

### Ağaç sallama: `displayName` ve `forwardRef` saf (ui)

`package.json` `sideEffects` zaten yalnız `**/*.css` idi; asıl engel modül seviyesindeki `X.displayName = …`
atamaları ve işaretsiz `React.forwardRef(...)` çağrılarıydı. Derleme (tsup `onSuccess`) artık çıktıyı dönüştürür
(`scripts/pure-annotate.ts`):

```js
const DropdownMenuItem = /* @__PURE__ */ Object.assign(/* @__PURE__ */ React.forwardRef(...), {
  displayName: /* @__PURE__ */ (() => DropdownMenuPrimitive.Item.displayName)(),
});
```

- 552 üst seviye çağrı (`forwardRef`, `memo`, `createContext`, `cva`) işaretlenir, 501 atama katlanır; davranış ve
  `displayName` değerleri aynıdır. Kaynakta shadcn kalıbı değişmedi. Satır numaraları korunur (kaynak haritası).
- Doğrulama: `test/tree-shaking.test.ts` dist'i esbuild ile paketler — yalnız `DropdownMenu` + `DropdownMenuItem`
  import edilince diğer alt bileşenler düşer; dist'te üst seviye `X.displayName =` kalmaz.

### Tailwind: `dsUiContentFor` (ui)

`dsUiContent` tüm dist'i taradığı için tüketici Tailwind'i her bileşenin sınıflarını üretiyordu (Dolap ana CSS
38 → 159 kB). Yeni yardımcı yalnız verilen modülleri ve paket içi bağımlılıklarını döndürür:

```ts
import dsUiPreset, { dsUiContentFor } from "@wowsyler/ds-ui/tailwind-preset";
content: ["./src/**/*.{ts,tsx}", ...dsUiContentFor(["button", "card", "dialog", "dropdown-menu", "input", "badge"])],
```

Ölçüm (boş uygulama + bu 6 modül, minify): `dsUiContent` 147 kB (gzip 24 kB) → `dsUiContentFor` 20 kB (gzip 4,7 kB).
Bilinmeyen ad hata fırlatır. `dsUiContent` aynen duruyor. Ayrıntı ve hazır `styles.css` karşılaştırması:
`docs/kurulum.md` §5.

### Card başlık semantiği (ui)

- `CardTitle` varsayılanı **değişmedi** (`div`, geriye uyum). Kart başlığı sayfa başlık hiyerarşisindeyse
  `as="h2"` / `as="h3"` verin — `docs/kullanim-kurallari.md` §5 kontrol listesine eklendi.
- Yeni: `CardDescription as` — `"div"` (varsayılan) · `"p"`. Ref tipi `HTMLDivElement` kaldı. Yeni tip:
  `CardDescriptionProps`, `CardDescriptionElement`.

### Footer aralığı: `gap-2` (ui)

`DialogFooter`, `AlertDialogFooter`, `SheetFooter`: `flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2
rtl:sm:space-x-reverse` → `flex flex-col-reverse gap-2 sm:flex-row sm:justify-end`. Mobil dikey yığında düğmeler
artık 8 px aralıklı (önceden bitişikti); `sm:` ve üstünde yatay aralık aynı (8 px) ve RTL'de `space-x-reverse`
gerekmez. **Tüketici notu:** footer'a shadcn'in eski geçici çözümü `className="gap-2 sm:gap-0"` verdiyseniz
kaldırın — `sm:gap-0` artık yatay aralığı da sıfırlar.

### zh / ja ve Intl dili (ui + ui-native)

- Yeni sözlükler: `@wowsyler/ds-ui/locales/zh`, `…/locales/ja` (RN: `@wowsyler/ds-ui-native/locales/zh|ja`).
  `DsLocale` ve `DS_LOCALES` `"zh"`, `"ja"` içerir; `zh`, `zh-CN`, `zh-Hans`, `zh-TW`, `zh_HK` → `zh`; `ja-JP` → `ja`.
  zh sözlüğü Basitleştirilmiş Çincedir (`zh-TW` metinde de onu kullanır).
- **Hata düzeltmesi — Intl dili:** sözlüğü olmayan dil (`"ko"`) önceden `en`e çözülüp sayı/tarih/ay adlarını da
  `en-US` ile biçimliyordu. Artık metin `en`e düşer ama Intl etiketi istenen dildir: `useDsIntlLocale()` /
  `resolveDsIntlLocale()` → `"ko"`, `"zh-TW"`, `"de-AT"`, bölgesiz yerleşik dilde varsayılan bölge (`"de"` →
  `"de-DE"`, `"zh"` → `"zh-CN"`, `"ja"` → `"ja-JP"`). Geçersiz etiket yerleşik dilin etiketine düşer.
- Etkilenen bileşenler (web): `MonthCalendar`, `Scheduler`, `ResourceTimeline`, `WeeklyHoursEditor`,
  `DateExceptionList`, `QuotaBadge`, `InsightCard`, `MonthYearPicker` (ay adları sözlükte; sözlük `en`e düştüyse ve
  tüketici kendi adlarını vermediyse Intl'den istenen dilde üretilir). RN: `Calendar`, `WeekCalendar`, `DatePicker` (ay/gün adları),
  `ProgressBar`, `ProgressRing`, `DonutChart`, `HorizontalBarChart`, `MetricBar`, `BudgetBar`, `PriceTag`,
  `ScoreBadge`, `Rating`, `TransactionRow`, `CategoryPicker`.
- Bölgeli yerleşik dil artık bölgesini korur: `locale="de-AT"` önceden `de-DE` biçimliyordu, şimdi `de-AT`
  (ör. Avusturya ay adı "Jänner"). Bilinçli düzeltmedir.
- `useDsLocale()` sözlük dilini döndürmeye devam eder (`"ko"` → `"en"`); Intl için `useDsIntlLocale()` kullanın.
- Kapsam dışı (değişmedi): bazı web bileşenleri Intl etiketini sabit `"tr-TR"` ile yazar (Rating, FavoriteButton,
  ProviderCard, AppointmentCard, LogViewer, ActiveFilterChips) ya da `locale` prop'u alır (MakeOfferPanel) —
  bunlar sağlayıcı dilinden bağımsızdır. Web `Calendar` (react-day-picker) ay başlığını `toLocaleString("default")`
  ile tarayıcı dilinden üretir.
  **0.6.0'da çözüldü:** altı bileşen ve `locale`'siz `Calendar` başlığı artık DS dilinden
  ([§ 0.6.0](#060--proje-istekleri-yeni-isteğe-bağlı-apiler)).

### Avatar (ui-native)

- `testID` görsele `${testID}-image`, baş harf yedeğine `${testID}-fallback` olarak iletilir.
- `decorative`: `role="img"` ve erişilebilir ad verilmez, alt ağaç ekran okuyucudan gizlenir (ad hemen yanında
  yazılıyken iki kez okunmasın).
- `initialsCount` (1–3, varsayılan 2 — önceki davranış): "Ayşe Nur Kaya" → 1: `A`, 2: `AK`, 3: `ANK`; tek kelimede
  ilk N harf.
- Tüketicinin `role`, `aria-label`, `accessibilityLabel`'ı varsayılanı ezer (`consumerLabel` sırası). Yalnız
  `accessibilityRole` verilirse varsayılan `role="img"` yazılmaz (RN ≥ 0.71'de `role` onu ezerdi).

### OfflineBanner / Banner (ui-native)

- `OfflineBanner title`: dize başlığı değiştirir, `null` gizler (yalnız mesaj). Verilmezse sözlük başlığı (değişmedi).
- `variant="slim"` (OfflineBanner ve Banner): tek satırlık, başlıksız ince şerit — mesaj tek satıra kırpılır, aksiyon
  ("Tekrar dene") satırın sonunda, glif 18 pt.

### Modal scrim'i VoiceOver'a açık (ui-native, Fisly)

0.5.1'de `accessibilityViewIsModal` scrim + paneli saran kaba taşınmıştı, ama iç `role="dialog"` paneli hâlâ
`aria-modal` taşıyordu; iOS'ta bu da accessibilityViewIsModal'a eşlenir ve kardeş scrim'i (kapatma düğmesi)
VoiceOver'dan gizler. Düzeltme:

- AdaptiveModal (Sheet, ActionSheet, FilterSheet, ConfirmDialog, ConfirmSheet, Select, ContextSwitcher, DatePicker,
  SavedFilterMenu; snap paneli dahil): iç panelden `aria-modal` kaldırıldı; `role="dialog"` ve başlık etiketi kaldı.
- ModalDialog: modal kapsam (`accessibilityViewIsModal` + `onAccessibilityEscape`) dış kaba taşındı, kart
  `aria-modal` taşımaz; scrim `testID="ds-modal-scrim"` aldı ve `dismissable={false}` iken erişilebilirlikten gizlenir.
- Test: scrim `getByRole("button", { name: closeLabel })` ile gizli öğeler dahil edilmeden bulunur,
  `dismissable={false}` iken gizlidir (`test/dolap-0.5.2.test.tsx`; paket testleri react-native-web üzerinde
  koştuğu için RNTL'nin `isHiddenFromAccessibility` kuralı — kardeş modal kapsam gizler — testte uygulanır;
  eski yapıda testler düşer).

## 0.5.3 — contents-automation geri bildirimi, katmanlı CSS düzeltmesi

Kırıcı API değişikliği yok; tüm yeni prop'lar isteğe bağlıdır. Görsel farklar yalnız hata/erişilebilirlik
düzeltmelerindedir (aşağıda "Görsel" satırları). Kaynak: [`geri-bildirim-contents-automation.md`](geri-bildirim-contents-automation.md).

### `styles.layered.css`: iki katman (ui) — Tailwind v4 kullananlar okusun

0.5.2'de tüm DS stilleri tek `@layer ds` katmanındaydı (utilities'in altında). Uygulama da `hidden` kullanınca
uygulamanın `.hidden`'ı DS `Sidebar`'ın `md:block`'unu eziyor, masaüstü kenar çubuğu kayboluyordu; aynı durum DS'in
her `X md:Y` / `X hover:Y` / `X data-[state=on]:Y` çiftinde vardı. Katmansız `styles.css` ise tersini bozuyordu
(DS'in `.flex-col`'u uygulamanın `lg:flex-row`'unu eziyordu).

- Dosya artık `@layer ds` (tema, preflight, base, varyantsız utility'ler) + `@layer ds-variants` (varyantlı
  utility'ler) içerir. Önerilen ilk satır: `@layer theme, base, ds, components, utilities, ds-variants;`.
- 0.5.2'nin beş katmanlı satırı değiştirilmeden de çalışır (`ds-variants` sona eklenir).
- Eski davranış: `@layer theme, base, ds, ds-variants, components, utilities;`.
- Bilinen kalıntı ve Greetside / contents-automation için tam geçiş adımları: [kurulum §6](kurulum.md#6-tailwind-v4-projeleri).
- Kanıt: `pnpm smoke:consumer` v4 tüketicisi (Chromium, 375/1024 px; 0.5.2 sırası ve katmansız `styles.css`
  negatif kontrolleri), `packages/ui/test/layered-css.test.tsx`.

### Erişilebilirlik ve görsel düzeltmeler

- **Alert `appearance="callout"` / `"banner"` (ton zemini):** açıklama `text-muted-foreground` → `text-foreground`
  (ton zemininde 4,1–4,4:1 ölçülüyordu; AA 4,5:1). Kapatma ikonu `text-muted-foreground/70` → `text-muted-foreground`
  (2,5:1 → ≥ 3:1, WCAG 1.4.11). Test: 7 tema × light/dark × 6 ton × sayfa/kart zemini
  (`packages/ui/test/alert-callout-contrast.test.tsx`). **Görsel:** açıklama biraz koyulaşır.
- **RN Banner:** başlık varken mesaj `mutedForeground` yerine `foreground` (aynı tint kontrastı). **Görsel.**
- **Progress:** `value` artık köke iletilir → `aria-valuenow` (önceden hep "belirsiz" okunuyordu).
- **Slider:** yalnız `aria-labelledby` verildiğinde tutamaç (`role="slider"`) adsız kalıyordu; artık bağlanır.
  Yeni `getAriaValueText(value, index)` → `aria-valuetext`.
- **IntegrationCard:** durum noktası dekoratif (`aria-hidden`); her kartta "Çevrimiçi" okunan `role="status"` kalktı.
- **BulkActionBar:** Escape başka bir katman (Dialog, Popover…) tarafından işlendiyse seçim silinmez.
- **Form:** `useFormField` alan durumuna `useFormState({ name })` ile abone olur (React Compiler önbelleğinde
  `setError` sonrası `FormMessage` görünmüyordu); `useFormState` `@wowsyler/ds-ui/form`'dan dışa aktarılır.

### Metinler (13 sözlük)

| Bileşen | Önce | Şimdi |
|---|---|---|
| `CommandList` | cmdk'nin İngilizce "Suggestions" adı (Combobox, TimezoneSelect, AccountSwitcher, MultiSelect, FacetedFilter) | `m.commandPalette.suggestions`; `label` ezer |
| `BarChart` | sabit "Cubuk grafik: …", ham sayı | `m.chart.barSummary`, değerler `Intl.NumberFormat`; yeni `formatValue` |
| `ChatBubble` | sabit sr-only "Kullanici:"/"Asistan:" | `m.chatBubble.speaker`; yeni `speakerLabel` (`null` gizler) |
| `SocialAuthButtons` | sabit "Google ile devam et" | `m.authForm.continueWith(provider)`; yeni `labels` |
| `Alert appearance="banner" tone="primary"` | sabit `aria-label="Duyuru"` | `m.alert.announcement` |
| `Sidebar` (tr) | tr sözlükte İngilizce "Sidebar" / "Displays the mobile sidebar." | "Kenar çubuğu" / "Mobil kenar çubuğunu gösterir." |
| `PlanCard` | — | `m.planCard.notIncluded` (yeni `included: false`) |

Dil varsayılanları sağlayıcıdan: `NumberField` `locale` (önceden sabit "tr-TR"; `currency` varsayılanı "TRY" kalır),
`Meter` ve `LoadMore` sayı biçimi. Sağlayıcısız kullanımda sonuç aynıdır (tr-TR).

### Yeni isteğe bağlı prop'lar

- `QuotaBadge` (web + RN) `escalate={false}`: kullanıma göre ton yükseltmeyi kapatır, ton her zaman `tone`.
  Seviye yine hesaplanır (`data-level`, doluysa "Kota doldu" eki).
- RN `OfflineBanner` `tone` (varsayılan `warning`; `slim` dahil): `tone="neutral"` sakin çevrimdışı şeridi.
  `reconnecting` (info) ve geri-çevrimiçi (success) tonları değişmez. (RN `Banner` zaten `tone` alıyordu.)
- `PlanCard features`: öğe `{ label, included?: boolean }` olabilir; `included: false` onay yerine soluk çizgi +
  ekran okuyucuda "(Dahil değil)". Düz `ReactNode` öğeler aynen çalışır.
- `ResponsiveDialogContent`: `onOpenAutoFocus`, `onCloseAutoFocus`, `onEscapeKeyDown`, `onPointerDownOutside`,
  `onInteractOutside`, `forceMount` tipte de var (çalışma zamanında zaten iletiliyordu).

### Avatar baş harfleri (web + RN)

- RN `deriveInitials(name, count, locale?)`: "harf" artık grafem (`Intl.Segmenter` varsa) ya da kod noktasıdır
  (`Array.from`; Hermes) — "😀 Ali" → "😀A", "𝒜lice" bölünmez. `locale` verilirse `toLocaleUpperCase(locale)`;
  `Avatar` dili `useDsIntlLocale()`'den verir ("ilker" → tr "İ", en "I"). Üçüncü argümansız çağrı eskisi gibi
  `toUpperCase()`. **Davranış:** sağlayıcısız Avatar varsayılan dil tr olduğu için "i" ile başlayan adlarda "İ" gösterir.
- Web'de `Avatar` baş harf türetmez (`AvatarFallback` çocuk alır); aynı hata avatar yedeği türeten bileşenlerdeydi
  (`ProviderCard`, `AccountSwitcher`, `AppointmentCard`, `DeploymentRow`, `MemberRoleRow`: `p[0]` vekil çifti bölüyor,
  dil sabit "tr-TR" ya da yok). Hepsi `src/lib/initials.ts` + `useDsIntlLocale()` kullanır.

### Test ortamında RN uyarısı

`useNativeTheme` sağlayıcı dışında süreç başına bir kez `console.warn` basar; `NODE_ENV === "test"` (Jest, Vitest)
iken artık hiç basmaz (`__DEV__` Jest'te de true olduğu için ayrıca denetlenir). Paketlerde başka `console.*` çağrısı yok.

### Badge erişilebilir adı: kardeşler arasında boşluk

`Badge` bir `<span>`'dir (satır içi). Bir `Label`'ın, düğmenin ya da erişilebilir adı içerikten hesaplanan bir
öğenin içinde başka metinle yan yana koyduğunuzda, aralarına **açık boşluk** yazın. JSX satır sonundaki boşluğu
yutar ve ad bitişik okunur ("İş 1Metin"):

```tsx
// ❌ ad: "İş 1Metin"
<Label htmlFor="t">
  <Badge>İş 1</Badge>
  <span>Metin</span>
</Label>

// ✅ ad: "İş 1 Metin"
<Label htmlFor="t">
  <Badge>İş 1</Badge>{" "}
  <span>Metin</span>
</Label>
```

`gap-*` / `flex` yalnız görsel boşluktur; erişilebilir ada boşluk eklemez.

## 0.6.0 — proje istekleri (yeni isteğe bağlı API'ler)

Kırıcı değişiklik yok; varsayılan görünüm ve DOM değişmez, her şey yeni isteğe bağlı prop/varyanttır. İki istisna
**davranış** düzeltmesidir (aşağıda "Davranış" satırları): sağlayıcı dilini izleyen tarih/sayı biçimleri ve `locale`
verilmeyen `Calendar` başlığı. Kaynak: [`backlog-0.6.md`](backlog-0.6.md),
[`geri-bildirim-contents-automation.md`](geri-bildirim-contents-automation.md) (satır 9, 24, 27, 34, 35, 44, 49, 50, 55).

### Web (`@wowsyler/ds-ui`)

- **Button `loading` + `pendingLabel`.** `disabled`'dan farkı: düğme odakta kalır (`aria-disabled` + `aria-busy`),
  tıklama `onClick`'e ulaşmaz ve `type="submit"` formu yeniden göndermez (yükleme süresince `type="button"`).
  Metnin önünde dekoratif spinner (`motion-safe:animate-spin`). `pendingLabel` görünen metni ve erişilebilir adı
  değiştirir. `asChild` ile yalnız aria durumu verilir (spinner yok, bağlantı gezinmesi engellenmez). Button
  sunucu bileşeni olarak kalır (olay işleyicisi üretilmez).

  ```tsx
  <Button type="submit" loading={isSubmitting} pendingLabel="Kaydediliyor…">Kaydet</Button>
  ```
- **NavTabs `mode="links"`.** Sayfa gezinmesi için: liste `<nav>` (ad: `NavTabsList aria-label`), sekmeler bağlantı,
  etkin olan `aria-current="page"`; sekme rolü, roving tabindex, ok tuşu ve panel bağı yok. `NavTabsItem.href` /
  `NavTabsTab href` düz `<a>`; router bağlantısı için `asChild` (ikon ve rozet bağlantının içine eklenir). `value`
  genellikle geçerli rotadır. Görünüm `tabs` ile birebir.

  ```tsx
  <NavTabs mode="links" value={pathname}>
    <NavTabsList aria-label="Ayarlar">
      <NavTabsTab value="/ayarlar/profil" asChild><Link href="/ayarlar/profil">Profil</Link></NavTabsTab>
    </NavTabsList>
  </NavTabs>
  ```
- **SidebarShell `collapsible`.** Masaüstünde kenar çubuğunun altındaki düğme (`aria-expanded`, `aria-controls`, ad
  sözlükten `m.sidebar.toggle` ya da `toggleLabel`) kenar çubuğunu `w-60` → `w-16` ikon şeridine daraltır
  (`collapsed` / `defaultCollapsed` / `onCollapsedChange`). İçerik `useSidebarShell()` (istemci) ya da
  `group-data-[collapsed=true]/sidebar-shell:` sınıflarıyla uyarlanır. Durum ayrı istemci modülündedir:
  `collapsible` verilmeyen `SidebarShell` sunucu bileşeni ve DOM'u aynen kalır. Mobil çekmece kapsam dışı
  (`SidebarProvider` + `Sidebar` önerilen yol olmaya devam ediyor).
- **ListRow `wrap` ve `as="button"`.** `wrap`: başlık/alt başlık satır kırar, meta daralıp sarar (en çok %50).
  `as="button"`: yerel `<button type="button">` (form içinde güvenli, `disabled`, yerel klavye); iç öğeler blok
  `<span>` olur. Varsayılan (`div` + `role="button"`) değişmedi; ref tipi `HTMLDivElement` kalır.
- **ToggleCard `disabledReason`.** Pasif kartta gerekçe kartın içinde tam opaklıkta görünür ve `aria-describedby` ile
  karta bağlanır (pasif kart işaretçi olayı almadığı için tooltip değil). Opaklık bu durumda kökte değil parçalardadır;
  gerekçesiz pasif kart önceki gibi.
- **CursorPagination `showPrevious={false}`.** Yalnız-ileri kip: "Önceki" düğmesi render edilmez.
- **Combobox `aria-describedby`.** Tetiğe iletilir; `FormControl` içinde `FormDescription` / `FormMessage` bağı artık
  kaybolmuyor (önceden düşüyordu).
- **DatePicker / DateRangePicker dili DS dilinden.** Yeni `DatePicker locale` (date-fns `Locale`; DateRangePicker'da
  zaten vardı). Verilmezse:

  | DS dili (`DsLocaleProvider locale`) | date-fns yerel ayarı | Tetik metni / takvim başlığı |
  |---|---|---|
  | sağlayıcı yok, `tr` | `tr` (önceki davranış) | "20 Temmuz 2026" |
  | `en` (`en-US`) | `enUS` | "20 July 2026" |
  | diğer (`de`, `fr`, …, `en-GB`, `ko`) | yok | `Intl`: "20. Juli 2026"; hafta pazar başlar, gün düğmesi adları İngilizce |

  Tam yerelleştirme (hafta başlangıcı, gün/gezinme düğmesi adları, `dateFormat` kalıbı) için dili verin:
  `import { de } from "react-day-picker/locale"` (date-fns `de` + takvim etiketleri) → `<DatePicker locale={de} />`.
  Bu import için uygulamada `react-day-picker` (ya da yalnız date-fns için `date-fns`) bağımlılığı gerekir (pnpm katı
  çözümleme); ds-ui ile aynı ana sürümü kullanın (`react-day-picker@^10`, `date-fns@^4`).
  **Paket boyutu:** yalnız zaten paketteki `tr` ve `en-US` eşlenir; diğer diller tembel yüklenmez, tüketici verir.
  Ölçüm (esbuild, minify, react/radix/lucide hariç): DatePicker 84,4 → 85,6 kB (+1,2), DateRangePicker 87,0 → 88,7 kB
  (+1,7; ön ayar sözlüğü dahil), Calendar 75,3 → 76,3 kB (+1,0); date-fns locale baytı değişmedi (13,2 kB, tr + en-US).
  13 DS dilinin date-fns yerel ayarlarını gömmek ~91 kB, tüm `date-fns/locale` ~781 kB olurdu.
  `dateFormat` / `formatString` verilmezse ve date-fns yerel ayarı yoksa tarih `Intl` ile yazılır.
- **DateRangePicker ön ayar adları sözlükte (13 dil).** `presets` verilmeyince varsayılan beş kısayol
  `m.dateRangePicker.presetLabels` ile etiketlenir. Dışa aktarılan `dateRangePickerPresets` sabiti (Türkçe) değişmedi.
- **Davranış — sabit `"tr-TR"` kaldırıldı:** `Rating` (değer), `FavoriteButton` (sayaç), `ProviderCard` (yorum sayısı),
  `AppointmentCard` (tarih/saat ve erişilebilir ad), `LogViewer` (zaman damgası, 24 saat korunur), `ActiveFilterChips`
  (sonuç sayısı) biçimi `useDsIntlLocale()`'den. Sağlayıcısız sonuç aynıdır (tr-TR); `DsLocaleProvider locale="en"`
  kullanan uygulamada artık "1,234" / "4.5" / "Monday, July 20" görünür.
- **Davranış — Calendar ay başlığı:** date-fns `locale` verilmeyen `Calendar`'da ay başlığı, ay listesi
  (`captionLayout="dropdown"`) ve gün adları DS dilinden `Intl` ile üretilir (sağlayıcısız "Temmuz 2026", "Paz Pzt …").
  Önceden react-day-picker'ın İngilizce varsayılanıydı ("July 2026", "Su Mo"), ay listesi tarayıcı dilindeydi.
  Hafta başlangıcı ve gün düğmesi adları değişmedi (pazar, İngilizce); Türkçe takvim için `locale={tr}` verin.
  `locale` ya da `formatters` verilen Calendar (DatePicker, DateRangePicker dahil) etkilenmez.

### Native (`@wowsyler/ds-ui-native`)

- **Banner / OfflineBanner `icon={false}`** ton çipini gizler (zaten çalışıyordu, artık belgeli ve testli; ayrı
  `showIcon` prop'u eklenmedi: aynı iş için ikinci ad olurdu).
- **Banner / OfflineBanner `role` + `aria-live` ezmesi.** Varsayılan tondan (warning/destructive `alert` + `assertive`,
  diğerleri `summary` + `polite`). Ör. acil olmayan uyarı: `role="alert" aria-live="polite"`. OfflineBanner'da
  `aria-live` hem şeride hem `status` kabına uygulanır.
- **Banner / OfflineBanner `variant="compact"`** — zeminsiz, kenarlıksız, ortalı `xs` soluk metin (başlıksız; metin
  sarar). Soluk metin sayfa ve kart zemininde ≥ 4,5:1 (ton zemini olmadığı için; 7 tema × 2 mod testli).
  **`bordered={false}`** card/strip/slim kenarlığını kaldırır (ton zemini kalır).
- **QuotaBadge `detail`, `numberOfLines`, `live`.** `detail` ikinci satırdır (ör. "1 Ocak'ta yenilenir"; erişilebilir
  cümlenin sonuna eklenir). `numberOfLines={0}` uzun çevirileri kesmez. Her ikisinde çip sabit yükseklik yerine
  `minHeight` + köşe `radius.md` kullanır. `live` kibar canlı bölge (`aria-live="polite"`; basılabilir çipte kapta).
- **Button `minHeight`, `destructiveOutline`, `align="start"`, `pendingLabel`.** `minHeight={48}`: yüzey ve dokunma
  kutusu en az 48 (boyut yüksekliğinin altına inmez). `destructiveOutline`: zeminsiz, `destructive` kenarlık,
  `destructiveSubtleForeground` metin (zemin/kartta ≥ 4,5:1; `destructive` metin olarak bazı koyu temalarda 3,1'e iniyor).
  `align="start"`: ikon + metin başa yaslı (tam genişlik liste eylemleri; yerleşimi belirleyen `layout`'tan ayrı).
  `pendingLabel`: yüklenirken spinner yanında metin ve erişilebilir ad (tüketici `aria-label` / `accessibilityLabel`
  yine önceliklidir).
- **Chip `role="checkbox" | "radio"`.** Seçim `aria-checked` ile okunur (`aria-pressed` yerine); radio için kabı
  `role="radiogroup"` yapın. Chip'in adı artık `consumerLabel` sırasıyla (`aria-label` → `accessibilityLabel` → `label`).
  **Erişilebilirlik düzeltmesi:** basılabilir Chip'in dokunma kutusu artık genişlikte de ≥ 44 pt (`minWidth`; tek harfli
  "S"/"M" çipleri 31–35 pt kalıyordu, 0.6 story'sinde responsive denetim yakaladı). Hap yüzey ortalanır, görsel boyutu
  değişmez; 44 pt'den dar çiplerin yerleşim kutusu 44 pt olur.
- **KeyboardAwareScreen `behavior`** (`"padding" | "height" | "position" | "none"`); varsayılan iOS `padding`, Android
  `height` (değişmedi). Android edge-to-edge / `softwareKeyboardLayoutMode: "resize"` ile çift kaydırmada `"none"`.
  `scroll={false}` kipinde `padded` ve `maxContentWidth` **yalnız açıkça verilirse** uygulanır (önceden yok sayılırdı;
  verilmeyince kap eskisi gibi çıplak).

### Kapsam dışı bırakılanlar

- Tüm date-fns dillerinin gömülmesi ya da tembel yüklenmesi (dinamik `import()` SSR'de dil değişiminde titreme ve
  tüketici paketleyicisinde 13 ek parça yaratır); yerine açık `locale` prop'u + `Intl` yedeği.
- `Calendar` hafta başlangıcının DS dilinden türetilmesi (`tr` date-fns yerel ayarını her takvime ~6 kB ekler).
- SidebarShell mobil çekmece ve çerezde kalıcı durum (backlog maddesi yalnız daraltma).
- Banner `showIcon` (alias); Combobox seçenek `description` (backlog'da yok).

## 0.7.0 — proje boşlukları (contents-automation 2026-12-08, Dolap)

Kırıcı değişiklik yok; yeni her şey isteğe bağlı prop'tur ve varsayılan görünüm değişmez. Aşağıdaki **Davranış**
satırları bilinçli düzeltmelerdir (erişilebilirlik / hidrasyon / sabit metin hataları). Kaynak:
[`backlog-0.6.md` § Sonraki sürüm adayları](backlog-0.6.md#sonraki-sürüm-adayları-060-sonrası-geri-bildirim),
[`geri-bildirim-contents-automation.md` § 0.7.0](geri-bildirim-contents-automation.md#070--2026-12-08-satırları).
Testler: `packages/ui/test/backlog-0.7.test.tsx`, `packages/ui/test/qr-encode.test.tsx`,
`packages/ui-native/test/backlog-0.7.test.tsx`.

### Web (`@wowsyler/ds-ui`)

- **LanguageSelector.** Seçenekler `menuitemradio` + `aria-checked` (seçili dil ekran okuyucuda "seçili" duyurulur;
  görünüm aynı, onay işareti korunur). Yerel ad satırı `lang` taşır (`option.lang`, verilmezse `value`; `value` bir
  BCP 47 etiketi değilse `lang` verin). Yeni `modal` (varsayılan `true`, Radix): üst çubukta kaydırma/odak kilidi
  istenmiyorsa `modal={false}`.
- **ThemeModeToggle `onModeChange(mode)`** — kullanıcı seçimi (ör. profile kaydetme); `setMode`'dan sonra çağrılır.
  **Davranış — hidrasyon (React 418):** `mode="system"` iken sunucu kullanıcının sistem temasını bilemez; ad ve ikon
  artık hidrasyon bitene dek `resolvedMode`'dan türetilmez: nötr ad (`m.themeToggle.toggle`, "Koyu/açık modu
  değiştir", 13 dil) + `.dark` sınıfına bağlı CSS ikonları, ardından gerçek mod. Açık `light`/`dark` modunda ve yalnız
  istemcide render edilen ağaçta çıktı önceki gibidir. `ThemeModeToggleProps` dışa aktarıldı.
- **MultiSelect** `aria-describedby` tetikleyiciye iletilir (`FormControl` bağı). Örnek başına `removeLabel`
  (metin ya da `(item) => string`) ve `selectedLabel` (metin sayaçtaki sözcüğü, `(count, max) => …` satırı
  değiştirir); verilmezse sözlük.
- **Combobox seçenek `description`** — ikinci, soluk satır (ör. model kimliği). Seçeneğin adı `label`, açıklaması
  `aria-describedby`; aramada da eşleşir. Açıklamasız seçeneklerin DOM'u değişmedi.
- **TimezoneSelect** `id`, `aria-label`, `aria-labelledby`, `aria-describedby` tetiğe iletilir; `FormControl` /
  `<label htmlFor>` ile çalışır. Görünür etiket bağı varken sözlükteki "Saat dilimi seçici" adı yazılmaz; bağsız
  kullanım önceki gibi.
- **TagInput** örnek başına `removeLabel` (metin ya da `(tag) => string`) ve görünür "Ekle" düğmesi
  (`showAddButton`, metin/ad `addLabel` ya da sözlük `m.tagInput.addButton`, 13 dil). Düğme kutunun sonundadır,
  giriş boşken pasiftir, odağı girişten almaz; dokunmatikte `touch-hitbox` ile ≥ 44 px.
- **FormWizard** örnek başına grup adı `label` (sözlüğü ezer; `aria-label`/`aria-labelledby` yine önceliklidir),
  adım listesinin adı `stepListLabel` (liste zaten `<ol>` + geçerli adım `aria-current="step"`), `showStepList={false}`
  listeyi gizler. **Davranış — odak:** adım değişince (ilk render hariç; Geri/İleri ya da denetimli `step`) odak adım
  başlığına (`h3 tabIndex={-1}`) taşınır, ekran okuyucu yeni adımı duyurur. Eski davranış:
  `focusHeadingOnStepChange={false}`.
- **MonthCalendar `timeZone`** (IANA, ör. `"Europe/Istanbul"`): etkinliğin günü ve "bugün" bu dilimde hesaplanır
  (ızgara takvim günleridir). Etkinlikte `dayKey: "YYYY-MM-DD"` verilirse türetilmez (tüm gün etkinlikleri). Yeni
  dışa aktarım `getDayKey(date, timeZone?)` — yalnız `Intl`, yeni bağımlılık yok. Gün bağlamında `dayKey`
  (`renderDay`, `getDayLabel`). **`getDayLabel(date, context)`** hücrenin erişilebilir adını değiştirir (varsayılan
  "<tam tarih>, <n etkinlik>").

  ```tsx
  <MonthCalendar timeZone={user.timeZone} events={events} getDayLabel={(d, c) => `${fmt(d)}, ${c.events.length} oluşum`} />
  ```
- **LightboxViewer video öğesi** — `{ type: "video", src, poster, alt, tracks? }`. Açıkken yerel `<video controls>`
  (`alt` erişilebilir adı, `poster` kapak, `tracks` altyazı). Klavye: odak videodayken oklar/Home/End/boşluk/+/-
  tarayıcının video denetimlerinde kalır, Escape yine kapatır; odak tuzağı videoyu içerir. Zoom düğmesi videoda yok;
  öğe değişince video durur. Tetik ızgarası ve küçük resim şeridi kapaktan (`thumbnail` → `poster`) çizilir, oynat
  işareti görünür; adlar `m.lightbox.openVideo` / `videoThumbnail` (13 dil).
- **HeatCalendar tarihli kip** — `days={[{ date, value, tooltip? }]}` (`Date` ya da `"YYYY-MM-DD"`). Izgara
  `weekStartsOn`'dan (varsayılan pazartesi) başlayan haftalara dizilir; aralık (`start`/`end`, verilmezse ilk/son gün)
  dışındaki hücreler boştur; hücre ipucu (`title`) tarih + değer ya da `tooltip`; sr-only veri tablosu tarih satırlı
  (Tarih · Değer). **`thresholds`** ham değeri kademeye çevirir (`[1, 3, 6, 10]` ya da `"auto"`), iki kipte de; yoksa
  değerler 0–4 kademedir. `values` kipi ve görünüm değişmedi (`values` artık isteğe bağlı). Yardımcı
  `heatCalendarLevel(value, thresholds, max)`.
- **QrCode `scannable` — gerçek QR kodlama.** Varsayılan değişmedi: `scannable` verilmeyen QrCode önceki gibi
  dekoratif desen çizer (taranamaz). `scannable` ile `value` ISO/IEC 18004'e göre kodlanır: bayt kipi (UTF-8), sürüm
  1–40 otomatik (en küçük sığan), Reed–Solomon, 8 maske + N1–N4 cezası. Kodlayıcı bağımlılıksız
  (`src/lib/qr-encode.ts`); yeni paket yok. `errorCorrection` (`"L" | "M" | "Q" | "H"`, varsayılan `"M"`); `logo`
  verilince düzey her zaman `"H"` olur ve logo kodun ~%20'lik merkezine oturur. `quietZone` varsayılan 4 modül
  (standardın alt sınırı); bu kipte `modules` yok sayılır. Değer sığmazsa kod çizilmez: kökte
  `data-qr-error="too-long"` ve geliştirmede `console.warn`. Doğrulama: başvuru kodlayıcıyla (node-qrcode, yalnız
  geçici) 400 metin × 8 maske = 3200 matris ve otomatik maskede 400/400 modül modül birebir (tüm sürüm × düzey
  çiftleri), jsQR ile 360/360 çözme; altın matrisler testte.

  ```tsx
  <QrCode value={otpauthUri} scannable showActions={false} aria-label="İki adımlı doğrulama QR kodu" />
  ```
- **SidebarTrigger** `aria-expanded` (masaüstü `open`, mobil çekmece `openMobile`) ve `aria-controls` (Sidebar
  panelinin kimliği; mobilde yalnız çekmece açıkken). Kendi `aria-controls` / `aria-expanded`'iniz önceliklidir;
  `Sidebar`'a kendi `id`'nizi verdiyseniz tetiğe `aria-controls` olarak da verin.
- **PasswordInput `inputClassName`** iç `<input>`'a gider (`className` kapsayıcıda kalır), göz düğmesi payı (`pe-10`)
  korunur: `inputClassName="h-11"`.
- **Davranış — IntegrationCard:** `action` ve yeni `onAction(connected)` verilmezse düğme **çizilmez** (önceden
  tıklama işleyicisi olmayan etkisiz "Bağla"/"Yönet" düğmesi çiziliyordu). Varsayılan düğme için `onAction` verin;
  kendi düğmeleriniz için `action` slotu (önceliklidir), düğmesiz kart için hiçbiri (`action={false}` de olur).
- **Davranış — CountdownTimer `inline` gün eki** sözlükten: `m.countdownTimer.daysShort(n)` (13 dil, CLDR dar birim:
  tr "3g" — önceki ile aynı —, en "3d", de "3 T", fr "3j", it "3gg", pl "3 d.", zh "3天", ja "3日" …). Önceden her
  dilde sabit Türkçe "g".

### Native (`@wowsyler/ds-ui-native`)

- **Chip `trailing`** — çipin sonunda ayrı öğe (ör. kendi `aria-label`'ı ve ≥ 44 pt kutusu olan × kaldırma düğmesi:
  `IconButton size="sm"`). Öğe çipin basılabilir alanının içine değil yanına çizilir (iç içe basılabilir öğe
  VoiceOver'da ulaşılamaz olurdu); dış satır `style`'ı alır, hap zemini arkada mutlak konumlu katmandır, ana
  Pressable rolünü/adını/`onPress`'i korur. `trailing` verilmeyen çipin ağacı değişmez.
- **Chip `size="sm"`** — 12 pt metin, 28 pt hap; dokunma kutusu yine ≥ 44 pt. Varsayılan `md` değişmedi.
- **Görsel düzeltme — Chip `disabled`:** hap yüzeyi `opacity.disabled` (0,5) ile soluklaşır (önceden etkin gibi
  görünüyordu); `trailing` kipinde satırın tamamı.
- **Chip `announceSelected`** (`role="radio"`): seçim `aria-checked`'in yanında native'de
  `accessibilityState.selected` olarak da bildirilir. Web'de radio rolünde `aria-selected` geçersiz ARIA olduğundan
  eklenmez.
- **Screen / KeyboardAwareScreen `scrollRef`** — `scroll` kipindeki ScrollView'ın ref'i (ör. "kaydet ve yenisini
  ekle" sonrası `scrollTo({ y: 0 })`).
- **`scrollViewProps.style`** artık kabul edilir (ScrollView'ın kendi stili); **`contentProps`** `scroll` olmayan
  kipte iç içerik View'ına ek prop'lar (testID, onLayout…). İçerik stili yine `contentContainerStyle`. NativeWind
  sınıfı için: `cssInterop(Screen, { contentContainerClassName: "contentContainerStyle" })`.
- **Güvenli alan:** JS yığın başlığı altında çift üst boşluk için mevcut `edges` kullanılır: `edges={["bottom"]}`
  (hiçbiri: `edges={[]}`). `KeyboardAwareScreen scroll={false}` kipinde `edges` artık açıkça verilirse uygulanır
  (içerik + footer); verilmezse önceki gibi boşluk yok.

### Kapsam dışı bırakılanlar

- RN `safeAreaEdges` prop'u: mevcut `edges` ile aynı iş; takma ad eklenmez (kullanıcı kararı, 2026-12-04).
- QrCode'un varsayılan olarak gerçek kodlamaya geçmesi: görünür deseni değiştirir; gerçek kod `scannable` ile.
- Kodlayıcıda alfanümerik/sayısal/kanji kipleri ve ECI: yalnız bayt kipi (UTF-8) — tüm tarayıcı uygulamaları okur;
  kod biraz büyük olabilir.
- `LightboxViewer` özel video denetimleri: tarayıcının yerel denetimleri klavye ve ekran okuyucu desteğini zaten
  verir.
- `FormWizard` başlık düzeyi prop'u (`h3` sabit) ve "İleri"de doğrulama: denetimli `step` + `onStepChange` ile
  uygulama doğrular.

## 0.11.0 — ürünlerin ortak kalıpları

Yalnız ekleme; mevcut bileşenlerin görünümü, davranışı ve API'si değişmedi. Ürünlerde ayrı ayrı yazılmış altı kalıp
pakete girdi. Hepsi yalnız arayüzdür: istek, saklama ve doğrulama uygulamada kalır.

| Bileşen | Giriş | Yerine geçtiği uygulama kodu |
|---|---|---|
| `CookieConsentBanner`, `CookiePreferencesDialog` | kök | çerez bandı ve tercih penceresi |
| `DestructiveConfirmDialog` | kök | adı yazarak silme onayı |
| `ResendAction`, `EmailVerificationBanner` (web + RN) | kök | "tekrar gönder" + geri sayım, doğrulama şeridi |
| `FaqList` | `/marketing` | `<details>` tabanlı SSS |
| `PlanComparisonTable`, `BillingPeriodToggle` | `/marketing` | plan tablosu, aylık/yıllık geçişi |
| `TwoFactorSetup`, `RecoveryCodes` | kök | 2FA kurulumu, kurtarma kodları |

- **`dsUiContentFor([...])` kullanan uygulamalar** yeni bileşenin dosya adını listeye ekler (ör. `"cookie-consent"`);
  yoksa bileşen stilsiz çizilir, hata vermez.
- `DestructiveConfirmDialog` `onConfirm` `false` döndürürse (ya da `false` ile çözülürse) açık kalır; sunucu hatasını
  `error` ile gösterin. Reddedilen Promise yutulmaz.
- `ResendAction` / `EmailVerificationBanner` `onResend` `{ retryAfter, error }` döndürebilir; 429 yanıtındaki
  `Retry-After` böyle geri sayıma bağlanır.
- **`LanguageSelector` / `LanguageSelectorTrigger` `variant="full"` (hata düzeltmesi, görünüm aynı):** ad ile kod
  arasında boşluk metni yoktu, görünen metin "EnglishEN" okunuyor ve axe `label-content-name-mismatch` veriyordu.
  `nativeName` sonuna boşluk eklemek gibi geçici çözümler kaldırılabilir.

## 0.7.5

- **Steps `variant="emphasis"` dar ekran düzeni (hata düzeltmesi; FormWizard adım listesi bunu kullanır):** yatay
  düzende başlıklar artık kelime sınırında kırılıyor ve açıklamalar `sm` altında gizleniyor (default varyantla aynı).
  Önceden 375 px'te ve dar kaplarda (ör. kenar çubuğu yanında 9 adım) başlık/açıklamalar üst üste biniyordu. Çok adımlı
  sihirbazı dar bir kapta gösteriyorsanız `showStepList={false}` ya da kap genişliğine göre gizleme hâlâ önerilir.
- **Native BudgetBar `fractionDigits`** (varsayılan 0, önceki davranış): üst satırdaki "harcanan / limit" tutarlarının
  ondalık hanesi. Finans uygulamaları `fractionDigits={2}` verir ("397,50 € / 500,00 €").

## 0.7.4 — hata metni kontrastı (`--destructive-text`)

Kırıcı değişiklik yok; sınıf adları aynı (`text-destructive` tailwind-merge'de değişmez). **Görünür değişiklik:**
hata metni (`text-destructive`: FormMessage, Alert, menü "Sil" öğeleri, `bg-destructive/10`–`/15` chip ve rozetleri,
native `Text color="destructive"`, alan hataları) **koyu modda belirgin biçimde açılır**, açık modda **biraz koyulaşır**.
Dolgular (`bg-destructive`, `border-destructive`, `ring-destructive`, `fill-`/`stroke-destructive`, dolu destructive
Button/Badge) değişmez.

- **Neden:** `destructive` bir dolgu rengidir. Metin olarak koyu modda AA'nın altındaydı (dolap/dark `#B91C1C` /
  `#09090B` = 3,07:1, en düşük `muted` üzerinde 2,30:1). Yeni türetilmiş token `destructiveText` (`--destructive-text`)
  her temada background/card/popover, bunların `/10`–`/15` destructive tint'i, `muted` ve `destructiveSubtle`
  üzerinde ≥ 4,5:1'dir (en düşük 4,52:1). Zaten yeten yerde `destructive` ile aynı kalır (textmanipulator/dark).
- **Tailwind v3 preset:** `textColor.destructive` → `hsl(var(--destructive-text))`; `colors.destructive` (dolgu)
  aynı. Preset'i kullanan tüm tüketiciler ve `@wowsyler/ds-ui/styles.css` düzeltmeyi otomatik alır.
- **Tailwind v4** (0.12'de değişti: köprü `text-destructive`'i de metin-güvenli tokena bağlar): bu sürümde
  `text-destructive` v4'te hâlâ dolgu rengidir.
  Hata metni için `text-destructive-text` (`--color-destructive-text`) kullanın.
- **Native:** `theme.colors.destructiveText` eklendi; DS bileşenleri metin ve ikon için onu kullanır. Kendi
  bileşenlerinizde `color: colors.destructive` yazdıysanız `colors.destructiveText`'e geçin (zemin/kenarlık için
  `destructive` kalır).
- **Özel CSS:** `color: hsl(var(--destructive))` yerine `hsl(var(--destructive-text))`.

| Tema | light `destructive` → metin | dark `destructive` → metin |
|---|---|---|
| deploylens | `#E31313` → `#C81111` | `#DC2626` → `#E66363` |
| dolap | `#E31313` → `#C81111` | `#B91C1C` → `#D47272` |
| randevu | `#DC2626` → `#C62222` | `#E31313` → `#EC5F5F` |
| glowscan | `#E7000B` → `#C20009` | `#E81713` → `#EE5855` |
| fisly | `#DC2626` → `#C22121` | `#EF4444` → `#F15E5E` |
| textmanipulator | `#DC2626` → `#C62222` | `#F87171` (aynı) |
| inspectrelease | `#D81313` → `#C71111` | `#E7556E` (aynı) |

Açık moddaki koyulaşma, `bg-destructive/15` chip'leri ve `destructiveSubtle` üzerindeki metnin (önceden ~3,8–4,1:1)
AA'ya çıkması içindir.

- **Kendi `--destructive` değerini tanımlayan tüketiciler:** preset `text-destructive`'i `--destructive-text`'e bağlar.
  Paletinizde `--destructive`'i ezip `--destructive-text`'i tanımlamazsanız hata metni DS tema değerini alır ve
  paletinizle uyuşmayabilir. Kendi `--destructive`'iniz zaten metin olarak AA ise `--destructive-text: var(--destructive);`
  yazın (InspectRelease böyle yapıyor); değilse AA bir değer verin. `.dark` sınıfı yerine `prefers-color-scheme` kullanan
  uygulamalar koyu değeri kendi koyu bloklarına da koymalı.

## 0.7.3

- **Native, ortalanmış kaplarda düğme hizası (hata düzeltmesi):** `ErrorState` "Tekrar dene", `LockedOverlay` kilit açma
  ve `OnboardingCarousel` ileri düğmeleri artık `layout="auto"` ile kabı izliyor. Önceden Button'ın varsayılan
  `alignSelf: flex-start`'ı kabın `alignItems: center`'ını ezip düğmeyi sola yaslıyordu. Kendi ortalanmış kabınıza
  koyduğunuz Button'larda da `layout="auto"` verin.

## 0.7.2

- **FormWizard `headingLevel`** (2–6, varsayılan 3): adım başlığının seviyesi. Sayfada `h1`'den sonra doğrudan
  sihirbaz geliyorsa `headingLevel={2}` verin; aksi halde axe `heading-order` (WCAG 1.3.1) uyarır. Varsayılan
  değişmedi.

## 0.7.1 — erişilebilirlik yaması (contents-automation 2026-12-09)

Kırıcı değişiklik yok; yeni prop'lar isteğe bağlıdır, varsayılan görünüm ve sözlük değişmez (yeni metin anahtarı yok).
**Davranış** satırları erişilebilirlik / olay hatası düzeltmeleridir. Kaynak:
[`backlog-0.6.md` § 0.7.1 adayları](backlog-0.6.md#071-adayları-070-sonrası-geri-bildirim-contents-automation-2026-12-09),
[`geri-bildirim-contents-automation.md` § 0.7.1](geri-bildirim-contents-automation.md#071--2026-12-09-satırları).
Testler: `packages/ui/test/backlog-0.7.1.test.tsx`.

### Web (`@wowsyler/ds-ui`)

- **MultiSelect — seçili satır duyurulur.** Her seçenek `aria-checked` taşır (seçiliyse `true`, değilse `false`).
  cmdk `aria-selected`'ı klavye vurgusu (aktif satır) için kullandığından seçim ayrı öznitelikle verilir; liste
  `aria-multiselectable` almaz, seçeneğin adı değişmez (`getByRole("option", { name })` sorguları etkilenmez). Görünür
  onay işareti korunur. "Ekle" (`creatable`) satırı bir eylemdir, `aria-checked` almaz.
- **Davranış — FormWizard `loading`.** İleri/Tamamla düğmesi artık 0.6 Button `loading` + `pendingLabel` ile çizilir:
  `disabled` değil, `aria-busy="true"` + `aria-disabled="true"`, odak düğmede kalır, tıklama `onComplete`'e ulaşmaz.
  Metin ve ad örnek başına **`loadingLabel`** (verilmezse sözlük `m.formWizard.submitting`). Geri düğmesi yüklenirken
  önceki gibi pasiftir; `canProceed={false}` yine `disabled`. Testlerinizde yükleniyor durumunda `toBeDisabled()` yerine
  `toHaveAttribute("aria-busy", "true")` kullanın.

  ```tsx
  <FormWizard steps={steps} loading={saving} loadingLabel="Proje oluşturuluyor…" onComplete={save} />
  ```
- **Davranış — MonthCalendar `renderDay`.** Gün içeriğindeki etkileşimli öğelere (`button`, `a[href]`, `input`,
  `select`, `textarea`, `label`, `[role=button]`, `[role=link]`, `[contenteditable]`) — ya da içlerindeki ikon/metne —
  tıklama artık hücrenin seçimine kabarmaz: öğenin işleyicisi çalışır, `onValueChange` çağrılmaz. Hücredeki düz metne
  tıklama günü önceki gibi seçer. `e.stopPropagation()` geçici çözümü gereksiz (zararsız). Klavye gezinmesi hücrede
  kaldığı için içerikteki düğmelere `tabIndex={-1}` verin (yerleşik etkinlik düğmeleri gibi).
- **Combobox `allowDeselect`** — varsayılan `true` (önceki davranış: seçili seçeneği yeniden seçmek değeri `""` yapar).
  `allowDeselect={false}`: değer korunur, liste kapanır, `onValueChange` çağrılmaz. **`listLabel`** liste kutusunun
  (`listbox`) erişilebilir adı (örnek başına; verilmezse sözlük `m.commandPalette.suggestions`).
- **HeatCalendar `formatSummary(summary, stats)`** — ızgaranın özet adını (`role="img"` `aria-label`) değiştirir.
  `stats`: `{ label, weeks, days, activeDays, total }` (`total` aralıktaki ham değerlerin toplamı, iki kipte de).
  Verilmezse özet değişmez. Yeni tip `HeatCalendarSummaryStats`.

  ```tsx
  <HeatCalendar days={days} formatSummary={(s, { total }) => `${s}, ${total} yayın`} />
  ```

### Native (`@wowsyler/ds-ui-native`) ve tokens

Değişiklik yok (sabit sürüm grubu).
