# @wowsyler/ds-ui

## 0.13.1

### Patch Changes

- Updated dependencies [2879ac3]
  - @wowsyler/ds-tokens@0.13.1

## 0.13.0

### Minor Changes

- 5d1bc82: 0.12.0 geçişinden gelen eksikler. Yeni prop'lar isteğe bağlıdır; verilmeyince görünüm ve davranış aynıdır.

  - `CookieConsentBanner`: `manageVariant` (`ghost` | `outline`), `titleSize` (`sm` | `md` | `lg`), `landmark` ve `label`.
  - `CookieConsentBanner` tema kökünün dışında artık şeffaf değil: tanımsız token'lar nötr açık renklere düşer.
  - `TwoFactorSetup` ve `CopyField`: `copyLabel`, kopyala düğmesinin erişilebilir adı.
  - `PlanComparisonTable` `narrow="fit"` pencereye değil tablonun durduğu kaba bakar. Kabı 640px'ten dar olan geniş
    pencerede sütunlar artık sıkı düzendedir.

### Patch Changes

- Updated dependencies [6c6e3f7]
  - @wowsyler/ds-tokens@0.13.0

## 0.12.0

### Minor Changes

- e8737c4: 0.11 geçişinden gelen düzeltmeler ve isteğe bağlı prop'lar. Yeni prop verilmezse görünüm aynıdır.

  **Düzeltmeler**

  - `ResendAction`, `CookieConsentBanner`, `CookiePreferencesDialog`: düğmeler form içinde formu göndermez.
  - `ResponsiveDialog`: mobil çekmecede ve kapanış animasyonu bitmeden yeniden açılınca odak içeri girer.
  - `TwoFactorSetup`: doğrulama sürerken odak alanda kalır (`disabled` yerine `readOnly`).
  - `InputOTP` (ve onu kullanan `OtpVerification`, `TwoFactorSetup`): dolu alana yapıştırılan tam kod eskisinin yerine geçer, aradaki boşluk ve tireler atılır, `onComplete` çağrılır.
  - `CookieConsentBanner`: `autoFocus` ile alınan odak kapanınca açan öğeye döner.
  - `Dialog`, `AlertDialog` ve `ResponsiveDialog` (masaüstü): Tailwind 4 ile kendi sınıflarını derleyen uygulamada yandan kayarak açılmaz.
  - `CookieConsentBanner` ve `CookiePreferencesDialog` ayrı modüllerdir; pencereyi `import()` ile yükleyen sayfa Dialog/Drawer kodunu ilk yükte indirmez. İçe aktarma yolları ve `dsUiContentFor(["cookie-consent"])` aynıdır.

  **Yeni prop'lar**

  - `CookieConsentBanner`: `headingLevel`, `actionOrder`, `initialFocus`, `mobileActions`.
  - `DestructiveConfirmDialog`: `confirmTextPlaceholder`, `matchConfirmText`, `resetOnReject`.
  - `PlanComparisonTable`: `narrow="fit"`, `includedLabel`, `notIncludedLabel`, `actionsLabel`, `actionsLabelVisible`.
  - `TwoFactorSetup`: `qrLabel`, `steps`, `manualLabel`, `secretLabel`, `copiedLabel`, `codeLabel`, `pendingLabel`.
  - `RecoveryCodes`: `listLabel`, `copiedLabel`. `ResendAction`: `errorMessage`.
  - `EmailVerificationBanner`: `cooldownLabel`, `pendingLabel`, `errorMessage`; `title={null}` başlığı kaldırır (önceden varsayılan başlığı gösterirdi).

### Patch Changes

- Updated dependencies [e8737c4]
  - @wowsyler/ds-tokens@0.12.0

## 0.11.0

### Minor Changes

