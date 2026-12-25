# @wowsyler/ds-tokens

## 0.13.1

### Patch Changes

- 2879ac3: Hata metni (`--destructive-text`, native `colors.destructiveText`) bileşenlerin kullandığı renkli zeminlerin hepsinde
  AA'yı (4,5:1) tutar: iç içe kırmızı tint'ler, üzerine gelinen ve okunmamış satırlardaki rozetler, uyarı ve başarı
  kutuları. Yalnız açıklık değişti, ton aynı: açık kipte biraz daha koyu, koyu kipte biraz daha açık. Koyu
  `textmanipulator` değişmedi. `accent` zemini kapsam dışıdır.

  Kendi temasını `resolveColors` ile türeten projelerde de `destructiveText` aynı kurala göre değişebilir.

## 0.13.0

### Patch Changes

- 6c6e3f7: Koyu `randevu`: `destructiveText` `#EC5F5F` → `#ED6363`. Hata metni uyarı ve başarı zeminlerinde (`bg-warning/10`,
  `bg-success/10`) AA'yı tutar. Diğer temalar aynı.

## 0.12.0

### Patch Changes

- e8737c4: `v4-bridge.css`: Tailwind 4'te `text-destructive` artık preset'teki gibi metin-güvenli `--destructive-text`'e bağlıdır (AA, bütün temalar). `bg-destructive` ve `border-destructive` değişmez. Yalnız köprüyü kullanan uygulamada hata metni bazı temalarda biraz daha açık ya da koyu görünür.

## 0.11.0

### Minor Changes

- 19cb0ce: Ürünlerde ayrı ayrı yazılmış ortak kalıplar (yalnız ekleme; mevcut bileşenler değişmedi).

  - Web: `CookieConsentBanner`, `CookiePreferencesDialog`, `DestructiveConfirmDialog`, `ResendAction`, `EmailVerificationBanner`, `TwoFactorSetup`, `RecoveryCodes`; `/marketing`: `FaqList`, `PlanComparisonTable`, `BillingPeriodToggle`.
  - RN: `EmailVerificationBanner`.
  - `LanguageSelectorTrigger` `variant="full"`: ad ile kod arasına boşluk metni eklendi; görünüm aynı, görünen metin erişilebilir adla eşleşir (WCAG 2.5.3).

## 0.10.1

## 0.10.0

### Minor Changes

- c601d84: `checkThemeContrast(theme)` dışa açıldı (`TEXT_PAIRS` ve `NON_TEXT_PAIRS` ile birlikte): temasını kendi reposunda tutan uygulama, paketteki temalarla aynı WCAG AA denetimini kendi testinde çalıştırır.

## 0.9.1

## 0.9.0

### Minor Changes

- 1aaedb4: textmanipulator: Plus Jakarta Sans için ölçüleri eşlenmiş yedek yazı tipi (harfler ve boşluk için iki yüz). `fonts.css`'e `"Plus Jakarta Sans Fallback"` (yerel Arial, harfler `size-adjust` 108,5 %, boşluk 61,19 %, satır yüksekliği aynı; indirme yok) eklendi ve `--font-sans` / `--font-serif` / `--font-display` zincirinde ikinci sırada. Yazı tipi gelince çok daha az satır yeniden kırılıyor (CLS). `unicode-range` yalnız latin + latin-ext: Kiril, Devanagari ve CJK harfleri sistem yazı tipinde kalır, boşlukları gerçek yazı tipinin genişliğini alır. Arial'ı olmayan sistemlerde görünüm değişmez. Diğer temalar etkilenmez.
- 675ee50: textmanipulator açık mod: `destructive` `#DC2626` → `#B91C1C`. Beyaz metin, hover'da zemine karışan kırmızı üzerinde AA'nın altındaydı (Button `/90` 4,30, Badge `/80` 3,78; şimdi 5,58 ve 4,69). Görünür değişiklik: yıkıcı düğme, rozet, hata metni ve hata kenarlığı açık modda biraz koyulaşır. Koyu mod ve marka renkleri aynı.

## 0.8.0

### Minor Changes

- 0b6ff6b: SEOLoader teması eklendi (`seoloader`, proje `seo-world`): teal primary (`#0F766E` / dark `#2DD4BF`), teal → sky gradyan, slate nötrler, Plus Jakarta Sans + JetBrains Mono, radius 10.

## 0.7.5

### Patch Changes

