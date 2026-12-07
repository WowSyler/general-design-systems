# @wowsyler/ds-ui-native

## 0.5.1

### Patch Changes

- 530ec24: Tüketici uygulama geri bildirimi (0.5.1). Tüm eklemeler isteğe bağlı, varsayılan görünüm değişmedi (ayrıntı: `docs/migration-0.2.md` → "0.5.1").

  - **tokens**: isteğe bağlı `cta` / `ctaForeground` renk token'ı. Tanımlamayan tema `accent` çiftine düşer. CSS `--cta`, v4 köprüsü ve native `colors.cta` her temada bulunur; v3 preset `bg-cta` / `text-cta-foreground` (eski CSS için accent'e düşer). Yalnız `glowscan` tanımlar: açık mod mevcut accent çifti, koyu mod `#E39A8C` / `#241012` (≈ 8:1).
  - **ui**: `Button variant="cta"` artık `bg-cta text-cta-foreground` kullanır (glowscan koyu dışında görünüm aynı).
  - **ui-native**:
    - Tüketicinin `aria-label` / `accessibilityLabel`'ı sözlük adını ezer: ScoreBadge, StatusChip, MetricBar, Badge, StatCard. BudgetBar, QuotaBadge, SkinMetricCard ve MoneyText bu prop'ları yeni alıyor.
    - ScoreBadge `size` (sm · md · lg) ve `shape="circle"` (40 · 56 · 72 pt).
    - Button `numberOfLines` (1 dışında `minHeight` + sarma), ghost `tone="primary"`, `layout="auto"`, `pressScale` (Animated, hareketi azalt'a uyar). `cta` varyantı yeni token'ı kullanır.
    - QuotaBadge `mode="remaining"` (11 dilde yeni sözlük anahtarları), `valueLabel`, `onPress` (role button, ≥ 44 pt).
    - Sheet / AdaptiveModal: `closeLabel` eklendi. `onAccessibilityEscape` ile kapanır. Modal kapsamı artık scrim'i de içerir, bu yüzden VoiceOver kapatma düğmesine ulaşır.
    - KeyboardAwareScreen `transparent` (`scroll={false}` kipinde zemini kaldırır).

- Updated dependencies [530ec24]
  - @wowsyler/ds-tokens@0.5.1

## 0.5.0

### Patch Changes

- Updated dependencies [521963a]
  - @wowsyler/ds-tokens@0.5.0

## 0.4.2

### Patch Changes

- 6c499fd: NovaDermIQ, InspectRelease ve Fisly geri bildirimi (0.4.2). Ayrıntı: docs/migration-0.2.md "## 0.4.2".

  - i18n: de, fr, es, it, pt, pt-BR, nl, pl, ar sözlükleri (native + web), ayrı giriş noktası `…/locales/<dil>` olarak eklendi. Gömülü sözlükler yine `tr` ve `en`. `DsLocaleProvider` 11 dili ve bölgeli kodları kabul ediyor, bilinmeyen dil `en`e düşüyor. Yeni dışa aktarımlar: `DS_LOCALES`, `DS_RTL_LOCALES`, `isRtlLocale`, `resolveDsLocale`, `plural` (CLDR zero/one/two/few/many/other), `DsBuiltinLocale`. ar sağdan sola.
  - Native: FormField "zorunlu" metni sözlüğe taşındı. ScoreBadge yerel ondalık biçimi, `value={null}` boş durumu, `format` ve `emptyLabel` prop'ları aldı. MetricBar, ProgressBar, ProgressRing, DonutChart, HorizontalBarChart, BudgetBar ve PriceTag yüzdeyi Intl ile biçimliyor; MetricBar'a `valueLabel` ve `format` eklendi. StatusChip AA token çiftlerini kullanıyor. Tüm bileşenler `testID`'yi köke iletiyor. KeyboardAwareScreen'e `scroll={false}` eklendi. Button'a `cta` varyantı eklendi.
  - Native (Fisly): Input, TextArea, Select, OTPInput ve SearchBar `fieldTone`/`fieldStyle` alıyor. EmptyState `iconTone`, `iconBackground`, `actionLayout` aldı; ErrorState `actionLayout` aldı. `useNativeTheme` sağlayıcı dışında hata fırlatmak yerine varsayılan temaya düşüp bir kez uyarıyor.
  - Web: Button'a `cta` varyantı eklendi. Badge `*-soft` ve StatusBadge AA token çiftlerine geçti. InsightCard ve QuotaBadge Intl yerel ayarını 11 dile göre seçiyor. InspectRelease düzeltmeleri: CardTitle `as`/`asChild`, Skeleton `motion-safe` ve `role="status"`, form denetimlerinde `aria-invalid` stili.
  - @wowsyler/ds-tokens@0.4.2

## 0.4.1

### Patch Changes

- 83a0a9d: RN 0.86 uyumu: kaldırılan `StyleSheet.absoluteFillObject` yerine iç `ABSOLUTE_FILL` (Sheet/ActionSheet perdesi, ModalDialog, Image yedeği, OTPInput artık doğru konumlanır); Input odak olay tipleri sürümden bağımsız; `useDragSelect` ref tipi React 19 uyumlu. Kaldırılan API'lere karşı koruyucu test.
  - @wowsyler/ds-tokens@0.4.1

## 0.4.0

### Minor Changes

- ff343fa: Faz 5a/5b — yeni bileşenler:
  - Web grafik altyapısı: `chart-scale` (linear/band/nice ticks), `ChartGrid/Axis/Legend/Tooltip/DataTable`, `useChartInteraction`; 15 grafik ortak primitive'lere taşındı (görsel aynı), 8 grafikte klavye+fare tooltip, tümünde sr-only veri tablosu. **Kırıcı (test sorguları):** grafik kök rolü `img` → `figure`; tooltip'li grafikler yeni bir sekme durağı kazanır (`tooltip={false}` kapatır) — bkz. docs/migration-0.2.md.
  - Web `ActionSheet`, `FilterSheet`, `ConfirmSheet` (mobilde Drawer, masaüstünde Dialog/Sheet/AlertDialog).
  - Native: `ToastProvider` + `useToast` kuyruğu, Sheet `snapPoints` + sürükleme, `ActionSheet`/`FilterSheet`/`ConfirmSheet`, haptik adaptörü, etkileşimli grafikler + `HorizontalBarChart` + `ChartTooltip`, Select FlatList, ListRow/TransactionRow memo, palet chart1–8.
  - Web + native: `CaptureFrame` (yüz/belge/ürün), `ImageViewer` (zoom/pan), `CropRotateEditor`, `PhotoStrip`, `Image` (yer tutucu + hata yedeği); LightboxViewer `viewer`, CameraControls `captureDisabled`.
- 3c78392: Faz 5c/5d — yeni bileşenler:
  - AI kalıpları (web + native): `InsightCard`, `ConfidenceHint`, `AiBadge`.
  - Monetizasyon (web + native): `Paywall` + `PlanOptionGroup`, `TrialBanner`, `QuotaBadge`, `LockedOverlay`.
  - Sync/çevrimdışı: web `OfflineBanner`, `SyncBadge`, `QueueStatus`; native `SyncBadge`, `QueueStatus`, mevcut `OfflineBanner` `status` ile genişletildi (geriye uyumlu).
  - Planlama (web): `Scheduler` (gün/hafta, kaynak sütunları, sürükle/klavye), `ResourceTimeline`, `MonthCalendar`, `WeeklyHoursEditor`, `DateExceptionList`, `useGridNavigation`.
  - Etiket/sıralama: web `TagInput`, `SavedFilterMenu`, `SortableList`, `Kanban`, `LocalizedField` (bağımlılıksız sürükle-bırak); native `TagInput`, `ContextSwitcher`, `SavedFilterMenu`.
- 0ddd439: Faz 5e/5f:
  - Web temel bileşenler: `Text`/`Heading` (textStyles), `Link` (external a11y), `Fieldset`/`Legend`, `Inline`, `Truncate` (orta kırpma), `InlineEdit`, `PasswordStrength`.
  - Web navigasyon: `NavigationMenu`, `Menubar`, `Toolbar` (yeni Radix bağımlılıkları), `KeyboardShortcutsHelp` + `useHotkey`, bağımlılıksız `VirtualList`.
  - Native: `Carousel`, `OnboardingCarousel`, `Steps`, `Tag`, `Tooltip`, `WeekCalendar`, Skeleton şablonları, `createThemeBridge` + `NativeThemeProvider overrides`, `QuantityStepper` uncontrolled + basılı tutma.
  - **Kırıcı (native):** `Calendar` ayrı bileşen oldu; `onChange` → `onValueChange`, `mode="range"`, `locale` eklendi.
- 810a524: Faz 6 — kalite: ~800 web + 75 native sabit metin `useDsMessages` sözlüklerine taşındı (tr varsayılanları aynı, yalnız diakritik düzeltmeleri); kaynak koruyucu testler (aria-label/placeholder/title literal yasağı, web + native); değer/açık-kapalı sözleşmesi smoke testleri (web) ve 114 bileşenlik native render smoke testi. `ui-native` `publishConfig` GitHub Packages'a ayarlandı.
- 4f751ee: Native `Fab` (extended, `tone`/`size`, güvenli alan duyarlı `position="bottom-right"`, kaydırınca gizleme için `visible`, haptik, perdeli hız menüsü), `BulkActionBar` (alttan kayarak gelir, hareketi azalt tercihine uyar, canlı bölgede çoğul sayı, temizle düğmesi, 3'ten fazla eylemde ActionSheet taşması) ve `CompareSlider` (önce/sonra, PanResponder ile sürüklenen ayırıcı, adjustable, 0–1 `value`/`defaultValue`/`onValueChange`) eklendi. `Tag`: aç/kapa ile kaldır birlikte kullanıldığında ✕'nin dokunma alanı yalnız kendi tarafında kalır; aç/kapa en az 44pt ulaşılabilir, görünüm değişmedi.
- 910d97d: Modüler paket + ikon + i18n (KIRICI kısımlar: bkz. docs/migration-0.2.md "Faz 4"):
  - Alt girişler: `/charts`, `/commerce`, `/marketing`, `/iconic`, `/devtools`, `/wellness`, `/finance`, `/form` (kök barrel geriye uyumlu; Form ailesi yalnızca `/form`'da).
  - `react-hook-form`, `@hookform/resolvers`, `zod` isteğe bağlı peer; `next-themes` kaldırıldı (Toaster temayı DsThemeProvider/`.dark` sınıfından okur). `tailwindcss` peer `^3.4 || ^4`.
  - Tailwind v4 / Tailwind'siz kullanım için `@wowsyler/ds-ui/styles.layered.css` (`@layer ds`).
  - `Icon` + `IconProvider` (web: lucide adı → bileşen haritası; native: `render(name, {size, color})`), ikon boyutları token'dan.
  - `DsLocaleProvider` + `useDsMessages` (tr varsayılan, en) web ve native; 50 web + 11 native bileşenin varsayılan metinleri sözlükten. `tr` sözlüğünde İngilizce/diakritiksiz kalıntılar düzeltildi.

### Patch Changes

- Updated dependencies [4f751ee]
- Updated dependencies [4f751ee]
- Updated dependencies
- Updated dependencies [c06945e]
  - @wowsyler/ds-tokens@0.4.0

## 0.3.0

### Patch Changes

- @wowsyler/ds-tokens@0.3.0

## 0.2.1

### Patch Changes

- Updated dependencies [d6aea62]
  - @wowsyler/ds-tokens@0.2.1

## 0.2.0

### Minor Changes

- 8fdfb23: İlk yayın (GitHub Packages).

  - **@wowsyler/ds-ui-native:** bileşen seti genişletildi (form, geri bildirim, yapı, alan
    bileşenleri, `./charts` giriş noktası), tablet/responsive hook'ları, RTL ve
    erişilebilirlik iyileştirmeleri; `dist/` derlemesi. Tüm dokunulabilir öğeler
    gerçek ≥44pt dokunma kutusuna sahip (`hitSlop` yerine). **Davranış değişikliği:**
    `Button` ve `IconButton`'da `style` artık dış dokunma kutusuna uygulanır; görsel
    yüzey stili için `IconButton`'da `contentStyle` kullanın. `ListRow`'a
    `switchValue`/`onSwitchChange` eklendi.
  - **@wowsyler/ds-ui:** RTL desteği (`DsThemeProvider` `dir`/`defaultDir`, mantıksal
    utility'ler), dokunmatik cihazlarda ≥44px dokunma hedefleri, mobil taşma
    düzeltmeleri; dosya başına ESM çıktısı ve korunan `"use client"`
    direktifleri (Next.js App Router), `@wowsyler/ds-ui/tailwind-preset`.
  - **@wowsyler/ds-tokens:** WCAG AA kontrastı için destructive/success/warning/info,
    dark primary, mutedForeground ve GlowScan odak halkası tonları koyulaştırıldı.
    `pointer-coarse` / `pointer-fine` / `hover-none` variant'ları,
    `touch-hitbox` utility'si, `fonts.css` dışa aktarımı.
  - Test altyapısı: token kontrast/sözleşme testleri, bileşen davranış testleri,
    tüm story'ler için render + axe erişilebilirlik denetimi, tüketici smoke testi.

### Patch Changes

- Updated dependencies [8fdfb23]
- Updated dependencies [0aef64e]
- Updated dependencies [dfb9564]
  - @wowsyler/ds-tokens@0.2.0
