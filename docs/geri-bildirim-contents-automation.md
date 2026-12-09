# contents-automation tasarım sistemi talepleri — durum (0.5.3)

Kaynak: contents-automation `docs/design-system-requests.md` (78 satır, 2026-10-10 … 2026-11-04). Her satır 0.5.3
kaynak koduna karşı denetlendi (dosya:satır kanıtıyla). Satır no tablodaki sıradır. Durumlar:

- **Çözüldü (X)** — X sürümünde çözülmüştü; uygulama geçici çözümünü kaldırabilir.
- **0.5.3'te düzeltildi** — bu sürümde.
- **Kısmen** — bir bölümü çözüldü; kalan kısım "Not" sütununda.
- **Yapılmayacak / sonraya** — gerekçeyle. "Sonraya" = yeni API/davranış gerektiren, yama sürümüne uymayan iş (0.6 adayı).

i18n satırlarında ölçüt: metin artık bileşen sözlüğünden (`lib/dict/<ad>.ts`, 13 dil) geliyorsa ve uygulama
`DsLocaleProvider locale`/`messages` ile değiştirebiliyorsa **çözüldü** sayıldı. Talep ayrıca tek örnek için ayrı bir
prop istiyorsa ve bu prop yoksa not düşüldü: sözlük ezmesi (`messages={{ planCard: { current: "…" } }}`) aynı işi görür,
bu yüzden yama sürümünde prop eklenmedi.

## Özet

| Durum | Satır sayısı |
|---|---|
| Önceki sürümlerde çözüldü (0.1.0–0.5.2) — 3'üne 0.5.3'te ek düzeltme (11, 30, 38) | 42 |
| 0.5.3'te düzeltildi | 13 |
| Kısmen (kalan kısım sonraya; 4'ünde 0.5.3'te ilerleme: 18, 27, 28, 54) | 11 |
| Yapılmayacak ya da sonraya (yeni bileşen/özellik, varsayılan değişikliği, risk) | 12 |
| **Toplam** | **78** |