- 19cb0ce: Ürünlerde ayrı ayrı yazılmış ortak kalıplar (yalnız ekleme; mevcut bileşenler değişmedi).

  - Web: `CookieConsentBanner`, `CookiePreferencesDialog`, `DestructiveConfirmDialog`, `ResendAction`, `EmailVerificationBanner`, `TwoFactorSetup`, `RecoveryCodes`; `/marketing`: `FaqList`, `PlanComparisonTable`, `BillingPeriodToggle`.
  - RN: `EmailVerificationBanner`.
  - `LanguageSelectorTrigger` `variant="full"`: ad ile kod arasına boşluk metni eklendi; görünüm aynı, görünen metin erişilebilir adla eşleşir (WCAG 2.5.3).

### Patch Changes

- Updated dependencies [19cb0ce]
  - @wowsyler/ds-tokens@0.11.0

## 0.10.1

### Patch Changes

- @wowsyler/ds-tokens@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [c601d84]
  - @wowsyler/ds-tokens@0.10.0

## 0.9.1

### Patch Changes

- 7d67ce6: OptionForm: sütun sayısı ekran genişliğine göre değil formun kendi genişliğine göre seçilir.

  - En çok üç sütun, her biri en az 16rem. Geniş bir sayfada görünüm aynıdır (üç sütun).
  - Dar bir kapsayıcıda (ör. geniş ekranda üç panelden biri) alanlar artık kapsayıcıdan taşmaz; önceden `lg`'den itibaren her zaman üç sütun açılıyordu.
  - @wowsyler/ds-tokens@0.9.1

## 0.9.0

### Minor Changes

- 8e6686c: `CommandEmpty` metni artık listbox'ın içinde değil, `CommandList`'in hemen ardında çizilir (axe `aria-required-children`). Yazım aynı: `CommandEmpty` yine `CommandList`'in çocuğudur; CommandPalette, Combobox ve diğer seçiciler de düzelir. `CommandList`'in kendi dolgusu metni artık sarmaz.
- fea8c1f: DiffViewer: görünen her metin tüm temalarda ≥ 4,5:1 (satır numaraları 2,2–3,4, eklenen satır metni 4,24 idi) ve yan yana görünümde her satır ekran okuyucu öneki taşıyor (`labels` / sözlükteki `added`, `removed`, `unchanged`; birleşik görünümdeki gibi).

  Görünür değişiklik: satır numaraları koyulaşır; eklenen/silinen satırda numara satırın rengini alır. Eklenen satır metni ve `+N` özeti `success` yerine aynı tonun `success-subtle-foreground` değeridir (açık temalarda biraz koyu, koyu temalarda aynı). Tint'ler ve API değişmedi.

- 7a7e8a4: MegaMenu: panel görünüm alanından taşmıyor ve her zaman adlı.

  - Panel en çok `100vw - 2rem` genişliğinde ve kenarlardan en az 16 px içeride (`columns={4}`, 1024 px ekranda 1088 px istiyordu). Görünür değişiklik: yalnız kenara dayanan panel.
  - Panel, tetikleyicinin DOM'daki `id`'sinden adlandırılır: hidrasyonda `useId` ayrışsa da (DOM'da sunucunun `id`'si kalır) ad kaybolmaz.
  - Yeni isteğe bağlı `aria-label`: panelin adı.

- 8678daa: Dialog, AlertDialog, Sheet, Drawer ve DropdownMenu (modal) açıkken arkadaki sayfa `aria-hidden`'a ek olarak `inert` taşır: gizli ağaçta odaklanabilir öğe kalmaz (axe `aria-hidden-focus`). Kapanınca hemen kalkar. Hangi ağaçların dışarıda kaldığını Radix belirler: canlı bölgeler (toast), iç içe katmanlar ve `modal={false}` önceki gibi. İçinde canlı bölge olan düğme (CopyButton) de kapsanır. Uygulamanın kendi koyduğu `inert`'e dokunulmaz. API, görünüm, odak tuzağı ve Escape aynı.
- 447c19b: Tailwind v3 preset'i (`@wowsyler/ds-ui/tailwind-preset`) `styles.css`'teki `prefers-reduced-motion: reduce` kuralını da getirir (`@tailwind base` ile): Button, Switch, Dialog, menü, accordion geçiş ve animasyonları bu tercihi olan kullanıcıda kapanır; `.animate-spin` (durum bildirir) muaf. Kural uygulamanın kendi öğelerini de kapsar. Tercihi olmayan kullanıcıda görünüm ve davranış aynı.
- 00aad4d: TextWorkspace: hidrasyon sürerken yazılan metin kaybolmuyor. Önceden mount efekti, render'da okuduğu eski değeri textarea'ya geri yazıyordu; arada basılan tuşlar siliniyor, hidrasyon render'ı baştan başlarsa ya da React sunucu HTML'ini atıp sayfayı yeniden çizerse metnin tamamı gidiyordu. Metin ve imleç artık ilk hidrasyon render'ından mount'a kadar izleniyor; DOM'daki daha yeni bir değer (sonradan basılan tuş, uygulamanın yazdığı metin) hiçbir zaman ezilmiyor. `onValueChange` yine bir kez çağrılır. API ve görünüm aynı. Kapsam dışı: React sunucu HTML'ini, bileşen hiç render edilmeden (ör. tembel yüklenen parçası gelmeden) atarsa.

