# @wowsyler/ds-ui-native

## 0.13.1

### Patch Changes

- Updated dependencies [2879ac3]
  - @wowsyler/ds-tokens@0.13.1

## 0.13.0

### Patch Changes

- Updated dependencies [6c6e3f7]
  - @wowsyler/ds-tokens@0.13.0

## 0.12.0

### Minor Changes

- e8737c4: - `KeyboardAwareScreen`: iOS'ta klavye payına üst çubuk ve güvenli alan kendiliğinden katılır; alttaki düğme klavyenin arkasında kalmaz. Açıkça verilen `keyboardVerticalOffset` (0 dahil) aynen kullanılır, Android değişmez.
  - `EmailVerificationBanner`: `cooldownLabel`, `pendingLabel`, `errorMessage`; `title={null}` başlığı kaldırır.

### Patch Changes

- Updated dependencies [e8737c4]
  - @wowsyler/ds-tokens@0.12.0

## 0.11.0

### Minor Changes

- 19cb0ce: Ürünlerde ayrı ayrı yazılmış ortak kalıplar (yalnız ekleme; mevcut bileşenler değişmedi).

  - Web: `CookieConsentBanner`, `CookiePreferencesDialog`, `DestructiveConfirmDialog`, `ResendAction`, `EmailVerificationBanner`, `TwoFactorSetup`, `RecoveryCodes`; `/marketing`: `FaqList`, `PlanComparisonTable`, `BillingPeriodToggle`.
  - RN: `EmailVerificationBanner`.
  - `LanguageSelectorTrigger` `variant="full"`: ad ile kod arasına boşluk metni eklendi; görünüm aynı, görünen metin erişilebilir adla eşleşir (WCAG 2.5.3).

- 0c3df33: Yüzen, kaydırınca küçülen alt menü (yalnız ekleme; sağlayıcı kullanılmadıkça mevcut bileşenler aynı çalışır).

  - `FloatingTabBar`: yalnız ikonlu yüzen hap; aşağı kaydırınca etkin sekmenin ikonunu taşıyan tek yuvarlak düğmeye küçülür, dokununca açılır. Rozet sayı, metin ya da nokta (`true`); `renderBackground` ile bulanık zemin.
  - `TabBarScrollProvider`, `useTabBarScroll()`, `useTabBarSpace()`, `useTabBarCollapsed()`, `useTabBarExpand()`: ScrollView / FlatList / SectionList'i menüye bağlar. Klavye açıkken menü gizlenir, ekran okuyucu açıkken küçülmez.
  - `Fab` `position="tab-bar"`: menüyle hizalı köşe.
  - `Screen`, `KeyboardAwareScreen`: sağlayıcı varsa kaydırmayı ve alt boşluğu kendileri uygular (`tabBarSpace={false}` ile kapatılır, `{ fab: false }` ile yalnız Fab payı çıkar).
  - 13 dilin sözlüğüne `floatingTabBar` metinleri.

### Patch Changes

- Updated dependencies [19cb0ce]
  - @wowsyler/ds-tokens@0.11.0

## 0.10.1

### Patch Changes

- 8fa1dd6: `@wowsyler/ds-ui-native` artık React Native 0.87+ katı tipleriyle (`types_generated`) derleniyor; uygulamanın `tsconfig`'inde `react-native-legacy-deep-imports` koşuluna gerek yok.

  - Ref ve olay tipleri RN sürümünden bağımsız türetiliyor. RN 0.76–0.86'da aynı tiplere çözülür; eş bağımlılık aralığı (`react-native >=0.76`, `react >=18`) ve dışa aktarılan adlar değişmedi.
  - RN 0.87+ katı tiplerinde ref'i şöyle yazın: `useRef<React.ComponentRef<typeof TextInput>>(null)`.
  - Çalışma zamanı davranışı değişmedi.
  - @wowsyler/ds-tokens@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [c601d84]
  - @wowsyler/ds-tokens@0.10.0

## 0.9.1

### Patch Changes

- @wowsyler/ds-tokens@0.9.1

## 0.9.0

### Patch Changes

- Updated dependencies [1aaedb4]
- Updated dependencies [675ee50]
  - @wowsyler/ds-tokens@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [0b6ff6b]
  - @wowsyler/ds-tokens@0.8.0

## 0.7.5

### Patch Changes

- 61495b5: ui: Steps `variant="emphasis"` (FormWizard adım listesi) dar ekranda üst üste binmiyor — kelime kırılır, açıklama <sm gizli.
  native: BudgetBar `fractionDigits` (üst satır tutarlarının ondalık hanesi; varsayılan 0).