**0.6.0 güncellemesi:** "Sonraya" / "Kısmen" satırlarından 9'u 0.6.0'da ele alındı — 24, 34, 35, 44, 49, 50, 55 çözüldü;
9 (daraltma) ve 27 (`aria-describedby`) ilerledi, kalanları satırın notunda. Yukarıdaki sayılar 0.5.3 denetimidir.
Ayrıntı: [migration § 0.6.0](migration-0.2.md#060--proje-istekleri-yeni-isteğe-bağlı-apiler).

**0.7.0 güncellemesi:** 2026-12-08 geri taşıma oturumunun 9 yeni satırı (79–87) [aşağıda](#070--2026-12-08-satırları);
hepsi 0.7.0'da çözüldü. Önceki satırlardan 17 (QrCode), 18 (TimezoneSelect `aria-labelledby`), 27 (Combobox
`description`), 47 (FormWizard odağı), 56 (LightboxViewer video) ve 64 (HeatCalendar tarih/hafta başlangıcı) da
bununla kapandı.

**0.7.1 güncellemesi:** 2026-12-09 geri bildiriminin 5 satırı (88–92) [aşağıda](#071--2026-12-09-satırları); hepsi
0.7.1'de (yama) çözüldü.

Yinelenen satırlar: 4 = 8 (ThemeModeToggle), 12 = 33 (CopyButton), 35 = 43 (CursorPagination), 37 ⊂ 47 (MultiSelect),
22 ⊂ 70 (PlanCard), 19 ≈ 53 (Dialog / Sheet kapatma adı).

## Tablo

| # | Talep | Bileşen | Durum | Not |
|---|---|---|---|---|
| 1 | LineChart `--chart-N` / `--chartN` | LineChart | Çözüldü (0.1.0; `--chart-1..8` takma adları 0.4.0) | `chart-primitives.tsx` `hsl(var(--chartN))` |
| 2 | v4 köprüsünde `--color-chart-1..5` | ds-tokens `v4-bridge.css` | Çözüldü (0.4.0) | `bg-chart-1` üretilir |
| 3 | `tailwindcss` peer aralığı | ds-ui, ds-tokens | Çözüldü (0.4.0) | `^3.4.0 \|\| ^4.0.0`, isteğe bağlı peer |
| 4 | ThemeModeToggle / ThemeDirectionToggle sabit Türkçe ad | ThemeModeToggle | Çözüldü (0.4.0, sözlük) | `m.themeToggle.*`; ayrı `labels` prop'u yok (sözlük ezmesi) |
| 5 | Kurulum `.npmrc` kimlik satırı | docs | Çözüldü (npmjs, 2026-12-07) | Uygulama da kapattı |
| 6 | LanguageSelector "Dil:" | LanguageSelector | Çözüldü (0.2.0 `triggerAriaLabel`, 0.4.0 sözlük) | |
| 7 | Sidebar mobil çekmece / Trigger / Rail metinleri | Sidebar | **0.5.3'te düzeltildi** | Metinler 0.4.0'dan beri sözlükte; `tr` sözlükte kalan İngilizce "Sidebar" / "Displays the mobile sidebar." Türkçeleştirildi |
| 8 | ThemeModeToggle geçici sarmalayıcı | ThemeModeToggle | Çözüldü (0.4.0) | = 4 |
| 9 | SidebarShell daraltılamaz, mobilde gizli | SidebarShell | Sonraya | Daraltma/çekmece/çerez yeni davranış; `SidebarProvider` + `Sidebar` + `SidebarInset` (uygulamanın kullandığı) önerilen yol. 0.5.3 katman düzeltmesiyle `Sidebar` v4'te masaüstünde görünür. **0.6.0:** `SidebarShell collapsible` (masaüstü daraltma, `useSidebarShell`). Mobil çekmece/çerez yine kapsam dışı |
| 10 | MarketingShell mobil menü, `main` id; AuthShell `main` | MarketingShell, AuthShell | Sonraya | Yeni yuva/prop; AuthShell'e `<main>` eklemek, kendi `<main>`'iyle saran uygulamada çift landmark yaratır (davranış değişikliği) |
| 11 | ResultState / AlertCallout tonu ve kapatma adı | StateView, Alert | Çözüldü (0.2.0 `toneLabel`/`dismissLabel`, 0.4.0 sözlük) + **0.5.3** | 0.5.3: gradyan bandın sabit `aria-label="Duyuru"`'su sözlüğe (`m.alert.announcement`) |
| 12 | StatusDot / CopyButton Türkçe varsayılanlar | StatusDot, CopyButton | Çözüldü (0.4.0) | |
| 13 | PasswordInput göster/gizle | PasswordInput | Çözüldü (0.4.0) | `showLabel`/`hideLabel` + sözlük |
| 14 | SocialAuthButtons / AuthForm etiketleri | SocialAuthButtons, AuthForm | **0.5.3'te düzeltildi** | AuthForm 0.4.0'da sözlükteydi; SocialAuthButtons sabit "Google ile devam et" → `m.authForm.continueWith`, yeni `labels` |
| 15 | Spinner varsayılan ad | Spinner | Çözüldü (0.4.0) | |
| 16 | react-hook-form bağımlılık olarak | ds-ui | Çözüldü (0.4.0) | isteğe bağlı peer; `/form` girişi |
| 17 | QrCode gerçek QR kodlamıyor | QrCode | Sonraya | Yeni kodlayıcı bağımlılığı + prop'lar; yama sürümüne uymaz. **0.7.0:** `scannable` — bağımlılıksız kodlayıcı (bayt kipi, sürüm 1–40, `errorCorrection`, `quietZone`); varsayılan dekoratif kaldı (satır 87) |
| 18 | TimezoneSelect adları | TimezoneSelect | Kısmen (0.4.0 sözlük; **0.5.3** liste adı) | 0.5.3: listede "Suggestions" sızmaz (CommandList). Kalan: `aria-labelledby` geçişi, varsayılan dilim adlarının Türkçe olması (`Intl.DisplayNames`'e geçiş). **0.7.0:** `id`, `aria-label`, `aria-labelledby`, `aria-describedby` tetiğe iletilir (satır 85) |
| 19 | DialogContent kapatma adı | Dialog | Çözüldü (0.2.0 `closeLabel`, 0.4.0 sözlük) | |
| 20 | CommandList "Suggestions" | Command | **0.5.3'te düzeltildi** | Varsayılan ad `m.commandPalette.suggestions` (13 dil); `label` ezer. Combobox, TimezoneSelect, AccountSwitcher, MultiSelect, FacetedFilter'a da yansır |
| 21 | UploadFileList durum etiketleri | UploadFileList | Çözüldü (0.4.0) | |
| 22 | PlanCard "Mevcut plan" | PlanCard | Çözüldü (0.4.0, sözlük) | `currentLabel` prop'u yok (sözlük ezmesi) |
| 23 | SegmentedControl grup adı | SegmentedControl | Çözüldü (0.4.0) | `aria-labelledby` verilince varsayılan atlanır |
| 24 | Button loading odağı düşürüyor | Button, ActionButton | Sonraya | Yeni `loading` API'si (aria-disabled + tık engeli); 0.6 adayı. **0.6.0'da çözüldü (Button):** `loading` (aria-disabled + aria-busy, odak korunur, tık/gönderim engeli) + `pendingLabel`. ActionButton değişmedi |
| 25 | IntegrationCard durum noktası canlı bölge | IntegrationCard | **0.5.3'te düzeltildi** | Nokta dekoratif (`aria-hidden`); durum rozette yazılı |
| 26 | FormMessage / useFormField React Compiler ile bayat | Form | **0.5.3'te düzeltildi** | `useFormState({ name })` aboneliği; `useFormState` `/form`'dan dışa aktarılır |
| 27 | Combobox form alanı olarak eksik | Combobox | Kısmen (0.4.2 `aria-invalid`; **0.5.3** liste adı) | Kalan: `aria-describedby` iletimi, seçenek `description`. **0.6.0:** `aria-describedby` iletilir (FormControl bağı). Kalan: seçenek `description`. **0.7.0:** seçenek `description` (satır 85) |
| 28 | BarChart ad ve renkler | BarChart | Kısmen (**0.5.3**) | 0.5.3: sabit "Cubuk grafik" → sözlük, değerler `Intl` ile, yeni `formatValue`. Kalan: tek renk / `colorIndex` (görsel varsayılan değişmesin diye sonraya) |
| 29 | PeriodSwitcher adları | PeriodSwitcher | Çözüldü (0.4.0) | `labels` |
| 30 | NumberField form alanı | NumberField | Çözüldü (0.2.0 aria-*) + **0.5.3** | 0.5.3: `locale` varsayılanı sağlayıcı dili. `currency` varsayılanı "TRY" kalır (para birimi dilden türetilemez; verin) |
| 31 | Bağlı hesap satırı bileşeni | — | Yapılmayacak (yeni bileşen) | Uygulamadaki `account-row` uygun; DS'e aday olarak ayrıca değerlendirilir |
| 32 | CountdownTimer ekran okuyucu özeti | CountdownTimer | Çözüldü (0.4.0, sözlük) | `srLabel` prop'u yok (sözlük ezmesi) |
| 33 | CopyButton Türkçe varsayılanlar | CopyButton | Çözüldü (0.4.0) | = 12 |
| 34 | DateRangePicker adlar ve ön ayarlar | DateRangePicker | Kısmen (0.4.0 sözlük) | Kalan: varsayılan ön ayar adları ve date-fns `tr` yerel ayarı sabit (0.6). **0.6.0'da çözüldü:** ön ayar adları sözlükte (13 dil), date-fns dili DS dilinden (tr / en-US, diğerleri Intl ya da `locale`) |
| 35 | CursorPagination düğmeler, yalnız-ileri kip | CursorPagination | Çözüldü (0.4.0, metinler) | Yalnız-ileri kip (önceki düğmesini gizleme) sonraya. **0.6.0'da çözüldü:** `showPrevious={false}` yalnız-ileri kip |
| 36 | ActiveFilterChips kaldırma adı | ActiveFilterChips | Çözüldü (0.4.0, sözlük) | `removeLabel` prop'u yok |
| 37 | MultiSelect metinler, etiketlenemeyen tetik | MultiSelect | Çözüldü (0.4.0 sözlük + `aria-labelledby`) | |
| 38 | QuotaMeter metinleri (artık `Meter`) | Meter | Çözüldü (0.4.0 `labels`) + **0.5.3** | 0.5.3: varsayılan sayı biçimi sabit "tr-TR" yerine sağlayıcı dili |
| 39 | Progress değeri role vermiyor | Progress | **0.5.3'te düzeltildi** | `value` köke → `aria-valuenow` |
| 40 | MemberRoleRow menü/durum metinleri | MemberRoleRow | Çözüldü (0.4.0) | 0.5.3: avatar baş harfleri grafem + dil (bulgu D) |
| 41 | AccountSwitcher adları | AccountSwitcher | Çözüldü (0.4.0, sözlük) | Ayrı `triggerLabel` prop'u yok |
| 42 | NotificationPreferences kilitli-açık hücre | NotificationPreferences | Kısmen (0.4.0 metin) | `lockedChannels` yeni durum; sonraya |
| 43 | CursorPagination etiketleri | CursorPagination | Çözüldü (0.4.0) | = 35 |
| 44 | NavTabs sayfa gezinmesi için sekme semantiği | NavTabs | Sonraya | Bağlantı kipi (`nav` + `aria-current`) yeni API. **0.6.0'da çözüldü:** `NavTabs mode="links"` (`nav` + `aria-current`, `asChild` router bağlantısı) |
| 45 | FilterToolbar / SearchBar / FacetedFilter / Pagination | çeşitli | Çözüldü (0.4.0) | |
| 46 | DiffViewer adları | DiffViewer | Çözüldü (0.3.0 `labels`, 0.4.0 sözlük) | |
| 47 | FormWizard / MultiSelect / ColorPicker | FormWizard, ColorPicker | Kısmen (0.4.0 sözlük, denetimli adım) | Kalan: adım başlığına odak, ColorPicker varsayılan renk adları. **0.7.0:** adım başlığına odak, örnek başına `label` (satır 86) |
| 48 | Slider değer metni ve ad | Slider | **0.5.3'te düzeltildi** | Yeni `getAriaValueText`; yalnız `aria-labelledby` verilince tutamaç adsız kalıyordu, bağlanır |
| 49 | ToggleCard pasif gerekçesi | ToggleCard | Sonraya | `disabledReason` yuvası yeni API. **0.6.0'da çözüldü:** `disabledReason` (görünür metin + `aria-describedby`) |
| 50 | TimePicker / DatePicker metinleri | TimePicker, DatePicker | Kısmen (0.4.0 sözlük) | DatePicker date-fns `tr` yerel ayarı sabit; dil eşlemesi 0.6. **0.6.0'da çözüldü (DatePicker):** yeni `locale`; verilmezse DS dilinden (tr / en-US, diğerleri Intl) |
| 51 | Ay görünümü olay ızgarası | MonthCalendar | Çözüldü (0.4.0) | `renderDay`, roving tabindex, "+N" |
| 52 | WeekCalendar çakışma, ad, saat biçimi | WeekCalendar | Çözüldü (0.4.0, alternatif) | `Scheduler view="week"`: çakışma şeritleri, `renderEvent`, Intl saat. WeekCalendar değişmedi |
| 53 | SheetContent kapatma adı | Sheet | Çözüldü (0.2.0 `closeLabel`, 0.4.0 sözlük) | |
| 54 | LoadMore varsayılanlar, toplamsız akış | LoadMore | Kısmen (0.4.0 sözlük; **0.5.3** dil) | 0.5.3: sayaç biçimi sağlayıcı dilinde. Kalan: `total`'ın isteğe bağlı olması |
| 55 | ListRow meta küçülmüyor, yerel düğme değil | ListRow | Sonraya | `wrap` ve `<button>` kipi yeni API. **0.6.0'da çözüldü:** `wrap` ve `as="button"` |
| 56 | LightboxViewer adları, video | LightboxViewer | Çözüldü (0.4.0, sözlük) | Video öğesi yeni özellik (yapılmayacak). **0.7.0:** video öğesi (`type: "video"`, satır 86) |
| 57 | Carousel adları, gizlenemeyen denetimler | Carousel | Kısmen (0.4.0 sözlük + `showArrows`/`showDots`) | Dekoratif (odaklanmayan) kip sonraya |
| 58 | ChatBubble konuşan metni, `role` prop'u | ChatBubble | **0.5.3'te düzeltildi** (metin) | Sabit "Kullanici:"/"Asistan:" → sözlük, yeni `speakerLabel` (`null` gizler). `role` prop adı değişmedi (kırıcı) |
| 59 | Timeline durum metni | Timeline | Çözüldü (0.4.0, sözlük) | |
| 60 | BulkActionBar varsayılanlar, belge düzeyinde Escape | BulkActionBar | **0.5.3'te düzeltildi** | Metinler 0.4.0; Escape başka katmanca işlendiyse (`defaultPrevented`) seçim silinmez |
| 61 | Tag kaldırma adı | Tag | Çözüldü (0.4.0) | `removeLabel` |
| 62 | NotificationBell / Panel metinleri | NotificationBell | Çözüldü (0.4.0) | |
| 63 | OnboardingChecklist metinleri | OnboardingChecklist | Çözüldü (0.4.0) | |
| 64 | HeatCalendar özet ve gösterge | HeatCalendar | Çözüldü (0.4.0, sözlük) | Tarih/hafta başlangıcı yeni özellik (sonraya). **0.7.0:** tarihli kip, `weekStartsOn`, eşikler (satır 86) |
| 65 | KpiTile / StatCard / TrendDeltaBadge delta metni | Stat, TrendDeltaBadge | Çözüldü (0.4.0) | `Stat trendLabels` + sözlük |
| 66 | AreaChart yumuşatma, boş metin, gruplu çubuk | AreaChart | Kısmen (0.4.0 boş metin sözlükte, Grouped/StackedBarChart) | Varsayılan `smooth` değişmez (görsel varsayılan); seyrek veride `smooth={false}` |
| 67 | Katmansız `.max-w-none` katmanlı `sm:max-w-*`'ı eziyor | `styles.layered.css` | **0.5.3'te düzeltildi** | `@layer ds` + `@layer ds-variants`; geçiş adımları kurulum §6 |
| 68 | Düzenlenebilir satır numaralı alan | — | Yapılmayacak (yeni bileşen) | |
| 69 | DataTable yönetim listeleri | DataTable | Kısmen (0.4.0 `labels`) | İmleç sayfalama kipi sonraya |
| 70 | PricingTable / PlanCard / BrowserFrame metinleri | PricingTable, PlanCard, BrowserFrame | Çözüldü (0.4.0, sözlük) | |
| 71 | LogoCloud `opacity-60` kontrastı | LogoCloud | Yapılmayacak | Logo/marka metni WCAG 1.4.3 logotip istisnası; soluk logo şeridi görsel dilin parçası. Okunması gereken metinde `className="opacity-100"` |
| 72 | PlanCard yanıltıcı onay işareti | PlanCard | **0.5.3'te düzeltildi** | `features` öğesi `{ label, included: false }` |
| 73 | Badge yumuşak varyant kontrastı | Badge | Çözüldü (0.4.2) | `bg-*-subtle text-*-subtle-foreground`, token testi ≥ 4,5 |
| 74 | AlertCallout açıklama kontrastı | Alert | **0.5.3'te düzeltildi** | `text-foreground`; 7 tema × 2 mod kontrast testi |
| 75 | SkipLink dinlenme durumunda 1×1 px | SkipLink | Yapılmayacak | Görünmez (`sr-only`) öğe dokunma hedefi değil; WebKit axe yanlış pozitifi. Kutuyu ekran dışına taşımak kapsayıcıya göre görünür kalma riski taşır |
| 76 | Barrel ağaç sarsmıyor (Turbopack) | ds-ui | Çözüldü (0.5.2) | Saf işaretleme + `sideEffects`; Turbopack'te uygulamada yeniden ölçülmeli |
| 77 | ResponsiveDialog `onOpenAutoFocus`/`onCloseAutoFocus` | ResponsiveDialog | **0.5.3'te düzeltildi** | Çalışma zamanında iletiliyordu; artık tipte |
| 78 | v3 `transform` ile v4 `translate` çift kaydırma | `styles.css` | Yapılmayacak (0.5.3) | Katman sırası çözmez (iki farklı özellik). DS CSS'ini v4 ile derlemek ya da dönüşümleri `translate` özelliğine çevirmek Dialog animasyonlarını değiştirir; 0.6 adayı. Geçici: DS öğelerinin taşıdığı `translate-*` sınıflarını uygulamada da kullanmayın |

## 0.7.0 — 2026-12-08 satırları

contents-automation 0.6.0 geri taşıma oturumunun yeni satırları (`docs/design-system-requests.md`, 2026-12-08). Hepsi
0.7.0'da ele alındı; ayrıntı ve örnekler: [migration § 0.7.0](migration-0.2.md#070--proje-boşlukları-contents-automation-2026-12-08-dolap).
Testler: `packages/ui/test/backlog-0.7.test.tsx`, `packages/ui/test/qr-encode.test.tsx`.

| # | Talep | Bileşen | Durum | Not |
|---|---|---|---|---|
| 79 | Seçili dil ekran okuyucuya bildirilmiyor; yerel adda `lang` yok; `modal` seçilemiyor | LanguageSelector | **0.7.0'da düzeltildi** | `menuitemradio` + `aria-checked`, yerel ad `lang` (`option.lang` ya da `value`), `modal` prop'u. Sarmalayıcı (`language-switcher.tsx`) kaldırılabilir |
| 80 | `onModeChange` yok; ad/ikon sunucuda bilinmeyen moddan (React 418) | ThemeModeToggle | **0.7.0'da düzeltildi** | `onModeChange(mode)`; `system` modunda hidrasyon bitene dek nötr ad (`m.themeToggle.toggle`, 13 dil) + `.dark` sınıfına bağlı ikon. Açık mod sunucuda da doğru |
| 81 | `SidebarTrigger` `aria-expanded` vermiyor | Sidebar | **0.7.0'da düzeltildi** | `aria-expanded` (masaüstü/mobil durum) + `aria-controls` (panel kimliği; mobilde çekmece açıkken). `app-topbar.tsx`'teki elle geçirilen `aria-expanded` kaldırılabilir (tüketici prop'u yine önceliklidir) |
| 82 | İç alana sınıf verilemiyor | PasswordInput | **0.7.0'da düzeltildi** | `inputClassName` (`[&_input]:h-11` yerine `inputClassName="h-11"`) |
| 83 | Eylem yokken etkisiz "Bağla"/"Yönet" düğmesi | IntegrationCard | **0.7.0'da düzeltildi** (davranış) | `action` ve yeni `onAction` yoksa düğme çizilmez; varsayılan düğme için `onAction(connected)`. `action={false}` geçici çözümü gereksiz (zararsız) |
| 84 | `inline` gün eki sabit Türkçe "g" | CountdownTimer | **0.7.0'da düzeltildi** (davranış) | `m.countdownTimer.daysShort(n)` (13 dil, CLDR dar birim; tr "3g" aynı). `hideDays` geçici çözümü gereksiz |
| 85 | Form alanı eksikleri | MultiSelect, Combobox, TimezoneSelect, TagInput | **0.7.0'da düzeltildi** | MultiSelect `aria-describedby`, `removeLabel`, `selectedLabel`. Combobox seçenek `description` (ikinci satır, `aria-describedby`). TimezoneSelect `id` / `aria-label` / `aria-labelledby` / `aria-describedby`. TagInput `removeLabel`, `addLabel`, `showAddButton`. `ds-candidates/` sarmalayıcıları (`multi-select`, `search-select`, `time-zone-combobox`, `tag-list-input`) kaldırılabilir |
| 86 | FormWizard odak/ad/adım listesi; MonthCalendar saat dilimi ve hücre adı; LightboxViewer video; HeatCalendar tarihli kip | FormWizard, MonthCalendar, LightboxViewer, HeatCalendar | **0.7.0'da düzeltildi** | FormWizard: adım değişince odak başlıkta (varsayılan; `focusHeadingOnStepChange={false}`), `label`, `stepListLabel` (`<ol>` zaten `aria-current="step"`), `showStepList`. MonthCalendar: `timeZone`, `getDayKey`, etkinlik `dayKey`, `getDayLabel`. LightboxViewer: `{ type: "video", src, poster, tracks }` (yerel `<video controls>`). HeatCalendar: `days` (`date`, `value`, `tooltip`), `thresholds`, `start`/`end` (dışı boş hücre), `weekStartsOn`, tarih satırlı tablo. Kalan fark: `month-grid` sarmalayıcısı ızgarayı tamamen uygulamaya bırakıyor (`onMove`); DS kendi gezinmesini yapar |
| 87 | QrCode gerçek QR kodlamıyor (satır 17, 0.6.0 geri taşımada yeniden) | QrCode | **0.7.0'da düzeltildi** | `scannable` (+ `errorCorrection`, `quietZone`); `uqr` bağımlılığı ve `qr-code.tsx` sarmalayıcısı kaldırılabilir. Doğrulama: başvuru kodlayıcıyla 3200 matris birebir, jsQR 360/360 |

## 0.7.1 — 2026-12-09 satırları

0.7.0 sonrası geri bildirim (contents-automation, 2026-12-09). Hepsi 0.7.1 yamasında ele alındı; ayrıntı:
[migration § 0.7.1](migration-0.2.md#071--erişilebilirlik-yaması-contents-automation-2026-12-09).
Testler: `packages/ui/test/backlog-0.7.1.test.tsx`.

| # | Talep | Bileşen | Durum | Not |
|---|---|---|---|---|
| 88 | Listede seçili satır ekran okuyucuya duyurulmuyor (yalnız ikon) | MultiSelect | **0.7.1'de düzeltildi** | Seçenek `aria-checked` (cmdk `aria-selected` vurgu olarak kalır; ad ve görünüm aynı) |
| 89 | `loading` İleri düğmesini `disabled` yapıp odağı düşürüyor; örnek başına metin yok | FormWizard | **0.7.1'de düzeltildi** (davranış) | Button `loading` + `pendingLabel` (`aria-busy`, odak korunur); `loadingLabel` (varsayılan sözlük) |
| 90 | `renderDay` içeriğindeki tıklama hücrenin seçimine kabarıyor | MonthCalendar | **0.7.1'de düzeltildi** (davranış) | Etkileşimli öğe (düğme, bağlantı, giriş…) hedef denetimi; `stopPropagation` geçici çözümü gereksiz |
| 91 | Seçili seçeneği yeniden seçmek değeri temizliyor; liste adı örnek başına değil | Combobox | **0.7.1'de düzeltildi** | `allowDeselect` (varsayılan `true`, önceki davranış), `listLabel` |
| 92 | Özete ek değer (ör. toplam yayın sayısı) | HeatCalendar | **0.7.1'de düzeltildi** | `formatSummary(summary, { label, weeks, days, activeDays, total })` |

## 0.5.3'teki diğer düzeltmeler (listede yok, aynı denetimde bulundu)

- Avatar yedek baş harfleri (web: ProviderCard, AccountSwitcher, AppointmentCard, DeploymentRow, MemberRoleRow; RN: Avatar)
  emoji/vekil çiftleri bölüyordu ve dili yok sayıyordu.
- RN Banner başlıklı mesaj `mutedForeground` → `foreground` (Alert callout ile aynı kontrast hatası).
- Alert callout kapatma ikonu `/70` opaklıkta 2,5:1 → `text-muted-foreground` (≥ 3:1).
