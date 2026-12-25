# Kullanım kuralları

Hangi durumda hangi bileşen, nelerden kaçınılmalı ve web ↔ native karşılıkları. API ayrıntıları için
her bileşenin `.prompt.md` dosyasına ve Storybook'a, sözleşme için [`api-sozlesmesi.md`](api-sozlesmesi.md)
dosyasına, 0.1'den geçiş için [`migration-0.2.md`](migration-0.2.md) dosyasına bakın.

Buradaki tüm adlar `packages/ui/src/index.ts` (ve `src/entries/*`) ile `packages/ui-native/src/index.ts`
dışa aktarımlarına karşı TypeScript denetleyicisiyle doğrulanmıştır (2026-12-06). **Web** = `@wowsyler/ds-ui`,
**RN** = `@wowsyler/ds-ui-native`.

> Storybook'ta ayrı bir MDX "Kullanım kuralları" sayfası yoktur: bu kurulumda `@storybook/addon-docs`
> kurulu değil ve story glob'u yalnızca `*.stories.tsx` dosyalarını alır. MDX eklemek yeni bağımlılık ve
> Claude Design referans derlemesinde (`DS_STORIES=web`) değişiklik gerektirdiği için bu doküman tek kaynaktır.

İçindekiler:

- [1. Benzer bileşenler arasında seçim](#1-benzer-bileşenler-arasında-seçim)
- [2. Genel yapılması ve yapılmaması gerekenler](#2-genel-yapılması-ve-yapılmaması-gerekenler)
- [3. Ton ve boyut kuralları](#3-ton-ve-boyut-kuralları)
- [4. Metinler (i18n) ve ikonlar](#4-metinler-i18n-ve-ikonlar)
- [5. Erişilebilirlik kontrol listesi](#5-erişilebilirlik-kontrol-listesi)
- [6. Web ↔ native eşlemesi](#6-web--native-eşlemesi)

---

## 1. Benzer bileşenler arasında seçim

### 1.1 Katmanlar: Dialog · Drawer · Sheet · ActionSheet · ConfirmSheet · AlertDialog

| İhtiyaç | Web | RN |
|---|---|---|
| Odak gerektiren form / bilgi (masaüstünde ortada) | `Dialog` | `ModalDialog` |
| Aynı içerik, mobilde alttan, masaüstünde ortada | `ResponsiveDialog` | `ModalDialog` (tablette ortada) / `Sheet` |
| Geri alınamaz eylem onayı ("Silinsin mi?") | `ConfirmSheet` (mobilde alt sayfa, masaüstünde `AlertDialog`) ya da doğrudan `AlertDialog` | `ConfirmSheet` (telefon) / `ConfirmDialog` |
| Geri alınamaz eylem + adı yazarak onay, sonuç listesi, parola ya da hata satırı (0.11) | `DestructiveConfirmDialog` | yok — `ConfirmDialog` |
| Bir öğe için 2–7 eylemlik liste ("Düzenle / Paylaş / Sil") | `ActionSheet` (mobilde alt sayfa, masaüstünde `Dialog`) | `ActionSheet` |
| Tetiğe demirli menü (masaüstü) | `DropdownMenu`, `ContextMenu`, `ResponsiveMenu` (mobilde sheet'e döner) | `ActionSheet` |
| Filtre paneli (uygula / temizle) | `FilterSheet` (mobilde alt sayfa, masaüstünde sağdan `Sheet`) | `FilterSheet` |
| Sürüklenebilir, snap noktalı alt sayfa | `Drawer snapPoints` + `DrawerContent variant="sheet"` | `Sheet snapPoints` |
| Kenardan kayan yan panel (ayrıntı, ayarlar, gezinme) | `Sheet` (yan panel) | yok — `Sheet` / `ModalDialog` |

Kurallar:

- **Onay için `Dialog` kullanmayın.** `AlertDialog` / `ConfirmSheet` dışarı tıklamayla kapanmaz, odağı
  "Vazgeç"e verir ve `alertdialog` rolü taşır. `ConfirmSheet`'te `onConfirm` bir Promise döndürürse
  işlem bitene kadar düğmeler pasif kalır ve sayfa açık durur.
- **Tetiğe demirli menü gerekiyorsa `ActionSheet` değil `DropdownMenu` / `ResponsiveMenu`.**
  `ActionSheet` masaüstünde ortada açılan bir diyalogdur.
- Sheet desenlerinde `presentation="auto"` varsayılandır (`useIsMobile`). Story ya da test için
  `presentation="sheet" | "dialog"` ile sabitleyin.
- Dikkat, ad aynı ama işlev farklı: **web `Sheet` yan paneldir, RN `Sheet` alt sayfadır.**
- İç içe katman açmayın (dialog içinde dialog). Gerekiyorsa ilk katmanı kapatıp ikincisini açın.
  RN'de aynı anda tek `Modal` açık olmalıdır.
- ❌ `z-[999]` ya da elle z-index yazmayın. Katmanlar token'dan gelir (`z-modal` < `z-popover` < `z-toast` < `z-tooltip`).
- RN `Sheet`: scrim ekran okuyucuda "Kapat" düğmesidir, adını `closeLabel` ile verin. iOS kaçış hareketi
  (iki parmak Z) `onClose`'u çağırır. `dismissable={false}` iken ikisi de etkisizdir ve scrim gizlenir.
  Web `Sheet` / `Drawer` / `Dialog` kapat düğmesi için aynı ad (`closeLabel`) zaten vardır.

### 1.2 Geri bildirim: Toast · Alert · Banner · TrialBanner · OfflineBanner

| İhtiyaç | Web | RN |
|---|---|---|
| Geçici, işlemin sonucu ("Kaydedildi", "Silindi · Geri al") | `Toaster` + `toast()` (sonner) | `ToastProvider` + `useToast()` |
| Sayfa/form içinde kalıcı, bağlamsal mesaj | `Alert` (`appearance="default"` ya da `"callout"`) | `Banner` |
| Sayfanın üstünde tam genişlik duyuru / kampanya | `Alert appearance="banner"` | `Banner` |
| Deneme süresi geri sayımı | `TrialBanner` | `TrialBanner` |
| Doğrulanmamış e-posta + bekleme süreli "tekrar gönder" (0.11) | `EmailVerificationBanner` (yalnız düğme: `ResendAction`) | `EmailVerificationBanner` |
| Çerez onayı ve tercih penceresi (0.11) | `CookieConsentBanner` + `CookiePreferencesDialog` | yok |
| Bağlantı durumu (çevrimdışı → yeniden bağlanıyor → çevrimiçi) | `OfflineBanner` | `OfflineBanner` |
| Senkronizasyon durumu / bekleyen kuyruk | `SyncBadge`, `QueueStatus` | `SyncBadge`, `QueueStatus` |
| Aynı anda çıkabilecek birden çok alt bildirimden yalnız en önceliklisi (çerez onayı, reklam engelleyici, ipucu) | `NoticeStackProvider` + `useNotice()` | yok |

Kurallar:

- **Kullanıcının eylem yapması gereken bilgiyi toast'a koymayın.** Toast kaybolur. Hata ve uyarıların
  çözümü gerekiyorsa `Alert` kullanın. Toast eylemi yalnızca "Geri al" gibi isteğe bağlı kısayollar içindir.
- Form doğrulama hataları alanın altında (`FormMessage`, `Fieldset error`) gösterilir. Gerekirse ek
  olarak üstte `Alert appearance="callout" tone="destructive"` özeti verilir. Toast kullanılmaz.
- Kapatılabilir banner için `dismissible` verin (`onDismiss` tek başına yetmez). Kapatma durumunu
  kalıcı yapmak uygulamanın işidir.
- `TrialBanner` tonu kalan güne göre kendiliğinden yükselir (`TRIAL_THRESHOLDS`). Elle `tone`
  vermeyin, eşik gerekiyorsa `thresholds` ile değiştirin.
- `OfflineBanner` `status` prop'u ile yönetilir. Kendi "çevrimdışısınız" metninizi yazmayın.
  RN (0.5.2): başlığı `title` ile değiştirin ya da `title={null}` ile gizleyin; dar alanlarda (sekme çubuğu üstü,
  liste başı) `variant="slim"` tek satırlık, başlıksız şerit verir (aksiyon satır sonunda).
  RN (0.5.3): çevrimdışı durumu uyarı değil bilgi olan ekranlarda `tone="neutral"` (varsayılan `warning`,
  `slim` ile de çalışır); bağlanıyor/geri-çevrimiçi tonları sabittir.
  RN (0.6): sakin, kutusuz not için `variant="compact"` (zeminsiz, kenarlıksız, ortalı küçük soluk metin); çipi
  `icon={false}` gizler, kenarlığı `bordered={false}` kaldırır. Acil olmayan ama duyurulması gereken uyarıda rolü ve
  canlı bölgeyi ezin: `role="alert" aria-live="polite"` (varsayılan tondan: warning → alert + assertive).
- `SyncBadge` `status` bir durum enum'udur (`synced · syncing · pending · error`), ton değildir.
- Birden çok kalıcı alt bildirim aynı anda yarışabiliyorsa her birini ayrı `fixed` banner olarak değil,
  `useNotice({ id, priority, render })` ile `NoticeStack`'e kaydedin. Tek yuva görünür (`z-sticky`, modal
  katmanlarının altında), kapatılınca sıradaki gelir. Geçici sonuç mesajı için yine `toast()` kullanın.

### 1.3 Ölçüm: Meter · Progress · QuotaBadge

| İhtiyaç | Web | RN |
|---|---|---|
| Bir **değerin** aralıktaki yeri (nem %72, depolama 8,2/10 GB, bütçe, skor halkası) | `Meter` (`shape="bar" \| "ring"`, `variant`, `thresholds`) | `MetricBar`, `BudgetBar`, `ProgressRing` (`/charts`) |
| Bir **işin** ilerlemesi (yükleme, kurulum adımı) | `Progress` | `ProgressBar` |
| Satır içi küçük kota etiketi ("3/5 AI analizi") | `QuotaBadge` | `QuotaBadge` |
| Kota kartı (eşikte eylem düğmesi) | `Meter variant="card" thresholds={USAGE_THRESHOLDS} actionOnAlert` | `BudgetBar` / `MetricBar` + `Button` |

- `Meter` → `role="meter"`, `Progress` → `role="progressbar"`. Anlamı karıştırmayın: ekran okuyucu
  "ilerleme" ile "ölçüm"ü farklı okur.
- Kota/bütçe renklendirmesi için `USAGE_THRESHOLDS` (oran > 0,8 → warning, ≥ 1 → destructive) kullanın.
  Ton hesaplamasını uygulamada tekrar yazmayın.
- `QuotaBadge escalate={false}` (0.5.3, web + RN): kota bir uyarı değil bilgi ise (ücretsiz plan sayacı) ton
  yükselmez, her zaman `tone`. Seviye yine hesaplanır; doluysa ekran okuyucu "Kota doldu" eki korunur.
- Halka çapı `diameter`, çubuk kalınlığı `size` ile verilir.
- RN `QuotaBadge` (0.5.1): kalan hak göstermek için `mode="remaining"` ("2 kaldı", sözlükten). Metni kendiniz
  birleştirmeyin. Görünen değeri değiştirmek için `valueLabel` verin; `label` önek olarak kalır. Çipe basılınca
  plan ekranı açılacaksa `onPress` verin (`role="button"`, ≥ 44 pt dokunma kutusu). Çipi `Pressable` ile sarmayın,
  yoksa ekran okuyucuda iki durak oluşur.
- RN `QuotaBadge` (0.6): yenilenme tarihi gibi ikinci bilgi için `detail` (ikinci satır, okunan cümleye eklenir); uzun
  çevirilerde `numberOfLines={0}` (kırpmaz). Kullanım ekranda canlı değişiyorsa `live` (kibar duyuru). Metni `valueLabel`
  ile birleştirip tek satıra sığdırmaya çalışmayın.
- RN hero skor (tek, büyük puan): `ScoreBadge shape="circle" size="lg"` (72 pt). Liste içinde varsayılan hap.

### 1.4 Metrik: Stat · Stat hero (eski KpiTile)

- `Stat` (varsayılan): kart içinde etiket + değer + `delta` + isteğe bağlı `icon`/`footer`/`sparkline`.
  Panolardaki standart metrik ızgarası için.
- `Stat variant="hero"`: sayfanın tek ana metriği (vurgu yüzeyi, `accent`). Eski `KpiTile` budur.
  **Bir ekranda en çok bir-iki hero.** Altı hero yan yana pano değil, gürültüdür.
- Şerit halinde çok metrik (pazarlama sayfası): `StatsStrip` (`/marketing`).
- RN: `StatCard`.
- Trend yönünü renkle tek başına anlatmayın: `delta.trend` sr-only "artış/düşüş" metnini üretir.

### 1.5 Liste ve tablo: DataTable · VirtualList

| İhtiyaç | Bileşen |
|---|---|
| Sütunlu veri, sıralama, seçim, toplu eylem, sayfalama, sütun gizleme | `DataTable` (`variant="simple" \| "advanced"`) |
| Mobilde kart görünümüne dönen tablo | `DataTable mobileLayout="cards" primaryColumn="…"` |
| Binlerce satır / sonsuz kaydırma | `VirtualList` (sütun ızgarası başlık + `VirtualList` satırları — story: *VirtualList › DataTable satırları*) |
| Seçilebilir uzun liste (klavyeyle gezinme) | `VirtualList role="listbox"` |
| Basit liste satırları | `ListRow` + `ListGroup` |
| RN uzun listeler | `FlatList` + `ListRow` / `TransactionRow` (memo) |

- `DataTable` satırları **sanallaştırmaz**. ~500 satırın üstünde ya sayfalama (`pageSize`) ya da `VirtualList` kullanın.
- Sıralama ve filtreleme `VirtualList`'te veride yapılır, sonuç `items`'a verilir.
- Boş/yükleniyor durumlarını tabloya bırakın (`loading`, `emptyState`). Tablonun yerine ayrı spinner koymayın.
- `ListRow` (0.6): uzun başlık/meta (çeviri, dar ekran) için `wrap`; satır bir form içindeyse ya da pasif olabiliyorsa
  `as="button"` (yerel `<button>`, `disabled`). Satırı kendi `<button>`'ınızla sarmayın (iç içe etkileşim).
- `CursorPagination` (0.6): API geri imleç vermiyorsa `showPrevious={false}` — hep pasif "Önceki" düğmesi bırakmayın.

### 1.6 Seçim girdileri: Select · Combobox · MultiSelect · TagInput

| İhtiyaç | Web | RN |
|---|---|---|
| Kısa, sabit listeden tek değer (≤ ~10 seçenek) | `Select` | `Select` (FlatList) |
| Uzun listeden aranarak tek değer | `Combobox` | `Select` |
| Listeden aranarak çok değer (isteğe bağlı yeni değer: `creatable`) | `MultiSelect` | — (`Chip` grubu / `CategoryPicker`) |
| Serbest metinle etiket girişi (isteğe bağlı öneri listesi) | `TagInput` | `TagInput` |
| 2–5 seçenek, hepsi görünür | `RadioGroup`, `SegmentedControl`, `ChoiceCardGroup` | `RadioGroup`, `SegmentedControl` |
| Tablo üstü olanaklı filtre | `FacetedFilter`, `FilterToolbar`, `SavedFilterMenu` | `FilterSheet`, `SavedFilterMenu` |

- Seçenekler önceden biliniyorsa `TagInput` değil `MultiSelect` kullanın. Serbest metin girişi veride tutarsızlık yaratır.
- `SegmentedControl` görünümü değiştirir (sekme benzeri, tek seçim). Çoklu seçimli araç çubuğu için `ToggleGroup`.
- Hepsi `value` / `defaultValue` / `onValueChange` üçlüsünü kullanır. `onChange` beklemeyin.
- `Combobox` form alanıysa `FormControl` içine koyun: `aria-describedby` (açıklama/hata) 0.6'dan beri tetiğe iletilir.
- Seçim kartında pasif seçeneğin nedeni varsa (`ToggleCard`, 0.6) `disabledReason` verin; nedeni tooltip'e koymayın
  (pasif kart işaretçi olayı almaz).
- RN `Chip` grubu (0.6): çoklu filtre `role="checkbox"`, tek seçim `role="radio"` + kap `role="radiogroup"`; seçim
  `aria-checked` ile okunur. Varsayılan (`button` + basılı durum) aç/kapa düğmesi içindir.
- Form alanı bağları (0.7): `MultiSelect`, `Combobox`, `TimezoneSelect` (`id` / `aria-labelledby` /
  `aria-describedby`) ve `TagInput` `FormControl` ile çalışır; kendi sarmalayıcınızı yazmayın. Görünür etiket varken
  `aria-label` vermeyin (ad etiketten gelsin).
- Seçeneğin ikinci bilgisi (model kimliği, ülke) `Combobox` seçeneğinde `description`'dır (0.7); `label`'a eklemeyin —
  ad kısa kalır, ikinci satır açıklama olarak okunur.
- Kaldırma/ekleme adları örnek başına (0.7): `MultiSelect` / `TagInput` `removeLabel` (fonksiyon), `TagInput`
  `addLabel`. Tüm uygulamada aynı metin için sözlüğü ezin (`DsLocaleProvider messages`), prop'u her yerde tekrarlamayın.
- Dokunmatik ağırlıklı formda `TagInput showAddButton` (0.7): Enter'ı bulmakta zorlanan kullanıcı için görünür "Ekle".
- RN `Chip` (0.7): kaldırılabilir etiket için `trailing` (× düğmesi kendi `aria-label`'ı ve ≥ 44 pt kutusuyla); × düğmesini
  çipin içine `Pressable` olarak gömmeyin. Tek seçimde "seçili" de duyurulsun isteniyorsa `announceSelected`.

### 1.7 Adımlar: Steps · QuantityStepper · FormWizard · SetupProgress

**`Stepper` adlı bir bileşen yoktur** (ne web'de ne RN'de):

- **Adım göstergesi** (1 · 2 · 3): `Steps` (`variant="default" | "emphasis" | "chips"`, `orientation`). Web + RN.
- **Sayısal artır/azalt** (adet, kişi sayısı): `QuantityStepper`. Web + RN. Web'de kök barrel'da ve `/commerce`'te.
- **Çok adımlı form akışı** (ileri/geri + doğrulama): `FormWizard` (göstergesi `Steps variant="emphasis"`).
- **Kurulum ilerleme başlığı** (başlık + yüzde + adımlar): `SetupProgress`.

Kurallar (0.7): `FormWizard` adım değişince odağı adım başlığına taşır — kendi `useEffect`'inizle ikinci kez
odaklamayın. Sayfada birden çok sihirbaz/akış varsa `label` (grup) ve `stepListLabel` (adım listesi) verin. Adım
doğrulaması gerekiyorsa denetimli `step` + `onStepChange` kullanın (geçişi siz onaylarsınız).

### 1.8 Takvim ve planlama: Scheduler · WeekCalendar · MonthCalendar · ResourceTimeline

| İhtiyaç | Web | RN |
|---|---|---|
| Düzenlenebilir gün/hafta planı (sürükle, boyutlandır, kaynak sütunları: personel/oda/masa) | `Scheduler` | — |
| Kaynak × gün (otel odası, Gantt benzeri; `end` hariç gün) | `ResourceTimeline` | — |
| Ay ızgarası, gün seçimi, etkinlik noktaları, sürükle-bırak hedefi | `MonthCalendar` | `Calendar` |
| Salt okunur haftalık etkinlik görünümü | `WeekCalendar` | — |
| Hafta şeridinden gün seçme (7 gün, kaydırarak hafta değişimi) | — | `WeekCalendar` |
| Uygun saat seçimi (randevu) | `TimeSlotGrid` | `TimeSlotPicker` |
| Açılış saatleri / istisna günler | `WeeklyHoursEditor`, `DateExceptionList` | — |
| Tarih / aralık girişi | `DatePicker`, `DateRangePicker`, `Calendar`, `RangeCalendar` | `DatePicker`, `Calendar mode="range"` |

- ⚠️ **`WeekCalendar` aynı ad, farklı işlev:** web'de saat ızgaralı etkinlik görünümü, RN'de gün seçen hafta şeridi.
- `Scheduler`'da `events` bir veri prop'udur: `onEventChange` gelen yeni zamanı üst bileşende yazın.
  Bileşen kendi kopyasını tutmaz.
- `WeeklyHoursEditor` çıktısı doğrudan `Scheduler businessHours`'a verilir. İki ayrı saat biçimi tutmayın.
- `MonthCalendar` (0.7): kullanıcının saat dilimi tarayıcınınkinden farklı olabiliyorsa `timeZone` verin; etkinliği
  `Date`'ten gün hesaplayarak kaydırmayın. Sunucu günü zaten biliyorsa (tüm gün etkinliği) etkinliğe `dayKey`
  (`YYYY-MM-DD`) verin. Hücre adına içerik ("2 oluşum") eklemek için `getDayLabel`; `renderDay` içine sr-only metin koymayın.
- `HeatCalendar` (0.7): tarihli veri için `days` (+ `thresholds` ham sayılar için); 7'li `values` dizisini elle
  hizalamayın. Hafta başlangıcı kullanıcı diline göre `weekStartsOn`.
- `DatePicker` / `DateRangePicker` dili (0.6): sağlayıcısız `tr`, `DsLocaleProvider locale="en"` → İngilizce; diğer
  dillerde tetik ve başlık `Intl` ile çevrilir ama hafta pazar başlar. Bu dillerde `locale={de}`
  (`import { de } from "react-day-picker/locale"`) verin. Tüm date-fns dillerini kendiniz pakete eklemeyin, yalnız
  kullandığınızı import edin.

### 1.9 Durum ekranları: StateView · Skeleton · Spinner

| Durum | Web | RN |
|---|---|---|
| Boş liste / ilk kullanım | `StateView` (`size="inline"`, `preset="empty"` ya da `icon`+`title`+`actions`) | `EmptyState` |
| İşlem sonucu (ödeme başarılı/başarısız) | `StateView tone="success" \| "destructive"` | `EmptyState` / `ErrorState` |
| Tam sayfa hata (404, 500, çevrimdışı, bakım, yetkisiz) | `StateView preset="404" \| "500" \| "offline" \| "maintenance" \| "forbidden"` | `ErrorState` |
| İçeriğin şekli bilinen yükleme | `SkeletonList`, `SkeletonCard`, `SkeletonTable`, `SkeletonDetail`, `SkeletonStatGrid`, `SkeletonChart` | `SkeletonList`, `SkeletonCard`, `SkeletonProfileHeader`, `SkeletonTransactionList`, `SkeletonThumbnailGrid` |
| Kısa, şekilsiz bekleme (düğme içi, < 1 sn) | `Spinner`, `ActionButton` (yükleniyor → başarılı/hata) | `Spinner`, `LoadingState` |

- `StateView`'in yükleniyor durumu yoktur. Yükleme için iskelet ya da spinner kullanın, sonra `StateView`'e geçin.
- Hata ekranında her zaman bir çıkış verin (`onRetry`, `homeHref`, `actions`).
- Boş durumda "veri yok" demekle kalmayın, ilk eylemi önerin (`actions`).

### 1.10 Diğer sık karışanlar

- **Badge · StatusBadge · Tag · Chip:** `Badge` sayı/etiket rozetidir. `StatusBadge` (RN: `StatusChip`) nokta + durum metnidir.
  `Tag` kaldırılabilir etikettir (RN'de ek olarak seçilebilir). `Chip` (RN) seçilebilir haptır.
  `Badge` bir `<span>`'dir: `Label`, düğme ya da adı içerikten hesaplanan bir öğede başka metinle yan yana
  koyarken araya açık boşluk yazın (`<Badge>İş 1</Badge>{" "}<span>Metin</span>`); yoksa ad "İş 1Metin" okunur
  (`gap-*` yalnız görseldir). Ayrıntı: [migration-0.2.md § 0.5.3](migration-0.2.md#053--contents-automation-geri-bildirimi-katmanlı-css-düzeltmesi).
- **Tooltip · Popover · HoverCard:** Tooltip yalnızca kısa, etkileşimsiz açıklama içindir; içinde düğme/bağlantı olmaz.
  Etkileşim gerekiyorsa `Popover`. Dokunmatikte hover olmadığı için kritik bilgiyi tooltip'e koymayın.
  RN `Tooltip` dokunma ile açılır.
- **AccountSwitcher (web) · ContextSwitcher (RN):** aynı iş (hesap/aile/defter bağlamı). Web'de ayrı `ContextSwitcher` yoktur.
- **Text · Heading:** `Heading level` anlamsal düzeyi, `size` görseli belirler. Görsel için düzey atlamayın (h2'den h4'e).
- **NavTabs `tabs` · `links` (0.6):** aynı sayfada içerik panelleri değişiyorsa varsayılan sekme kipi (`tablist`,
  ok tuşları). Her sekme ayrı URL'ye gidiyorsa `mode="links"` (`<nav>` + `aria-current="page"`, router için `asChild`).
  Sayfa gezinmesine sekme rolü vermeyin: ekran okuyucu "sekme 2/4" der ve ok tuşu bekletir.
- **SidebarShell `collapsible` · Sidebar (0.6):** basit yönetim iskeletinde masaüstü daraltma için `SidebarShell
  collapsible`; mobil çekmece, klavye kısayolu ve çerezde kalıcı durum gerekiyorsa `SidebarProvider` + `Sidebar`.
- **ThemeModeToggle (0.7):** seçimi kaydetmek için `onModeChange`; `DsThemeProvider`'ı `mode` ile denetimli
  kullanıyorsanız yeni modu oradan da yazın. Sunucu render'ında `defaultMode="system"` ile ad/ikon hidrasyon sonrası
  belirlenir — kendi `mounted` sarmalayıcınızı yazmayın.
- **IntegrationCard (0.7):** düğme yalnız `onAction` (varsayılan "Bağla"/"Yönet") ya da `action` slotuyla çizilir;
  yetkisiz kullanıcıda ikisini de vermeyin.
- **QrCode (0.7):** taranması gereken her kodda (`otpauth://`, bilet, bağlantı) `scannable` verin; varsayılan desen
  yalnız süs/vitrin içindir. Logo eklerseniz düzey otomatik `H` olur; sessiz bölgeyi (`quietZone`) 4'ün altına indirmeyin.
- **FaqList · Accordion (0.11):** SSS ve yardım metni için `FaqList` — yerel `<details>`, sunucu bileşeninde çalışır,
  istemci kodu eklemez, yanıt kapalıyken de HTML'dedir. Açık öğeyi kodla yönetecekseniz `Accordion`.
- **PlanComparisonTable · PricingTable (0.11):** `PricingTable` fiyat kartı + CTA + özellik ızgarasıdır.
  `PlanComparisonTable` gerçek `<table>`'dır: fiyat/CTA zorunlu değildir, satırlar gruplanır, ilk sütun sabit kalır,
  mevcut plan işaretlenir. Aylık/yıllık geçişi için `BillingPeriodToggle`. Kısa değerli üç planı 360px'e
  sığdırmak için `narrow="fit"` (0.12); uzun değerde varsayılan `scroll` kalsın. `fit` pencereye değil tablonun durduğu
  kaba bakar (0.13), kenar çubuklu sayfada ayrıca sınıf gerekmez; tabloyu `w-fit` / `inline-block` kaba koymayın.
- **TwoFactorSetup · OtpVerification (0.11):** `TwoFactorSetup` doğrulama uygulamasını ilk kez bağlar (QR + anahtar +
  kod); ardından `RecoveryCodes`. Girişte gönderilen kodu sormak için `OtpVerification`. Tek örneğin metni için
  sözlüğü ezmeyin: `steps`, `codeLabel`, `pendingLabel`, `listLabel`… prop'ları vardır (0.12);
  kopyala düğmesinin adı `copyLabel` (0.13, `CopyField`'de de).
- **InputOTP yapıştırma (0.12):** dolu alana yapıştırılan tam kod eskisinin yerine geçer ve `onComplete` çağrılır; alanı
  yapıştırmadan önce temizleyen kod gerekmez. Kodu ayrıştırmak için `pasteTransformer`, kendiniz yönetecekseniz
  `onPasteCapture`'da `preventDefault()`.
- **CookieConsentBanner (0.11):** yalnız arayüzdür; tercihi saklamak, sürümlemek ve ölçüm betiğini izin olmadan
  yüklememek uygulamanın işidir. Kabul ve ret hep aynı görünümdedir; metni ya da `className`'i kullanarak birini öne çıkarmayın.
  Sıra `actionOrder`, telefonda tek sıra `mobileActions="row"`, başlık öğesi `headingLevel` ile (0.12). Bandı bir düğmeden
  yeniden açıyorsanız `autoFocus` verin: odak kapanınca o düğmeye döner. Tercih penceresini `import()` ile yükleyin;
  Dialog/Drawer kodu ilk yüke girmez.
  Yönet düğmesine çerçeve `manageVariant="outline"`, başlık boyu `titleSize` (0.13). Bandı sayfa bölgesi yapmak için
  `landmark` + `label`; `role` ve `aria-*`'ı elle ezmeyin. Bant tema kökünün dışındaysa nötr açık renklerle çizilir (0.13);
  marka renkleri için `className="theme-<ad>"` verin. Bu yalnız bant içindir, `CookiePreferencesDialog` tema ister.
- **DestructiveConfirmDialog (0.12):** sunucu reddedince `onConfirm`'den `false` döndürüp `error` gösterin; yazılan metin de
  silinsin istiyorsanız `resetOnReject`. Büyük/küçük harf önemsizse `matchConfirmText`.
- **ResponsiveDialog (0.12):** ilk odak masaüstünde ilk odaklanabilir öğede, mobil çekmecede içeriğin kendisindedir (ekran
  klavyesi açılmaz). Belirli bir alana odak için `onOpenAutoFocus`'ta `preventDefault()` çağırıp alanı odaklayın.
- **RN Screen / KeyboardAwareScreen (0.7):** JS yığın başlığı altında `edges={["bottom"]}` (üst güvenli alan başlıkta);
  kaydırmayı yönetmek için `scrollRef`. NativeWind sınıfı için `cssInterop(Screen, { contentContainerClassName:
  "contentContainerStyle" })`.
- **RN KeyboardAwareScreen üst payı (0.12):** iOS'ta üst çubuk ve güvenli alan payı ölçülür; `keyboardVerticalOffset`
  vermeyin, ekranı ölçüm için sarmayın. Yalnız ölçümün göremediği bir pay varsa açık değer verin (aynen kullanılır).
  iOS simülatöründe (RN 0.88.2, 2026-12-25) JS başlığı, sonradan açılan şerit, yerel yığın başlığı ve tam ekran `Modal`
  altında alt düğme klavyenin hemen üstünde. RN `Modal presentationStyle="pageSheet"` kartın üstündeki boşluğu
  bildirmez (iPhone 18 Pro'da 62 px): orada üst pay + bu boşluk kadar açık değer verin. Yerel yığının `modal`
  ekranında düğme görünür, klavyeyle arasında 0.11'deki gibi boşluk kalır.
- **RN KeyboardAwareScreen `behavior` (0.6):** Android edge-to-edge / `softwareKeyboardLayoutMode: "resize"` kullanan
  uygulamada çift kaydırmayı `behavior="none"` ile kapatın. `scroll={false}` kipinde boşluk ve azami genişlik için
  `padded` / `maxContentWidth` açıkça verin.

### 1.11 Araç sayfaları ve gezinme (0.2–0.3 ile gelenler): MegaMenu · TextWorkspace · SplitWorkspace · OptionForm · LanguageSelector

| İhtiyaç | Web | RN |
|---|---|---|
| Başlıkta çok sayıda bağlantıyı adlı gruplarda listeleyen menü ("Araçlar", ~70 bağlantı) | `MegaMenu` | yok |
| Birkaç üst düzey bağlantı / alt menü (site gezinmesi) | `NavigationMenu` | `BottomNav` |
| Eylem ya da seçim menüsü | `DropdownMenu` (MegaMenu değil) | `ActionSheet` |
| Yapıştır/yükle/kopyala/indir eylemli serbest metin girdisi veya çıktısı + sayaçlar | `TextWorkspace` | yok |
| Girdi \| çıktı gibi iki panelli çalışma alanı (masaüstünde boyutlandırılabilir, mobilde sekmeli) | `SplitWorkspace` | yok |
| Veriden (şemadan) üretilen araç ayarları paneli | `OptionForm` (`fields`, `value`/`onValueChange(next, name)`) | yok |
| Doğrulama, gönderim, async durumlu form | `Form` + `FormField` (`/form` girişi), OptionForm değil | `FormField` |
| Arayüz dilini değiştirme | `LanguageSelector` (menü tembel yüklenirken aynı görünüm için `LanguageSelectorTrigger`) | yok |
| Genel klavye kısayolu | `useHotkey("mod+k", fn)` (`allowInInputs`, `enabled`) | yok |

Kurallar:

- `TextWorkspace` düzenlenebilir modda bilinçli olarak **kontrolsüzdür** (`defaultValue`); hidrasyondan önce yazılan
  metin kaybolmaz. Çıktı alanında `readOnly` + `value` kullanın. İkisini `SplitWorkspace` panellerine koyun.
- `OptionForm` ve `TextWorkspace` / `SplitWorkspace` metinleri `labels` / `tabLabels` / `handleLabel` ile ezilebilir;
  verilmezse `DsLocaleProvider` sözlüğünden gelir (sözleşme §4). Alan etiketleri (`label`, `description`, `nullLabel`)
  her zaman tüketicidendir.
- `LanguageSelector` seçeneğinde `name` arayüz dilindeki ad, `nativeName` dilin kendi adıdır. Tetik `aria-label`'ı
  görünen kodu/adı içerir (WCAG 2.5.3); `triggerAriaLabel` verirseniz görünen metni koruyun.
  0.7: `value` bir dil etiketi değilse `lang` verin (yerel ad o dilin sesiyle okunur); üst çubukta sayfa kaydırması
  kilitlenmesin isteniyorsa `modal={false}`.
- `MegaMenu` mobilde tek sütundur, uzun listelerde kendi içinde kayar; bölüm başlığı `href` ile bağlantı olabilir.
- Tema: metin araçları projesi için `textmanipulator` teması kullanılır (`DsThemeProvider theme="textmanipulator"`).

### 1.12 Alt menü (RN): BottomNav · FloatingTabBar

| İhtiyaç | RN |
|---|---|
| Ekranın altına yapışık, etiketli menü | `BottomNav` |
| İçeriğin üstünde yüzen, yalnız ikonlu, aşağı kaydırınca küçülen menü | `FloatingTabBar` + `TabBarScrollProvider` |
| Tablette yan menü | `AdaptiveNavigation` / `NavigationRail` |

`FloatingTabBar` gezinme kitaplığından bağımsızdır; React Navigation ve expo-router'a `tabBar` ile bağlanır:

```tsx
import { FloatingTabBar, TabBarScrollProvider, useTabBarExpand } from "@wowsyler/ds-ui-native";
import type { BottomTabBarProps } from "expo-router/js-tabs"; // expo-router 58

function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const expand = useTabBarExpand();
  React.useEffect(() => expand(), [expand, state.index]); // gizli rotaya geçişte de açılır
  // expo-router `href: null` rotayı buraya `tabBarItemStyle: { display: "none" }` olarak iletir (href silinir).
  const routes = state.routes.filter(
    (r) => StyleSheet.flatten(descriptors[r.key].options.tabBarItemStyle)?.display !== "none",
  );
  return (
    <FloatingTabBar
      value={state.routes[state.index].key}
      items={routes.map((route) => {
        const { options } = descriptors[route.key];
        return {
          value: route.key,
          label: typeof options.tabBarLabel === "string" ? options.tabBarLabel : (options.title ?? route.name),
          accessibilityLabel: options.tabBarAccessibilityLabel,
          testID: options.tabBarButtonTestID,
          badge: options.tabBarBadge,
          icon: ({ active, color, size }) => options.tabBarIcon?.({ focused: active, color, size }),
          onLongPress: () => emitter.emit({ type: "tabLongPress", target: route.key }),
        };
      })}
      onValueChange={(key) => {
        const event = emitter.emit({ type: "tabPress", target: key, canPreventDefault: true });
        const focused = state.routes[state.index].key === key;
        if (!focused && !event.defaultPrevented) navigateToTab(key);
      }}
    />
  );
}

<TabBarScrollProvider>
  <Tabs tabBar={(props) => <TabBar {...props} />}>…</Tabs>
</TabBarScrollProvider>
```

React Navigation 7'de (`@react-navigation/bottom-tabs`) proplar `{ state, descriptors, navigation }`'dır:
`emitter.emit` yerine `navigation.emit`, `navigateToTab(key)` yerine
`navigation.navigate(route.name, route.params)` kullanın.

Kurallar:

- Sağlayıcı **gezginin dışında** olur: menü ve ekranlar aynı sağlayıcıyı görür.
- `Screen scroll` ve `KeyboardAwareScreen` kendiliğinden bağlanır. Kendi listeniz varsa:
  `<FlatList {...useTabBarScroll({ onScroll })} contentContainerStyle={{ paddingBottom: useTabBarSpace() }} />`.
  Listenin `onScroll` / `onContentSizeChange` işleyicisini kancaya verin; yaydıktan sonra ayrıca yazarsanız bağ kopar.
  `Animated.event` kullanan listede onu `listener: tabBar.onScroll` ile zincirleyin.
- `useTabBarSpace()` alt güvenli alanı **içerir**; `insets.bottom` eklemeyin. `Screen` içinde kendi listeniz varsa
  `tabBarSpace={false}` verin (boşluğu liste taşır, içerik menünün altından akar).
- Birincil eylem: `<Fab position="tab-bar" />`, ekranı kaplayan kabın doğrudan çocuğu (`Screen scroll`'un içi değil, yanı).
  Fab payı boşluğa kendiliğinden eklenir. Sekme ekranları bağlı kaldığı için başka sekmedeki Fab da sayılır;
  Fab'ı olmayan sekmede `<Screen tabBarSpace={{ fab: false }}>` ya da `useTabBarSpace({ fab: false })`.
- Aynı ekranda sayfa/sekme değiştiren görünümler (pager) sayfa değişince `useTabBarExpand()` çağırır.
- Menünün görünmediği yerde (uygulamanın kendi `Modal`'ı, yan menülü tablet) içeriği
  `<TabBarScrollProvider enabled={false}>` ile sarın. Paketin `Sheet` / `ModalDialog` ailesi bunu kendisi yapar.
- Etkin sekmede dolu ikon verin; renk menüden gelir (`foreground` / `mutedForeground`, zemine karşı en az 3:1).
  `renderBackground` ile bulanıklık çiziyorsanız üstüne verilen `color`'ı serin; yoksa karşıtlık garantisi kalkar.
- `BottomNav` değişmedi; ikisini aynı ekranda birlikte kullanmayın.

## 2. Genel yapılması ve yapılmaması gerekenler

**Yapın**

- Ekranı `DsThemeProvider` (RN: `NativeThemeProvider`) ile sarın. Portal kullanan katmanlar için web'de `applyTo="root"`.
- Yalnızca semantik sınıflar kullanın: `bg-primary`, `text-muted-foreground`, `border-border-strong`,
  `bg-primary-subtle`, `z-modal`, `duration-base`, `ease-standard`, `text-2xs`.
- Mantıksal yön sınıfları kullanın: `ms-/me-/ps-/pe-/start-/end-/text-start`.
- Kontrollü kullanımda `value` + `onValueChange`, açılır katmanlarda `open` + `onOpenChange` verin.
  Kontrolsüz kullanımda `defaultValue` / `defaultOpen`.
- Alan bileşenlerini alt girişlerden alın: `@wowsyler/ds-ui/charts`, `/commerce`, `/marketing`,
  `/iconic`, `/devtools`, `/wellness`, `/finance`. Form ailesi **yalnızca** `@wowsyler/ds-ui/form`'dadır.
- Sürekli animasyonları `motion-safe:` ile koşullayın. Bileşenler hareketi azalt tercihine uyar.

**Yapmayın**

- ❌ Ham renk: `bg-blue-500`, `#0B5CFF`, `text-[#333]`. Tema değişince bozulur ve `source-guards` testi bunu reddeder.
- ❌ Keyfi değer: `z-[60]`, `text-[11px]`, `duration-[250ms]`. Token karşılığını kullanın.
- ❌ Bileşen içinde sabit kullanıcı metni (aria-label dahil). Sözlüğe ekleyin ya da prop'tan alın.
- ❌ `size="default"`, `tone="error"` / `"danger"`, `onChange` (değer bileşenlerinde). Bunlar 0.2'de kaldırıldı.
- ❌ Silinmiş bileşenleri aramak: `MetricBar`/`ProgressRing`/`StatRing`/`QuotaMeter`/`BudgetBar`/`BudgetRing`
  (web) → `Meter`. `StatCard`/`KpiTile` (web) → `Stat`. `DataTableAdvanced`/`ResponsiveTable` → `DataTable`.
  `EmptyState`/`ResultState`/`ErrorPageState` (web) → `StateView`. `AlertCallout`/`AnnouncementBar`/`PromoBanner` → `Alert`.
  `BottomSheetDraggable` → `Drawer snapPoints`. (RN'deki `MetricBar`, `StatCard`, `EmptyState` vb. duruyor.)
- ❌ Görsel dili ezmek: Button parıltısı, Progress gradyanı, seçim glow'u, yarıçaplar ve büyük harfli etiketler
  bilinçli tasarım kararıdır. `className` ile düzleştirmeyin.
- ❌ `ml-*` / `left-*` / `text-left`. RTL'de aynalanmaz.

## 3. Ton ve boyut kuralları

**`tone`** (anlam/renk): `neutral · primary · success · warning · destructive · info`.

| Ton | Ne zaman |
|---|---|
| `neutral` | Varsayılan bilgi, ikincil içerik |
| `primary` | Marka vurgusu, duyuru, seçili durum |
| `success` | Tamamlandı, onaylandı, eşik altında |
| `warning` | Dikkat; geri alınabilir risk, eşiğe yaklaşma |
| `destructive` | Hata, silme, eşik aşımı, geri alınamaz eylem |
| `info` | Nötr bilgilendirme, ipucu |

- `error` / `danger` adı yoktur, `destructive` kullanın.
- Durum enum'ları ton değildir: `SyncBadge status="error"`, `LogViewer level="error"`, `ActionButton status="error"`
  alan değeridir. Bileşen bunları içte tona çevirir.
- Ton anlam taşır, süs değildir. "Kırmızı olsun" diye `destructive` vermeyin.
- Renk tek başına anlam taşımamalıdır. Tonlu öğede ikon ya da metin de olmalı (`Alert` ikonu, `Meter` `aria-valuetext`).
- **`destructive` yalnız dolgudur (0.7.4).** Zemin, kenarlık, halka, grafik çizgisi için `destructive`; hata
  **metni** için `text-destructive` kullanın. 0.7.4'ten beri `text-destructive` (v3 preset ve `styles.css`) metin-güvenli
  `--destructive-text`'e bağlıdır: tüm temalarda background/card/popover/muted, `bg-destructive/10`–`/15`
  (kırmızı kutudaki kırmızı rozet dahil), `bg-warning/10` ve `bg-success/10` üzerinde ≥ 4,5:1. `bg-accent` üzerinde
  garanti **yoktur**: accent'i dolgun temalarda (`glowscan`, koyu `seoloader`) orada `text-accent-foreground` kullanın.
  Özel CSS'te `color: hsl(var(--destructive))` **yazmayın**, `hsl(var(--destructive-text))` yazın.
  Tailwind v4'te `v4-bridge.css` 0.12'den beri aynı ayrımı yapar (`--text-color-destructive`); köprü satırlarını kendisi
  yazan uygulama bu satırı ekler ya da metinde `text-destructive-text` kullanır. RN'de metin/ikon için
  `colors.destructiveText`, zemin/kenarlık için `colors.destructive` (`source-guards` testi denetler).

**`size`**: `sm · md · lg` (+ bileşene özgü `icon`, `touch`). Varsayılan her zaman `md`. `default` boyut adı yoktur.

- Dokunmatik birincil eylemlerde `md` ya da `lg` kullanın. `sm` yoğun tablo ve araç çubukları içindir.
  Dokunma hedefi 44 px'tir; `pointer-coarse` görsel boyutu değiştirmeden alanı büyütür.
- Yoğunluk için `size` değil `density` (`compact · comfortable`) kullanın (ör. `DataTable variant="advanced" density`).

**`variant`** bileşene özgü görünüm eksenidir (ör. Button `default · secondary · outline · ghost · link · destructive`).
Ekranda tek bir `default` (dolu) birincil eylem olsun, diğerleri `secondary` / `outline` / `ghost` olsun.

Web `Button` yükleniyor durumu (0.6): `disabled` değil `loading` verin — düğme odakta kalır (`aria-busy`), tık ve form
gönderimi engellenir; metni `pendingLabel` ile değiştirin ("Kaydediliyor…"). İşlem bitene kadar `loading`'i siz yönetin.

RN `Button` yerleşimi ve metni (0.5.1):

- Dış kutu varsayılan olarak `alignSelf: "flex-start"` alır: buton içerik genişliğindedir, üst kabın
  `alignItems: "stretch"`'i onu genişletmez. Üst kabı izlemesi için `layout="auto"`, her zaman tam genişlik
  için `fullWidth` verin. `style={{ width: "100%" }}` yazmayın.
- Uzun çeviriler (de, fr, pt) tek satırda kırpılır. Sarması gereken yerde `numberOfLines={0}` (ya da 2) verin;
  yüzey sabit yükseklik yerine `minHeight` kullanır.
- Metin rengi birincil olan zeminsiz eylem: `variant="ghost" tone="primary"` (ya da `TextButton`).
- Basma geri bildirimi isteğe bağlıdır: `pressScale`. Hareketi azalt açıkken uygulanmaz.
- Erişilebilir ad: `accessibilityLabel` ya da `aria-label` verirseniz bileşenin sözlük adını ezer (ScoreBadge,
  StatusChip, MetricBar, Badge, StatCard, BudgetBar, QuotaBadge, SkinMetricCard, MoneyText ve Button).

RN `Button` (0.6):

- Android 48 dp önerisi gereken ekranda `minHeight={48}`; `style={{ height: 48 }}` yazmayın (yüzey ve dokunma kutusu ayrışır).
- Geri alınamaz ama ikincil eylem (ör. "Hesabı sil" ayarlar listesinin sonunda): `variant="destructiveOutline"`. Ekranın
  tek ana eylemi silmeyse dolu `destructive`.
- Tam genişlik liste eylemi (ikon + metin solda): `fullWidth align="start"`.
- Yüklenirken metin gerekiyorsa `pendingLabel` ("Kaydediliyor…"); ad da bu olur.

## 4. Metinler (i18n) ve ikonlar

**i18n**

```tsx
import { DsLocaleProvider } from "@wowsyler/ds-ui";          // RN: "@wowsyler/ds-ui-native"
<DsLocaleProvider locale="en" messages={{ tag: { remove: "Delete" } }}>{app}</DsLocaleProvider>

// de, fr, es, it, pt, pt-BR, nl, pl, ar, zh, ja: ayrı giriş noktası (yalnız import edilen dil pakete girer)
import { de } from "@wowsyler/ds-ui/locales/de";            // RN: "@wowsyler/ds-ui-native/locales/de"
<DsLocaleProvider locale="de" messages={de}>{app}</DsLocaleProvider>
```

- Varsayılan `tr`'dir, tam diakritiklidir. `en` gömülüdür. de/fr/es/it/pt/pt-BR/nl/pl/ar/zh/ja sözlükleri `…/locales/<dil>` girişinden
  import edilip `messages` ile verilir; verilmezse (ya da bilinmeyen dilde) metinler `en`e düşer, sayı/tarih/ay adları
  (Intl) ise **istenen dilde** kalır: `locale="ko"` → metin İngilizce, `1.234` Korece biçimde; `locale="zh-TW"` +
  `messages={zh}` → Basitleştirilmiş Çince metin, `zh-TW` biçimi. Etkin Intl etiketi: `useDsIntlLocale()`.
- Web paket boyutu (0.5.2): bileşenler yalnız kendi metinlerini taşır (`lib/dict/<ad>.ts`); `DsLocaleProvider`
  sözlük içermez. Tam sözlüğü döndüren `useDsMessages()` herkese açık kalır, ama çağırırsanız tüm `tr` + `en`
  (~90 kB) paketinize girer — kendi bileşeninizde yalnız birkaç DS metnine ihtiyacınız varsa kopyalamayı düşünün.
- Öncelik sırası: **açık prop** (`aria-label`, `labels`, `placeholder`, `closeLabel`…) → `DsLocaleProvider messages` → yerleşik sözlük.
- Uygulamanın kendi metinleri DS sözlüğüne girmez. DS yalnızca kendi bileşenlerinin metinlerini taşır.
- Tarih/sayı biçimi `Intl` ile etkin dilden gelir (`Calendar`, `MonthCalendar`, `QuotaBadge`). Kendi biçimleyicinizi yalnızca `format` prop'u ile verin.
- Yeni DS metni eklerken 13 sözlüğün hepsine (web: `lib/dict/<ad>.ts` içindeki `tr` + `en`, `src/locales/*`; RN:
  `i18n/messages.ts` + `src/locales/*`) aynı anahtarla ekleyin (anahtar şekli testle doğrulanır). Web bileşeni metni
  `useDsMessagesFor({ ad: adMessages })` ile okur, `useDsMessages()` ile değil (kaynak koruyucu testi).

**İkonlar**

```tsx
// Web
import { Search } from "lucide-react";
import { Icon, IconProvider } from "@wowsyler/ds-ui";
<Icon as={Search} size="sm" />                 // dekoratif (aria-hidden)
<Icon name="close" label="Kapat" />            // anlam taşıyan → role="img"
<IconProvider icons={{ close: MyCloseIcon }}>…</IconProvider>

// RN
import { Icon, IconProvider } from "@wowsyler/ds-ui-native";
<IconProvider render={(name, { size, color }) => <Lucide name={name} size={size} color={color} />}>…</IconProvider>
```

- Boyut yalnızca token ölçeğinden: `xs · sm · md · lg · xl` (12/16/20/24/32). `className="size-[18px]"` yazmayın.
- Renk `tone` ile ya da `currentColor` olarak metinden alınır.
- İkon-only düğmede erişilebilir ad **düğmede** olur (`aria-label`), ikon dekoratif kalır.
- RN'de `IconProvider` yoksa `Icon` hiçbir şey çizmez. Kamera/görsel düğmeleri metin glifine düşer.
  Uygulama kökünde sağlayıcıyı bağlayın.

## 5. Erişilebilirlik kontrol listesi

Her ekran / PR için:

- [ ] Her etkileşimli öğenin erişilebilir adı var (görünür `<label>`, `aria-label` ya da `aria-labelledby`).
      `Combobox`, `Toolbar`, `VirtualList`, grafikler ad ister.
- [ ] İçerikten hesaplanan adda satır içi öğeler (`Badge`, `<span>`) arasında açık boşluk var (`{" "}`).
- [ ] Form alanları `LabeledField` / `FormField` / `Fieldset` ile bağlı. Hata `aria-invalid` ve `aria-describedby` ile okunuyor.
- [ ] Klavye: Tab sırası mantıklı. Özel widget'larda ok tuşları ve Home/End çalışıyor (RTL'de yön ters).
      Esc katmanı kapatıyor, odak tetiğe dönüyor.
- [ ] Odak görünür (`focus-visible:ring-2`). Odak halkasını `outline-none` ile kaldırmayın.
- [ ] Kontrast: metin ≥ 4,5:1, metin dışı ≥ 3:1. Token çiftleri testlidir; kendi renk kombinasyonunuz değilse sorun çıkmaz.
- [ ] Renk tek başına anlam taşımıyor (ikon, metin ya da desen de var).
- [ ] Dokunma hedefi ≥ 44 px / 44 pt.
- [ ] Süren işlemde düğme `disabled` değil `loading` (web 0.6; RN `loading`): odak kaybolmaz, durum `aria-busy` ile okunur.
- [ ] Sayfa gezinmesi `nav` + `aria-current="page"` (NavTabs `mode="links"`), sekme deseni yalnız panel değiştiren sekmelerde.
- [ ] Hareket: sürekli animasyonlar `motion-safe:` ile. RN'de `useReducedMotion` ile kontrol edilir.
- [ ] Canlı bölgeler: toast, `OfflineBanner`, `QueueStatus` ve sürükle-bırak duyuruları zaten bağlı.
      Kendi durum mesajınız için `role="status"` (kibar) ya da `role="alert"` (acil) kullanın.
- [ ] Grafiklerde `aria-label` özeti var. Kök `role="figure"`, sr-only veri tablosu otomatik eklenir.
- [ ] **Kart başlıkları başlık olarak işaretli.** `CardTitle` geriye uyum için varsayılan `div` render eder;
      ekran okuyucu bunu başlık olarak duyurmaz ve başlıkla gezinme (VoiceOver rotoru, NVDA `H`) kartı atlar.
      Kart sayfanın başlık hiyerarşisindeyse **her zaman** düzeyi verin: bölüm altındaki kartlarda `as="h3"`,
      sayfanın ana bölümleri kartsa `as="h2"` (WCAG 1.3.1). Düzey atlamayın (h2 → h4). Açıklama düz metinse
      `CardDescription as="p"` verin.

      ```tsx
      <CardTitle as="h3">Aylık özet</CardTitle>
      <CardDescription as="p">Son 30 gün</CardDescription>
      ```
- [ ] Dekoratif görseller `alt=""`, anlamlı görseller açıklayıcı `alt` taşıyor. RN `Avatar` adın hemen yanında
      duruyorsa `decorative` verin (ad iki kez okunmasın).
- [ ] `lang` / `dir` doğru. Çok dilli alanlarda `LocalizedField` alan başına `lang` verir.
- [ ] Storybook'ta yeni story `apps/storybook/test` altında render + axe testinden geçiyor.

## 6. Web ↔ native eşlemesi

Tam tablo [`migration-0.2.md` → Faz 5f → "Web ↔ native ad eşlemesi"](migration-0.2.md#web--native-ad-eşlemesi) bölümündedir.
En sık karışanlar:

| Web | RN | Not |
|---|---|---|
| `Dialog` | `ModalDialog` | |
| `AlertDialog` | `ConfirmDialog` / `ConfirmSheet` | |
| `Drawer` (snap) | `Sheet snapPoints` | |
| `Sheet` (yan panel) | yok | RN `Sheet` alt sayfadır |
| `Alert` | `Banner` | |
| `EmailVerificationBanner` | `EmailVerificationBanner` | RN'de `description` yerine `message` |
| `Toaster` + `toast()` | `ToastProvider` + `useToast()` | |
| `Meter` | `MetricBar` / `BudgetBar` / `ProgressRing` | RN'de birleşik `Meter` yok |
| `Progress` | `ProgressBar` | |
| `Stat` | `StatCard` | |
| `StateView` | `EmptyState` / `LoadingState` / `ErrorState` | |
| `StatusBadge` | `StatusChip` | |
| `MoneyAmount` | `MoneyText` | |
| `Switch` | `ToggleSwitch` | |
| `Separator` | `Divider` | |
| `Textarea` / `InputOTP` | `TextArea` / `OTPInput` | |
| `AccountSwitcher` | `ContextSwitcher` | |
| `WeekCalendar` | `WeekCalendar` | ⚠️ farklı işlev |

Aynı adı ve benzer API'yi taşıyanlar: `ActionSheet`, `ConfirmSheet`, `FilterSheet`, `Steps`, `Tag`, `TagInput`,
`Tooltip`, `Carousel`, `OnboardingCarousel`, `Calendar`, `DatePicker`, `Select`, `SegmentedControl`,
`QuantityStepper`, `SavedFilterMenu`, `Paywall`, `TrialBanner`, `QuotaBadge`, `LockedOverlay`, `OfflineBanner`,
`SyncBadge`, `QueueStatus`, `InsightCard`, `ConfidenceHint`, `AiBadge`, `CaptureFrame`, `ImageViewer`,
`CropRotateEditor`, `PhotoStrip`, `Image`, `Icon`, `IconProvider`, `DsLocaleProvider`.

Yalnızca web'de olanlar (0.2–0.3 ile gelenler): `MegaMenu`, `NoticeStack`, `TextWorkspace`, `SplitWorkspace`,
`OptionForm`, `LanguageSelector` / `LanguageSelectorTrigger`, `useHotkey`.

Yalnızca RN'de olan sağlayıcılar: `HapticsProvider` / `setHapticsAdapter`, `ToastProvider`, `NativeThemeProvider`
(`overrides` + `createThemeBridge`). Kurulum için [`kurulum.md` § 7](kurulum.md#7-expo--react-native) bölümüne bakın.