- Updated dependencies [61495b5]
  - @wowsyler/ds-tokens@0.7.5

## 0.7.4

### Patch Changes

- 39b8c71: Hata metni kontrastı: yeni türetilmiş `destructiveText` token'ı (`--destructive-text`, v4 `--color-destructive-text`, native `colors.destructiveText`). Tüm temalarda background/card/popover/muted, `bg-destructive/10`–`/15` ve `destructiveSubtle` üzerinde ≥ 4,5:1. Tailwind v3 preset'inde `text-destructive` artık buna bağlı (sınıf adı aynı); `bg-/border-/ring-destructive` dolguları değişmez. Görünür değişiklik: koyu modda hata metni açılır (ör. dolap `#B91C1C` 3,07:1 → `#D47272` 6,11:1), açık modda biraz koyulaşır. Native bileşenler metin/ikon için `destructiveText` kullanır.
- Updated dependencies [39b8c71]
  - @wowsyler/ds-tokens@0.7.4

## 0.7.3

### Patch Changes

- 1471dd2: native: ErrorState yeniden dene, LockedOverlay ve OnboardingCarousel düğmeleri ortalanmış kapta sola yaslanmıyor (`layout="auto"`).
- Updated dependencies [1471dd2]
  - @wowsyler/ds-tokens@0.7.3

## 0.7.2

### Patch Changes

- 60795b6: ui: FormWizard `headingLevel` (2–6, varsayılan 3) — adım başlığı sayfa başlık hiyerarşisine uyar (WCAG 1.3.1).
- Updated dependencies [60795b6]
  - @wowsyler/ds-tokens@0.7.2

## 0.7.1

### Patch Changes

- faec265: 0.7.1 — erişilebilirlik yaması (contents-automation 2026-12-09). Kırıcı değişiklik yok; yeni her şey isteğe bağlı, görünüm aynı.

  - ui (a11y): MultiSelect seçenek satırı seçili durumu `aria-checked` ile duyurur (cmdk `aria-selected` vurgu olarak kalır; ad değişmez).
  - ui (davranış): FormWizard `loading` artık Button `loading`/`pendingLabel` — İleri/Tamamla düğmesi `disabled` olmaz, odak korunur (`aria-busy` + `aria-disabled`); yeni örnek başına `loadingLabel` (varsayılan sözlük).
  - ui (davranış): MonthCalendar `renderDay` içeriğindeki etkileşimli öğelere (düğme, bağlantı, giriş…) tıklama hücrenin seçimine kabarmaz.
  - ui: Combobox `allowDeselect` (varsayılan `true`, önceki davranış; `false` seçili seçeneği yeniden seçince değeri korur) ve `listLabel` (liste kutusu adı).
  - ui: HeatCalendar `formatSummary(summary, { label, weeks, days, activeDays, total })` — özete ek değer (ör. toplam yayın).
  - tokens, native: değişiklik yok (sabit grup).

- Updated dependencies [faec265]
  - @wowsyler/ds-tokens@0.7.1

## 0.7.0

### Minor Changes

- c62bfd8: 0.7.0 — proje boşlukları (contents-automation 2026-12-08, Dolap). Kırıcı değişiklik yok; yeni her şey isteğe bağlı.

  - ui: LanguageSelector `menuitemradio` + `aria-checked`, yerel ada `lang`, `modal`. ThemeModeToggle `onModeChange` ve
    hidrasyon güvenli ad/ikon (React 418). MultiSelect `aria-describedby`, `removeLabel`, `selectedLabel`. Combobox seçenek
    `description`. TimezoneSelect `id` / `aria-label` / `aria-labelledby` / `aria-describedby`. TagInput `removeLabel`,
    `addLabel`, `showAddButton`. FormWizard adım başlığına odak (varsayılan; `focusHeadingOnStepChange`), `label`,
    `stepListLabel`, `showStepList`. MonthCalendar `timeZone`, `getDayKey`, etkinlik `dayKey`, `getDayLabel`.
    LightboxViewer video öğesi. HeatCalendar `days` (tarih + ipucu), `thresholds`, `start`/`end`, `weekStartsOn`.
    QrCode `scannable` (bağımlılıksız gerçek QR kodlayıcı), `errorCorrection`, `quietZone`. SidebarTrigger `aria-expanded`
    / `aria-controls`. PasswordInput `inputClassName`.
  - ui (davranış): IntegrationCard işleyicisiz düğme çizmez (`onAction`); CountdownTimer `inline` gün eki sözlükten (13 dil).
  - native: Chip `trailing`, `size="sm"`, `announceSelected`, pasifte soluklaşma. Screen / KeyboardAwareScreen `scrollRef`,
    `scrollViewProps.style`, `contentProps`; `scroll={false}` kipinde açık `edges`.
  - tokens: değişiklik yok (sabit grup).