### Patch Changes

- 866858e: CodeBlock: dil rozeti `lang="en"` taşıyor; Türkçe sayfada "JavaScript" artık "JAVASCRİPT" değil "JAVASCRIPT" yazıyor. Diğer dillerde görünüm aynı.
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

### Minor Changes

- 521963a: PipelineStep bileşeni ve SortableList davranış düzeltmeleri (text-tools geri bildirimi).

  - Yeni `PipelineStep` (kök barrel): bir akış adımının satırı. Sıra numarası, ikon, başlık, özet ve durum rozeti (`status`: `ok` · `warning` · `error` · `disabled` · `pending`) gösterir; rozetin yanında `sr-only` durum metni bulunur. Başlık düğmesi `aria-expanded` + `aria-controls` taşır, açılan bölge DOM'da kalır ve `children` yalnız açıkken render edilir. Açık/kapalı `open` + `defaultOpen` + `onOpenChange`. `handle` ve `menu` yuvaları düğmenin dışında render edilir. `message` düz metindir ve düğmeye `aria-describedby` ile bağlanır; satırda canlı bölge yoktur. Metinler `useDsMessages().pipelineStep` sözlüğünden gelir (11 dil), kısmi `labels` ile ezilebilir. İkonlar `Icon` sisteminden (`check-circle`, `alert-triangle`, `x-circle`, `pause-circle`, `loader`, `chevron-down`) gelir ve `IconProvider` ile değiştirilebilir.
  - `SortableList`: klavyeyle tutulmuşken Escape artık üstteki Sheet/Dialog/Drawer'ı kapatmıyor, yalnız taşımayı iptal ediyor. Gerçek bir sürüklemenin ardından gelen tıklama satır içeriğini tetiklemiyor (koruma sonraki pointerdown/keydown ya da 400 ms sonra kalkar). Sürükleme sırasında en yakın kaydırma kapsayıcısı (yoksa pencere) kenara 48 px kala otomatik kayıyor. Ctrl/Alt/Meta ile basılan Boşluk/Enter öğeyi tutmuyor. Prop'lar ve API değişmedi.
  - `Icon` kayıt defterine `x-circle` ve `pause-circle` adları eklendi.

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

- @wowsyler/ds-tokens@0.4.1

## 0.4.0

### Minor Changes