- 61495b5: ui: Steps `variant="emphasis"` (FormWizard adım listesi) dar ekranda üst üste binmiyor — kelime kırılır, açıklama <sm gizli.
  native: BudgetBar `fractionDigits` (üst satır tutarlarının ondalık hanesi; varsayılan 0).

## 0.7.4

### Patch Changes

- 39b8c71: Hata metni kontrastı: yeni türetilmiş `destructiveText` token'ı (`--destructive-text`, v4 `--color-destructive-text`, native `colors.destructiveText`). Tüm temalarda background/card/popover/muted, `bg-destructive/10`–`/15` ve `destructiveSubtle` üzerinde ≥ 4,5:1. Tailwind v3 preset'inde `text-destructive` artık buna bağlı (sınıf adı aynı); `bg-/border-/ring-destructive` dolguları değişmez. Görünür değişiklik: koyu modda hata metni açılır (ör. dolap `#B91C1C` 3,07:1 → `#D47272` 6,11:1), açık modda biraz koyulaşır. Native bileşenler metin/ikon için `destructiveText` kullanır.

## 0.7.3

### Patch Changes

- 1471dd2: native: ErrorState yeniden dene, LockedOverlay ve OnboardingCarousel düğmeleri ortalanmış kapta sola yaslanmıyor (`layout="auto"`).

## 0.7.2

### Patch Changes

- 60795b6: ui: FormWizard `headingLevel` (2–6, varsayılan 3) — adım başlığı sayfa başlık hiyerarşisine uyar (WCAG 1.3.1).

## 0.7.1

### Patch Changes

- faec265: 0.7.1 — erişilebilirlik yaması (contents-automation 2026-12-09). Kırıcı değişiklik yok; yeni her şey isteğe bağlı, görünüm aynı.

  - ui (a11y): MultiSelect seçenek satırı seçili durumu `aria-checked` ile duyurur (cmdk `aria-selected` vurgu olarak kalır; ad değişmez).
  - ui (davranış): FormWizard `loading` artık Button `loading`/`pendingLabel` — İleri/Tamamla düğmesi `disabled` olmaz, odak korunur (`aria-busy` + `aria-disabled`); yeni örnek başına `loadingLabel` (varsayılan sözlük).
  - ui (davranış): MonthCalendar `renderDay` içeriğindeki etkileşimli öğelere (düğme, bağlantı, giriş…) tıklama hücrenin seçimine kabarmaz.
  - ui: Combobox `allowDeselect` (varsayılan `true`, önceki davranış; `false` seçili seçeneği yeniden seçince değeri korur) ve `listLabel` (liste kutusu adı).
  - ui: HeatCalendar `formatSummary(summary, { label, weeks, days, activeDays, total })` — özete ek değer (ör. toplam yayın).
  - tokens, native: değişiklik yok (sabit grup).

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

## 0.5.0

### Patch Changes

- 521963a: `textmanipulator` koyu tema: `destructive` artık `#F87171` (önceden `#DC2626`), `destructiveForeground` artık `#0B0B12` (önceden `#FAFAFA`). `text-destructive` hata metni kart üzerinde 6.62:1, sayfa zemininde 7.09:1 (önceden 3.79:1 / 4.06:1). Destructive düğme ve rozet metni dinlenmede 7.09:1; Button hover'ında (`bg-destructive/90`) en az 5.89:1, Badge hover'ında (`bg-destructive/80`) en az 4.87:1. Açık tema ve diğer temalar değişmedi. Kontrast testi bu temada destructive metnini ve koyu moddaki hover karışımlarını (sayfa ve kart zemininde) 4.5 eşiğiyle denetliyor.

## 0.4.2

## 0.4.1

## 0.4.0