### Patch Changes

- Updated dependencies [c62bfd8]
  - @wowsyler/ds-tokens@0.7.0

## 0.6.0

### Minor Changes

- 7cb8b22: 0.6.0 — proje istekleri (docs/backlog-0.6.md). Kırıcı değişiklik yok; tüm eklemeler isteğe bağlı prop/varyanttır.

  - ui: Button `loading` + `pendingLabel` (aria-busy/aria-disabled, odak korunur, tık ve form gönderimi engellenir;
    Button sunucu bileşeni kalır). NavTabs `mode="links"` (`nav` + `aria-current="page"`, `href` / `asChild`).
    SidebarShell `collapsible` (+ `collapsed`/`defaultCollapsed`/`onCollapsedChange`, `useSidebarShell`; durum ayrı istemci
    modülünde). ListRow `wrap` ve `as="button"`. ToggleCard `disabledReason`. CursorPagination `showPrevious={false}`.
    Combobox `aria-describedby` (FormControl bağı artık düşmüyor).
  - ui: DatePicker yeni `locale`; DatePicker/DateRangePicker date-fns dili DS dilinden (tr → tr, en → en-US, diğerleri
    Intl yedeği; ek date-fns dili paketlenmez). DateRangePicker varsayılan ön ayar adları sözlükte (13 dil).
  - ui (davranış): Rating, FavoriteButton, ProviderCard, AppointmentCard, LogViewer, ActiveFilterChips sabit "tr-TR"
    yerine `useDsIntlLocale()` (sağlayıcısız sonuç aynı); `locale` verilmeyen Calendar ay başlığı, ay listesi ve gün
    adları DS dilinde (Intl).
  - native: Banner/OfflineBanner `icon={false}` (belgelendi), `role` + `aria-live` ezmesi, `variant="compact"`,
    `bordered={false}`. QuotaBadge `detail`, `numberOfLines`, `live`. Button `minHeight`, `destructiveOutline`,
    `align="start"`, `pendingLabel`. Chip `role="checkbox" | "radio"` (aria-checked); basılabilir Chip dokunma kutusu
    genişlikte de ≥ 44 pt (tek harfli çipler 31–35 pt idi). KeyboardAwareScreen `behavior`,
    `scroll={false}` kipinde açık `padded` / `maxContentWidth`.
  - tokens: sürüm eşlemesi (fixed mod), değişiklik yok.

### Patch Changes

- Updated dependencies [7cb8b22]
  - @wowsyler/ds-tokens@0.6.0

## 0.5.3

### Patch Changes

