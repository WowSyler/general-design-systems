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
| 17 | QrCode gerçek QR kodlamıyor | QrCode | Sonraya | Yeni kodlayıcı bağımlılığı + prop'lar; yama sürümüne uymaz |
| 18 | TimezoneSelect adları | TimezoneSelect | Kısmen (0.4.0 sözlük; **0.5.3** liste adı) | 0.5.3: listede "Suggestions" sızmaz (CommandList). Kalan: `aria-labelledby` geçişi, varsayılan dilim adlarının Türkçe olması (`Intl.DisplayNames`'e geçiş) |
| 19 | DialogContent kapatma adı | Dialog | Çözüldü (0.2.0 `closeLabel`, 0.4.0 sözlük) | |
| 20 | CommandList "Suggestions" | Command | **0.5.3'te düzeltildi** | Varsayılan ad `m.commandPalette.suggestions` (13 dil); `label` ezer. Combobox, TimezoneSelect, AccountSwitcher, MultiSelect, FacetedFilter'a da yansır |
| 21 | UploadFileList durum etiketleri | UploadFileList | Çözüldü (0.4.0) | |
| 22 | PlanCard "Mevcut plan" | PlanCard | Çözüldü (0.4.0, sözlük) | `currentLabel` prop'u yok (sözlük ezmesi) |
| 23 | SegmentedControl grup adı | SegmentedControl | Çözüldü (0.4.0) | `aria-labelledby` verilince varsayılan atlanır |
| 24 | Button loading odağı düşürüyor | Button, ActionButton | Sonraya | Yeni `loading` API'si (aria-disabled + tık engeli); 0.6 adayı. **0.6.0'da çözüldü (Button):** `loading` (aria-disabled + aria-busy, odak korunur, tık/gönderim engeli) + `pendingLabel`. ActionButton değişmedi |
| 25 | IntegrationCard durum noktası canlı bölge | IntegrationCard | **0.5.3'te düzeltildi** | Nokta dekoratif (`aria-hidden`); durum rozette yazılı |
| 26 | FormMessage / useFormField React Compiler ile bayat | Form | **0.5.3'te düzeltildi** | `useFormState({ name })` aboneliği; `useFormState` `/form`'dan dışa aktarılır |
| 27 | Combobox form alanı olarak eksik | Combobox | Kısmen (0.4.2 `aria-invalid`; **0.5.3** liste adı) | Kalan: `aria-describedby` iletimi, seçenek `description`. **0.6.0:** `aria-describedby` iletilir (FormControl bağı). Kalan: seçenek `description` |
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
| 47 | FormWizard / MultiSelect / ColorPicker | FormWizard, ColorPicker | Kısmen (0.4.0 sözlük, denetimli adım) | Kalan: adım başlığına odak, ColorPicker varsayılan renk adları |
| 48 | Slider değer metni ve ad | Slider | **0.5.3'te düzeltildi** | Yeni `getAriaValueText`; yalnız `aria-labelledby` verilince tutamaç adsız kalıyordu, bağlanır |
| 49 | ToggleCard pasif gerekçesi | ToggleCard | Sonraya | `disabledReason` yuvası yeni API. **0.6.0'da çözüldü:** `disabledReason` (görünür metin + `aria-describedby`) |
| 50 | TimePicker / DatePicker metinleri | TimePicker, DatePicker | Kısmen (0.4.0 sözlük) | DatePicker date-fns `tr` yerel ayarı sabit; dil eşlemesi 0.6. **0.6.0'da çözüldü (DatePicker):** yeni `locale`; verilmezse DS dilinden (tr / en-US, diğerleri Intl) |
| 51 | Ay görünümü olay ızgarası | MonthCalendar | Çözüldü (0.4.0) | `renderDay`, roving tabindex, "+N" |
| 52 | WeekCalendar çakışma, ad, saat biçimi | WeekCalendar | Çözüldü (0.4.0, alternatif) | `Scheduler view="week"`: çakışma şeritleri, `renderEvent`, Intl saat. WeekCalendar değişmedi |
| 53 | SheetContent kapatma adı | Sheet | Çözüldü (0.2.0 `closeLabel`, 0.4.0 sözlük) | |
| 54 | LoadMore varsayılanlar, toplamsız akış | LoadMore | Kısmen (0.4.0 sözlük; **0.5.3** dil) | 0.5.3: sayaç biçimi sağlayıcı dilinde. Kalan: `total`'ın isteğe bağlı olması |
| 55 | ListRow meta küçülmüyor, yerel düğme değil | ListRow | Sonraya | `wrap` ve `<button>` kipi yeni API. **0.6.0'da çözüldü:** `wrap` ve `as="button"` |
| 56 | LightboxViewer adları, video | LightboxViewer | Çözüldü (0.4.0, sözlük) | Video öğesi yeni özellik (yapılmayacak) |
| 57 | Carousel adları, gizlenemeyen denetimler | Carousel | Kısmen (0.4.0 sözlük + `showArrows`/`showDots`) | Dekoratif (odaklanmayan) kip sonraya |
| 58 | ChatBubble konuşan metni, `role` prop'u | ChatBubble | **0.5.3'te düzeltildi** (metin) | Sabit "Kullanici:"/"Asistan:" → sözlük, yeni `speakerLabel` (`null` gizler). `role` prop adı değişmedi (kırıcı) |
| 59 | Timeline durum metni | Timeline | Çözüldü (0.4.0, sözlük) | |
| 60 | BulkActionBar varsayılanlar, belge düzeyinde Escape | BulkActionBar | **0.5.3'te düzeltildi** | Metinler 0.4.0; Escape başka katmanca işlendiyse (`defaultPrevented`) seçim silinmez |
| 61 | Tag kaldırma adı | Tag | Çözüldü (0.4.0) | `removeLabel` |
| 62 | NotificationBell / Panel metinleri | NotificationBell | Çözüldü (0.4.0) | |
| 63 | OnboardingChecklist metinleri | OnboardingChecklist | Çözüldü (0.4.0) | |
| 64 | HeatCalendar özet ve gösterge | HeatCalendar | Çözüldü (0.4.0, sözlük) | Tarih/hafta başlangıcı yeni özellik (sonraya) |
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

## 0.5.3'teki diğer düzeltmeler (listede yok, aynı denetimde bulundu)

- Avatar yedek baş harfleri (web: ProviderCard, AccountSwitcher, AppointmentCard, DeploymentRow, MemberRoleRow; RN: Avatar)
  emoji/vekil çiftleri bölüyordu ve dili yok sayıyordu.
- RN Banner başlıklı mesaj `mutedForeground` → `foreground` (Alert callout ile aynı kontrast hatası).
- Alert callout kapatma ikonu `/70` opaklıkta 2,5:1 → `text-muted-foreground` (≥ 3:1).