- 65d4195: API sözleşmesi v2 (KIRICI — bkz. docs/migration-0.2.md): `size="default"` → `md`, değer callback'leri `onValueChange`, `error`/`danger` tonları → `destructive`, ColorSwatches `value`/`onValueChange`. Yeni `useControllableState`; 7 bileşen controlled/uncontrolled. Radyo grubu/toolbar klavye deseni (ChoiceCard, CategoryPicker, SegmentedControl, Dock). Semantik z-index katmanları (modal/popover/toast/tooltip), global reduced-motion + `motion-safe`, mantıksal RTL sınıfları, `text-2xs`, ~215 Türkçe metinde diakritik düzeltmesi, Badge `<span>`+ref, kaynak koruma testi. Varsayılan görünüm değişmedi.
- a315f37: Bileşen birleştirme (KIRICI, alias yok — bkz. docs/migration-0.2.md "Faz 3"):
  - `Meter` (bar/ring, eşik tonları) ← MetricBar, ProgressRing, BudgetRing, QuotaMeter, BudgetBar, StatRing; `Stat` ← StatCard, KpiTile.
  - `DataTable` (simple/advanced, sıralama, seçim, sayfalama, kolon görünürlüğü, `mobileLayout="cards"`) ← DataTableAdvanced, ResponsiveTable.
  - `StateView` (inline/page, preset'ler) ← EmptyState, ResultState, ErrorPageState(s).
  - `Steps` tek gösterge (FormWizard ve SetupProgress onu kullanır).
  - `Alert` (default/callout/banner, 6 ton, dismissible) ← AlertCallout, AnnouncementBar, PromoBanner.
  - `Drawer` snapPoints + `DrawerContent variant="sheet"` ← BottomSheetDraggable.
  - PeriodSwitcher = SegmentedControl `variant="compact"` + önceki/sonraki; NotificationCenterPanel `NotificationItem variant="panel"` kullanır.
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
- 4f751ee: - Yeni `ImageAnnotator` composite bileşeni (InspectRelease fark bölgeleri ve NovaDermIQ cilt bölgeleri için):
  - Görsel üzerinde dikdörtgen, elips, nokta ve serbest çizim işaretleri oluşturur. İşaretler seçilir, taşınır,
    boyutlandırılır ve silinir.
  - Her işaretin `label` ve `tone` alanı vardır.
  - Değer API'si `value`/`defaultValue`/`onValueChange`, koordinatlar 0–1 normalizedir. `selectedId` ve `tool`
    üçlüleri ile `readOnly` modu da vardır.
  - Klavye: ok tuşları taşır, Delete siler, Tab işaretler arasında gezinir.
  - Görselin yanında erişilebilir bir işaret listesi bulunur.
  - Yakınlaştırma `ImageViewer` bileşimiyle gelir.
  - Yeni sözlük grubu `imageAnnotator` (`tr` + `en`).
  - `ImageViewer`: isteğe bağlı yeni `overlay` prop'u. Bu katman görselle birlikte ölçeklenir ve kaydırılır.
    Görünüm değişmez.
  - `SidebarMenuBadge` görsel hata düzeltmesi: `default` → `md` boyut adı değişikliğinden beri çalışmayan
    `peer-data-[size=default]` seçicisi `size=md` oldu. Rozet `md` menü düğmesinde yeniden doğru konumda duruyor.
  - `@wowsyler/ds-tokens`: `hslToHex`, `hexToHsl`, `hexToRgb`, `rgbToHex`, `rotateHue` ve `isDark` artık
    dışa açık. `hslToHex` fonksiyonunda `s` ve `l` 0–1 kesirdir.
- origin/main (0.2.0–0.3.0) birleşmesi — upstream bileşenleri API sözleşmesi v2'ye bağlandı (bkz. docs/migration-0.2.md "0.3.0'dan 0.4.0'a"):
  - `OptionForm`: `values`/`onValuesChange` → `value`/`defaultValue`/`onValueChange(next, name)` (KIRICI, alias yok); `labels` isteğe bağlı (sözlük).
  - `TextWorkspace` `labels`, `SplitWorkspace` `tabLabels`/`handleLabel`, `NoticeStack` `label`, `LanguageSelector` `label`, `DiffViewer` `labels`, `UserAccountMenu` `*Label`, `NumberField` `increment/decrementLabel`, `Dialog`/`Sheet` `closeLabel` varsayılanları `useDsMessages` sözlüğünden (tr + en). Varsayılan dil `tr`.
  - `useHotkey` tek API'de birleşti (upstream `allowInInputs`/`window`/Kiril `code` yedeği + `event`/`platform`, harflerde birebir Shift, dışa aktarılan yardımcılar).
  - `ResultState.toneLabel` → `StateView.toneLabel`; `BottomSheetDraggable` kapat hedefi (`touch-hitbox`) → `DrawerContent variant="sheet"`.
  - `SegmentedControl` `aria-labelledby` verildiğinde sözlükteki genel `aria-label`'ı eklemez.
  - `NoticeStack` `z-50` → `z-sticky`; `LanguageSelectorTrigger` `size="default"` → `md`.
  - tokens: textmanipulator light `chart4` `#CE8509` (WCAG 1.4.11 grafik kontrastı).
- 910d97d: Modüler paket + ikon + i18n (KIRICI kısımlar: bkz. docs/migration-0.2.md "Faz 4"):
  - Alt girişler: `/charts`, `/commerce`, `/marketing`, `/iconic`, `/devtools`, `/wellness`, `/finance`, `/form` (kök barrel geriye uyumlu; Form ailesi yalnızca `/form`'da).
  - `react-hook-form`, `@hookform/resolvers`, `zod` isteğe bağlı peer; `next-themes` kaldırıldı (Toaster temayı DsThemeProvider/`.dark` sınıfından okur). `tailwindcss` peer `^3.4 || ^4`.
  - Tailwind v4 / Tailwind'siz kullanım için `@wowsyler/ds-ui/styles.layered.css` (`@layer ds`).
  - `Icon` + `IconProvider` (web: lucide adı → bileşen haritası; native: `render(name, {size, color})`), ikon boyutları token'dan.
  - `DsLocaleProvider` + `useDsMessages` (tr varsayılan, en) web ve native; 50 web + 11 native bileşenin varsayılan metinleri sözlükten. `tr` sözlüğünde İngilizce/diakritiksiz kalıntılar düzeltildi.

### Patch Changes

- 160bcd7: RSC sınırı + responsive/dokunma hedefi denetimi düzeltmeleri (görsel dil değişmedi).

  - **"use client"**: `useDsMessages()` / `useControllableState()` / `React.use*()` çağıran 95 kaynak modül artık `"use client"` ile başlıyor. i18n geçişiyle hook'a kavuşan ama direktifsiz kalan bileşenler (Stat, Breadcrumb, Pagination, grafikler, kartlar …) Next.js App Router'da server component olarak çalışıp prerender'da "Attempted to call useDsMessages() from the server" hatası veriyordu. Yeni koruyucu test (`test/use-client-directive.test.ts`) hook çağırıp direktifi olmayan modülü ve dist'te kaybolan direktifi yakalar.
  - **Saf yardımcılar server'da çağrılabilir kalır**: `priceTagVariants`, `accountCardVariants`, `miniCartBadgeVariants`, `gitRefVariants`, `moneyAmountVariants`, `skipLinkVariants`, `statusDotVariants`, `trendDeltaBadgeVariants` ve `getStepState` (+ `StepState` tipi) direktifsiz kardeş modüllere taşındı; aynı adlarla kök barrel ve alt girişlerden export edilir.
  - **ChartDataTable**: `sr-only` artık tabloyu saran `<div>`'de (tablo 1px'e sıkışmadığından 320px'te sayfayı yatay taşırıyordu).
  - **Toolbar** `max-w-full` ile dar ekranda sarar; **NavigationMenuList** `flex-wrap`.
  - **Dokunma alanı (`touch-hitbox`, görünmez ::after)**: Link, InlineEdit, ImageViewer kontrolleri, Paywall `legal` bağlantıları, Scheduler / ResourceTimeline etkinlik düğmeleri (kırpma iç `span`'a taşındı). TagInput kutusu dokunmatikte Input gibi ≥44px ve iç `<input>`'un dokunma hedefi olarak işaretli (`data-touch-target`).
  - **ui-native** (fixed sürüm grubu): Tag (aç/kapa + kaldır) aç/kapa katmanı çipin tamamını 44pt kaplar; TagInput ✕ ve metin alanı 44pt dokunma kutusu (negatif margin, yerleşim aynı); BarChart etkileşimli sütunları boşluğu içeren bantlar; HorizontalBarChart / DonutChart lejant satırları 44pt; LineChart dokunma şeritleri yoğun ızgara (WCAG 2.5.8) olarak işaretli.

- Updated dependencies [4f751ee]
- Updated dependencies [4f751ee]
- Updated dependencies
- Updated dependencies [c06945e]
  - @wowsyler/ds-tokens@0.4.0

## 0.3.0

### Minor Changes

- 51680eb: DiffViewer: optional `labels` prop (added, removed, unchanged, unified, split, summary with `{additions}`/`{deletions}` placeholders; missing keys fall back to the current Turkish text) and `fileName` is now optional. The view badge uses `text-xs` instead of `text-[10px]`.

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

- 0aef64e: Add the `textmanipulator` theme (tokens) and new `@wowsyler/ds-ui` pieces for the textmanipulator.com frontend: `useHotkey` hook, `MegaMenu` and `NoticeStack` components.

  Localizable / accessible labels for multi-locale consumers (`@wowsyler/ds-ui`):

  - `LanguageSelector`: new `triggerAriaLabel?: string | ((selected) => string)`. The default trigger label is now `"{label}: {name} ({code})"` (`compact`) or `"{label}: {nativeName} {code}"` (`full`), so it contains the visible text (WCAG 2.5.3) and follows `label` instead of a hardcoded Turkish "Dil: …". `name` / `nativeName` semantics are documented (UI-language name vs endonym).
  - `UserAccountMenu`: new `triggerAriaLabel`, `signOutShortcut`, `profileLabel`, `settingsLabel`, `themeLabel`, `shortcutsLabel`. **Behavior change:** the sign-out row no longer shows a ⇧⌘Q shortcut by default (pass `signOutShortcut={["⇧", "⌘", "Q"]}` to restore it). The `full` trigger no longer sets an `aria-label` by default (its name comes from the visible name + e-mail), and the trigger avatar is `aria-hidden`.
  - `SheetContent` / `DialogContent`: new `closeLabel?: string` (default `"Close"`) for the screen-reader text of the close button; `SheetContentProps` and `DialogContentProps` are exported.
  - `MegaMenu`: `footer` can be a render function `({ close, link }) => ReactNode`; `link()` renders through `renderLink`, joins arrow-key navigation (`data-mega-link`) and closes the menu. The footer is now an arrow-key section. Trigger and links get `pointer-coarse:min-h-11` (the trigger is `min-h-9` on fine pointers instead of `min-h-11` below `sm`).

  Accessible target size for close buttons (`@wowsyler/ds-ui`, WCAG 2.2 SC 2.5.8):

  - `SheetContent` / `DialogContent`: the X close button is now 24x24 (`size-6`, 44x44 with `pointer-coarse:size-11`) with a centered 16px icon, adjusted offsets (icon does not move) and a `focus-visible` ring (was ~16px with `focus:` ring).
  - `ResponsiveDialogContent`: new `closeLabel?: string`, forwarded to `DialogContent` on desktop and not passed to the mobile `Drawer`.
  - `BottomSheetDraggable` and `LightboxViewer` close buttons get `touch-hitbox` (44x44 on coarse pointers).

  Theme border colour and keyboard layouts:

  - `@wowsyler/ds-tokens` Tailwind preset: `borderColor.DEFAULT` is now `hsl(var(--border))`. A bare `border` (and Tailwind preflight's `*` border colour) follows the theme, also in dark mode, instead of Tailwind's gray-200 (`#e5e7eb`). Consumers that relied on gray-200 for bare borders will see the theme border colour.
  - `useHotkey` (`@wowsyler/ds-ui`): letter combos also match the physical key (`e.code`, e.g. `KeyK`) when `e.key` is not a Latin letter, so `mod+k` works on Cyrillic and other non-Latin layouts. On Latin layouts (AZERTY, QWERTZ) the typed letter still decides.

- dfb9564: Tool-page building blocks for the textmanipulator.com frontend (Faz 1), plus follow-ups. All new components take their text from a required `labels` (or label) prop; there is no default language.

  New in `@wowsyler/ds-ui`:

  - `TextWorkspace`: labelled text area with an action bar (paste, upload, copy, clear, download) and a character/word/line counter strip (`countText` is exported).
    - The editable textarea is uncontrolled, so text typed or pasted before hydration is kept and reported once through `onValueChange`.
    - Upload and drag-and-drop accept files up to 5 MB that match `accept`, which is applied strictly: `text/*` files are accepted only when `accept` lists `text/*` (the default does), so with `accept=".csv"` a `.txt` goes to `onFileRejected`.
    - Read-only mode shows `value` (output pane) and never shows `paste`, `upload` or `clear`, even when listed in `actions`.
    - When `readOnly` switches back to `false`, the textarea is remounted with `defaultValue` and the counters follow it; `onValueChange` is not called for that.
  - `SplitWorkspace`: two-pane workspace. Both panes are server-rendered; at ≥ md a resizable separator (pointer, keyboard, double-click resets to 50%), below md either tabs (`mobileLayout="tabs"`, default) or a stack (`mobileLayout="stack"`). Pane content is never remounted on viewport, tab or hydration changes. `pointercancel` / `lostpointercapture` end a drag. `tabLabels` / `handleLabel` are required at the type level.
  - `OptionForm` / `OptionField`: schema-driven options form (`enum` → SegmentedControl or Select, `boolean` → Switch, `number` → NumberField with an optional "unlimited" Switch, `string` → Input or Textarea), with a "more" section (`primaryCount`). Fully controlled; `labels` and `idPrefix` are required.
    - `locale?: string` is passed to every `NumberField`, so numbers are formatted in the page locale (without it `NumberField`'s `tr-TR` default applies).
    - Emitted numbers are always within `min..max`. Above `max` is clamped while typing; below `min` is not emitted while typing (typing `50` with `min: 10` emits only `50`) and is clamped to `min` when the field loses focus.
    - `description` is linked with `aria-describedby` to the control and, for nullable numbers, to the "unlimited" Switch.
  - `NumberField`: new `incrementLabel` / `decrementLabel` (step button names; defaults stay `"Artır"` / `"Azalt"` for backward compatibility) and `aria-describedby`, forwarded to the inner input.
  - `ResultState`: new `toneLabel?: string` for the screen-reader tone text (e.g. `"Error"`). Without it the existing Turkish mapping (`"Hata"`, `"Başarılı"` …) is kept.
  - `FooterColumns`: new `gridClassName` (link grid) and `brandClassName` (logo/description cell), so consumers no longer need structural selectors such as `[&>div>div:first-child]`.
  - `LanguageSelectorTrigger` (and `LanguageSelectorTriggerProps`): the `LanguageSelector` trigger button on its own (`label`, `code`, `variant`, `flag?`, `ariaLabel?`, plus button attributes and ref), for placeholders while a lazily loaded selector loads. It lives in its own module (`ui-extras/language-selector-trigger`) that does not import DropdownMenu, so importing only the trigger keeps Radix DropdownMenu out of the consumer bundle.

  Behavior changes in existing components:

  - `LanguageSelector` renders its trigger through `LanguageSelectorTrigger`. The markup is the same, except that the button gets a `group/lang-trigger` class and the chevron rotates via `group-data-[state=open]/lang-trigger:rotate-180` instead of internal state. A `full` selector with an empty language list now shows the `full` layout (label + `--`) instead of the compact one.
  - `NoticeStackProvider`: each notice's `render` runs inside its own error boundary. A notice that throws is hidden (treated as dismissed until it re-registers) and the next notice is shown, instead of the error crashing the tree. Dismissing a notice that is not shown never moves focus later (the focus-restore flag lasts at most one commit).

  `@wowsyler/ds-tokens`:

  - `css/themes.css` now contains only `@import`s. The `:root { --font-* }` fallbacks moved to the new `css/fonts-fallback.css`, which is the **first** import, so theme classes come after it and win. Before, the `:root` block came after the theme imports and, at the same specificity, overrode a theme's `--font-*` on `<html class="theme-…">`. Pages with a theme class on `<html>` now get the theme fonts there.

### Patch Changes

- Updated dependencies [8fdfb23]
- Updated dependencies [0aef64e]
- Updated dependencies [dfb9564]
  - @wowsyler/ds-tokens@0.2.0