- 8e65f2a: 0.5.3 — contents-automation geri bildirimi ve katmanlı CSS düzeltmesi (kırıcı API değişikliği yok).

  - ui: `styles.layered.css` iki katman: `@layer ds` (tema, preflight, base, varyantsız utility'ler) + `@layer ds-variants`
    (varyantlı utility'ler, uygulamanın utilities katmanının üstünde). Tailwind v4 uygulaması da `hidden` kullanınca DS
    `Sidebar`'ın `md:block`'u kayboluyordu; katmansız `styles.css` ise uygulamanın `lg:flex-row` gibi sınıflarını eziyordu.
    Önerilen ilk satır `@layer theme, base, ds, components, utilities, ds-variants;` (0.5.2 satırı da çalışır). Smoke testine
    Chromium'lu Tailwind v4 tüketicisi eklendi (docs/kurulum.md §6).
  - ui: Alert callout/banner açıklaması `text-foreground` (AA), kapatma ikonu ≥ 3:1; kontrast testi 7 tema × 2 mod.
  - ui: Progress `aria-valuenow`; Slider `aria-labelledby` tutamaca + `getAriaValueText`; IntegrationCard noktası dekoratif;
    BulkActionBar Escape `defaultPrevented`; Form `useFormState` aboneliği + dışa aktarımı; ResponsiveDialogContent Radix
    olay tipleri; PlanCard `features` `{ label, included: false }`; QuotaBadge `escalate={false}`.
  - ui: sabit metinler sözlüğe (13 dil): CommandList adı, BarChart özeti (+ `formatValue`), ChatBubble konuşanı
    (+ `speakerLabel`), SocialAuthButtons (+ `labels`), Alert duyuru bandı adı, Sidebar `tr`. NumberField / Meter / LoadMore
    sayı dili sağlayıcıdan.
  - ui + native: avatar baş harfleri grafem/kod noktası (emoji, vekil çift) ve etkin dilde büyük harf (`ilker` → tr "İ").
  - native: OfflineBanner `tone` (varsayılan warning, slim dahil); Banner başlıklı mesaj foreground; QuotaBadge
    `escalate={false}`; `useNativeTheme` sağlayıcısız uyarısı `NODE_ENV=test`'te basılmaz.
  - tokens: sürüm eşlemesi (fixed mod), değişiklik yok.

- Updated dependencies [8e65f2a]
  - @wowsyler/ds-tokens@0.5.3

## 0.5.2

### Patch Changes

- 8da657f: Dolap entegrasyonu geri bildirimi (0.5.2) + Fisly modal erişilebilirliği. Kırıcı API değişikliği yok; görünüm yalnız hata düzeltmesinde değişir (mobil footer aralığı). Ayrıntı: `docs/migration-0.2.md` → "0.5.2".

  - **ui — paket boyutu**: sözlükler ad alanı başına `lib/dict/<ad>.ts` modüllerine bölündü. `DsLocaleProvider` ve bağlam sözlük taşımaz; bileşenler yalnız kendi metinlerini yükler (`useDsMessagesFor`). esbuild ölçümü: DsLocaleProvider 90,8 → 0,9 kB, Dialog'un DS payı 52,4 → 2,6 kB (sözlük 49,8 kB → 0,06 kB). `locale="en"` sağlayıcı değişikliği olmadan çalışmaya devam eder; `useDsMessages()` tam sözlüğü döndürmeye devam eder (yalnız onu çağıran öder).
  - **ui — ağaç sallama**: derlemede üst seviye `forwardRef` / `memo` / `createContext` / `cva` çağrıları `/* @__PURE__ */` ile işaretlenir, 501 `X.displayName = …` ataması saf `Object.assign`'a katlanır. `DropdownMenu` + `DropdownMenuItem` import'u artık diğer alt bileşenleri düşürür (dropdown-menu.js 3,8 → 0,5 kB). `sideEffects` zaten yalnız CSS idi.
  - **ui — Tailwind**: `dsUiContentFor([...])` yalnız kullanılan modüllerin ve paket içi bağımlılıklarının content dosyalarını döndürür (örnek 6 bileşen: 147 → 20 kB CSS). `dsUiContent` değişmedi.
  - **ui**: `CardDescription as` (`div` varsayılan · `p`). `CardTitle` varsayılanı `div` kalır; `as="h2/h3"` kullanımı belgelerde zorunlu tutuldu.
  - **ui**: `DialogFooter`, `AlertDialogFooter`, `SheetFooter` `space-x-2` yerine `gap-2` — mobil dikey yerleşimde düğmeler arası 8 px, RTL'de doğru; `sm:` yatay yerleşim aynı.
  - **ui + ui-native — dil**: `zh` (Basitleştirilmiş Çince) ve `ja` sözlükleri (`…/locales/zh`, `…/locales/ja`); `zh*` / `ja*` kodları bunlara çözülür. Intl biçimlendirmesi artık istenen dilde: sözlüğü olmayan dil metinde `en`e düşer ama sayı/tarih/ay adları kendi dilinde (`"ko"`, `"zh-TW"`, `"de-AT"`). Yeni: `useDsIntlLocale()`, `resolveDsIntlLocale()`. Web `MonthYearPicker` sözlük düştüğünde ay adlarını Intl ile istenen dilde üretir.
  - **ui-native**:
    - Avatar: `testID` → `${testID}-image` / `${testID}-fallback`; `decorative`; `initialsCount` (1–3); tüketicinin `role` / `aria-label` / `accessibilityLabel`'ı varsayılanı ezer.
    - OfflineBanner: `title` ezme (`null` gizler) ve `variant="slim"` (tek satır, başlıksız). Banner'a da `variant="slim"` eklendi.
    - Modal erişilebilirliği (Fisly): AdaptiveModal tabanlı panellerde (Sheet, ActionSheet, FilterSheet, ConfirmDialog, ConfirmSheet, Select, ContextSwitcher, DatePicker, SavedFilterMenu) ve ModalDialog'da iç `role="dialog"` artık `aria-modal` taşımaz (iOS'ta accessibilityViewIsModal'a eşlenip kardeş scrim'i gizliyordu). Modal kapsam scrim + paneli saran kaptadır; scrim `getByRole("button", { name })` ile bulunur, `dismissable={false}` iken gizlidir. ModalDialog scrim'i `testID="ds-modal-scrim"` aldı.
  - **tokens**: değişiklik yok (sabit sürüm grubu).

- Updated dependencies [8da657f]
  - @wowsyler/ds-tokens@0.5.2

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