### Minor Changes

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
- 4f751ee: `inspectrelease` teması eklendi (7. tema). InspectRelease (browser-compare) kendi kimliğini korur:
  - primary neredeyse siyah `#171717` (dark'ta `#F7F7F8`), shadcn neutral nötrler;
  - durum renkleri diff sınıflandırma token'larından gelir;
  - grafik ve gradyan renkleri marka moru ve camgöbeğidir;
  - fontlar IBM Plex Sans + Archivo + IBM Plex Mono, radius 8px.

  Değerler uygulamanın `globals.css` dosyasından `hslToHex` ile çevrildi. Kontrast eşiğini tutmayan iki light değer
  (`info`, `chart2`) `ensureContrast` ile koyulaştırıldı. Tüm WCAG kontrast testleri geçiyor.

  `tailwindcss` peer aralığı `^3.4.0 || ^4.0.0` oldu. Peer hâlâ isteğe bağlıdır; v4 projelerinde peer uyarısı
  artık çıkmaz.

- c06945e: Token sözleşmesi v2:
  - Türetilmiş semantik renkler (`src/derive.ts`): `{primary,success,warning,destructive,info}Subtle/SubtleForeground/Border`, `borderStrong` (≥3:1), `placeholder`, `disabled`, `disabledSurface`, `link`, `focusRing`, `scrim`, `onMedia`, `surface1-3`, `chart6-8`, `chartGrid/Axis`, sıralı (`chartSeq1-5`) ve ıraksak (`chartDiv1-5`) rampalar. Temalar `extended` ile ezebilir.
  - Yeni ölçekler: `motion` (duration/easing), `zIndex` (raised/tooltip eklendi), tek `elevation` (0–5, web + native), `opacity`, `focusRing`, `density`, `iconSize`, `letterSpacing`, `textStyles`, `fontSize.2xs`.
  - Tailwind preset: `z-modal`, `duration-base`, `ease-standard`, `opacity-disabled`, `text-2xs`, `bg-primary-subtle`, `border-border-strong`, `bg-surface-2`, `bg-chart-6`, `size-icon-md` … (mevcut sınıflar değişmedi).
  - Çıktılar: `dist/css/scales.css`, `dist/tokens/<tema>.json` (W3C DTCG), `--chart-N` alias'ları, Tailwind v4 köprüsüne font-display / radius-2xl / gölge / easing / chart alias'ları.
  - Native: `NativeTheme` artık `lineHeight`, `letterSpacing`, `textStyles`, `elevation`, `zIndex`, `motion`, `opacity`, `iconSize`, `density` ve türetilmiş renkleri taşır.
  - Erişilebilirlik: light temalarda 3:1'in altındaki grafik renkleri (deploylens chart4; dolap chart2/4/5; glowscan chart2-5; fisly chart1/3) aynı tonda koyulaştırıldı.
  - KIRICI: kullanılmayan `scales.shadows` kaldırıldı → `scales.elevation[n].web`.

### Patch Changes

- origin/main (0.2.0–0.3.0) birleşmesi — upstream bileşenleri API sözleşmesi v2'ye bağlandı (bkz. docs/migration-0.2.md "0.3.0'dan 0.4.0'a"):
  - `OptionForm`: `values`/`onValuesChange` → `value`/`defaultValue`/`onValueChange(next, name)` (KIRICI, alias yok); `labels` isteğe bağlı (sözlük).
  - `TextWorkspace` `labels`, `SplitWorkspace` `tabLabels`/`handleLabel`, `NoticeStack` `label`, `LanguageSelector` `label`, `DiffViewer` `labels`, `UserAccountMenu` `*Label`, `NumberField` `increment/decrementLabel`, `Dialog`/`Sheet` `closeLabel` varsayılanları `useDsMessages` sözlüğünden (tr + en). Varsayılan dil `tr`.
  - `useHotkey` tek API'de birleşti (upstream `allowInInputs`/`window`/Kiril `code` yedeği + `event`/`platform`, harflerde birebir Shift, dışa aktarılan yardımcılar).
  - `ResultState.toneLabel` → `StateView.toneLabel`; `BottomSheetDraggable` kapat hedefi (`touch-hitbox`) → `DrawerContent variant="sheet"`.
  - `SegmentedControl` `aria-labelledby` verildiğinde sözlükteki genel `aria-label`'ı eklemez.
  - `NoticeStack` `z-50` → `z-sticky`; `LanguageSelectorTrigger` `size="default"` → `md`.
  - tokens: textmanipulator light `chart4` `#CE8509` (WCAG 1.4.11 grafik kontrastı).

## 0.3.0

## 0.2.1

### Patch Changes

- d6aea62: textmanipulator theme: brand colours from the logo. Primary, ring and sidebar primary/ring now use the logo violet (`#6C30ED` light, `#A782F7` dark, same 259° hue); the brand gradient runs from the logo violet to the logo blue (`#6C30ED` → `#0A64FF` light, `#A782F7` → `#4E8EFF` dark); chart1/chart2, accent, accent foreground, dark primary foreground and the light shadow colour are re-tinted to match. All pairs pass the WCAG AA contrast tests.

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

### Patch Changes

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
