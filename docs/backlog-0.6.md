# 0.6 iş listesi

Projelerden gelen ve yeni API gerektirdiği için 0.5.x yamalarına alınmayan istekler.
Kaynak: proje oturumlarının 0.5.1–0.5.3 geri bildirimleri ve
[`geri-bildirim-contents-automation.md`](geri-bildirim-contents-automation.md).

**Durum: hepsi 0.6.0'da yapıldı** (2026-12-08). Ayrıntı ve örnekler: [migration § 0.6.0](migration-0.2.md#060--proje-istekleri-yeni-isteğe-bağlı-apiler).
Testler: `packages/ui/test/backlog-0.6.test.tsx`, `packages/ui-native/test/backlog-0.6.test.tsx`.

## Web (`@wowsyler/ds-ui`)

| İstek | Kaynak | Durum (0.6.0) |
|---|---|---|
| Button `loading` durumu (spinner + `pendingLabel`) | contents-automation, Dolap | ✅ `loading` + `pendingLabel` (aria-busy/aria-disabled, odak korunur, tık/gönderim engeli) |
| NavTabs bağlantı (link) kipi | contents-automation | ✅ `mode="links"` (`nav` + `aria-current="page"`, `href` / `asChild`) |
| SidebarShell daraltma | contents-automation | ✅ `collapsible` + `collapsed`/`defaultCollapsed`/`onCollapsedChange`, `useSidebarShell()` |
| ListRow sarma / button kipi | contents-automation | ✅ `wrap`, `as="button"` (+ `disabled`) |
| ToggleCard `disabledReason` | contents-automation | ✅ görünür metin + `aria-describedby` |
| CursorPagination yalnız-ileri kipi | contents-automation | ✅ `showPrevious={false}` |
| DatePicker / DateRangePicker date-fns dili DS locale'inden | contents-automation | ✅ tr → tr, en → en-US, diğerleri Intl yedeği ya da `locale` prop'u (DatePicker'a yeni); ön ayar adları sözlükte |
| Combobox `aria-describedby` | contents-automation | ✅ tetiğe iletilir (FormControl bağı) |
| Sabit `"tr-TR"` kullanan bileşenler (Rating, FavoriteButton, ProviderCard, AppointmentCard, LogViewer, ActiveFilterChips) ve Calendar ay başlığı DS locale'ine | 0.5.2 kapsam dışı notu | ✅ `useDsIntlLocale()`; `locale`'siz Calendar başlık/ay listesi/gün adları Intl |

## Native (`@wowsyler/ds-ui-native`)

| İstek | Kaynak | Durum (0.6.0) |
|---|---|---|
| Banner / OfflineBanner: ikon çipini gizleme (`icon={false}` / `showIcon`) | Dolap | ✅ `icon={false}` (belgeli + testli; `showIcon` eklenmedi — aynı işe ikinci ad) |
| Banner / OfflineBanner: tüketici `role` ve canlı bölge (`alert` + polite) ezmesi | Dolap | ✅ `role`, `aria-live` (OfflineBanner'da status kabına da) |
| OfflineBanner: kompakt metin stili (xs, muted, ortalı), kenarlıksız seçenek | Dolap | ✅ `variant="compact"`, `bordered={false}` |
| QuotaBadge: çok satır / ikinci satır (yenilenme tarihi), uzun çevirilerde kesilmeme, canlı bölge | Dolap | ✅ `detail`, `numberOfLines`, `live` |
| Button: min. yükseklik ≥ 48 seçeneği, `destructiveOutline` varyantı, `align="start"`, `pendingLabel` | Dolap | ✅ `minHeight`, `destructiveOutline`, `align`, `pendingLabel` |
| Chip: checkbox/radio rolü | Dolap | ✅ `role="checkbox" \| "radio"` → `aria-checked` (+ dokunma kutusu genişlikte de ≥ 44 pt) |
| KeyboardAwareScreen: Android `behavior="height"`, padding/maxWidth seçenekleri | Dolap | ✅ `behavior` ezmesi (Android varsayılanı zaten `height`), `scroll={false}` kipinde açık `padded` / `maxContentWidth` |

## Sonraki sürüm adayları (0.6.0 sonrası geri bildirim)

**Durum: hepsi 0.7.0'da yapıldı** (2026-12-08). Ayrıntı: [migration § 0.7.0](migration-0.2.md#070--proje-boşlukları-contents-automation-2026-12-08-dolap).
Testler: `packages/ui/test/backlog-0.7.test.tsx`, `packages/ui/test/qr-encode.test.tsx`,
`packages/ui-native/test/backlog-0.7.test.tsx`.

### Native (Dolap)

| İstek | Kaynak | Durum (0.7.0) |
|---|---|---|
| RN Chip: `trailing` slotu (ör. × kaldırma), `size` sm/md (sm = 12pt metin), disabled soluklaştırma | Dolap | ✅ `trailing` (ayrı basılabilir son öğe, kendi adı ve ≥ 44 pt kutusu), `size="sm"` (12 pt), pasifte `opacity.disabled` |
| RN Chip `role="radio"`: seçili durumu `aria-checked` yerine/yanında `selected` olarak duyurma seçeneği | Dolap | ✅ `announceSelected` (native `accessibilityState.selected`, `aria-checked` korunur; web'de geçersiz ARIA olduğundan yok) |
| RN KeyboardAwareScreen / Screen: ScrollView ref iletimi (`scrollRef`), `contentContainerStyle` dışında içerik sınıfı/stil geçişi, safe-area kenarlarını kapatma (JS stack header altında çift boşluk) | Dolap | ✅ `scrollRef`, `scrollViewProps.style`, `contentProps` (+ NativeWind `cssInterop` notu); safe-area için mevcut `edges` (`["bottom"]` / `[]`), `scroll={false}`'ta açıkça verilince uygulanır. `safeAreaEdges` takma adı eklenmedi |

### Web (contents-automation, 2026-12-08)

| İstek | Kaynak | Durum (0.7.0) |
|---|---|---|
| LanguageSelector: seçili dil `menuitemradio`/`aria-checked`, yerel ada `lang`, `modal` | contents-automation | ✅ |
| ThemeModeToggle: `onModeChange`, hidrasyon uyuşmazlığı (React 418) | contents-automation | ✅ `onModeChange`; `system` modunda hidrasyon bitene dek nötr ad + CSS ikon |
| MultiSelect: `aria-describedby`, örnek başına `removeLabel` / `selectedLabel` | contents-automation | ✅ |
| Combobox: seçenek `description` (ikinci satır, erişilebilir açıklama) | contents-automation | ✅ |
| TimezoneSelect: `id`, `aria-label`, `aria-labelledby`, `aria-describedby` | contents-automation | ✅ |
| TagInput: örnek başına `removeLabel` / `addLabel`, görünür "Ekle" (`showAddButton`) | contents-automation | ✅ |
| FormWizard: başlığa odak, grup `label`, `aria-current="step"` adım listesi | contents-automation | ✅ odak varsayılan (`focusHeadingOnStepChange={false}` eski davranış), `label`, `stepListLabel`, `showStepList` |
| MonthCalendar: IANA `timeZone`, gün anahtarı, hücre adı | contents-automation | ✅ `timeZone`, `getDayKey`, etkinlik `dayKey`, `getDayLabel` |
| LightboxViewer: video öğesi | contents-automation | ✅ `{ type: "video", src, poster, tracks }`, yerel `<video controls>` |
| HeatCalendar: gün tarihi/ipucu, ham değer + eşik, aralık dışı boş hücre, hafta başlangıcı, tarihli tablo | contents-automation | ✅ `days`, `thresholds`, `start`/`end`, `weekStartsOn` |
| QrCode: gerçek QR kodlama | contents-automation | ✅ `scannable` (bağımlılıksız kodlayıcı, bayt kipi, sürüm 1–40, `errorCorrection`, `quietZone`); varsayılan dekoratif kaldı |
| SidebarTrigger `aria-expanded` / `aria-controls` | contents-automation | ✅ |
| PasswordInput `inputClassName` | contents-automation | ✅ |
| IntegrationCard: eylemsiz kartta etkisiz düğme | contents-automation | ✅ düğme yalnız `onAction` / `action` ile (davranış düzeltmesi) |
| CountdownTimer `inline` sabit "g" gün eki | contents-automation | ✅ `m.countdownTimer.daysShort` (13 dil) |

## 0.7.1 adayları (0.7.0 sonrası geri bildirim, contents-automation 2026-12-09)

| İstek | Tür | Durum (0.7.1) |
|---|---|---|
| MultiSelect: listede seçili satır ekran okuyucuya duyurulmuyor (yalnız ikon; cmdk `aria-selected` vurgu). Satır başına seçili durumu (`aria-checked` ya da sr-only metin) | a11y hatası | ✅ 0.7.1 seçenek `aria-checked` (vurgu `aria-selected` ayrı; ad değişmez) |
| FormWizard `loading`: İleri düğmesi `disabled` olup odağı düşürüyor; 0.6 Button `loading`/`pendingLabel` kullanılmalı + örnek başına `loadingLabel` | a11y hatası | ✅ 0.7.1 Button `loading` + `pendingLabel`, `loadingLabel` (davranış) |
| MonthCalendar `renderDay`: içerikteki tıklama hücrenin seçimine kabarıyor | hata | ✅ 0.7.1 etkileşimli öğe hedef denetimi (davranış) |
| Combobox: seçili seçeneği yeniden seçmek değeri temizliyor (`allowDeselect` seçeneği); liste adı örnek başına | iyileştirme | ✅ 0.7.1 `allowDeselect` (varsayılan `true`), `listLabel` |
| HeatCalendar: özete ek değer (ör. toplam yayın sayısı) | iyileştirme | ✅ 0.7.1 `formatSummary(summary, { …, total })` |

## Sonraki sürüm adayları (0.7.5 sonrası)

| İstek | Kaynak |
|---|---|
| Steps (default + emphasis): `[overflow-wrap:anywhere]` dar adımda kelimeyi ortadan böler ("Zamanlam a"). `break-word` + `hyphens-auto` (lang ile) ya da adım başına min. genişlik altında listeyi gizleme/dikey yığma seçeneği (FormWizard `stepListMinStepWidth` vb.) | contents-automation (geçici çözüm: kap sorgusu, adım sayısına göre) |

### 0.11.0 geçişinden gelen bulgular (2026-12-24/25)

Dört web projesinin geçişinde görüldü; hepsinin projede geçici çözümü var. Düzeltmeler varsayılan görünümü değiştirmez; yeni metin ve yerleşim seçenekleri isteğe bağlı prop olur. Hepsi 2026-12-25'te `main`'de bitti; sonraki sürümle yayınlanır.

| İstek | Tür | Kaynak | Durum |
|---|---|---|---|
| `ResendAction`, `CookieConsentBanner`, `CookiePreferencesDialog`: düğmelerde `type="button"` yok, form içinde formu gönderir | hata | Closetkin | ✅ |
| `ResponsiveDialog`: mobil çekmecede ve kapanış animasyonu bitmeden yeniden açılınca ilk odak içeri verilmiyor | a11y hatası | Greetside | ✅ çekmecede odak içeriğin kendisinde |
| `TwoFactorSetup`: `pending` sırasında alan `disabled` olup odağı düşürüyor; dolu alana yapıştırınca yalnız son hane değişiyor | a11y hatası / hata | Greetside, Postaven | ✅ alan `readOnly`; tam kod yapıştırma `InputOTP`'de düzeldi (`OtpVerification` da) |
| `ResendAction`, `DestructiveConfirmDialog`: hata metni `text-destructive`, koyu `dolap` temasında yaklaşık 3,1:1 | a11y hatası | Closetkin | ✅ preset ve hazır CSS'te 0.7.4'ten beri doğru (6,11:1); yalnız `v4-bridge.css` yolu düzeltildi |
| `CookieConsentBanner`: açılışta odağı alıyor, kapanınca geri vermiyor | a11y hatası | InspectRelease | ✅ |
| `CookieConsentBanner` ile `CookiePreferencesDialog` aynı modülde: yalnız bandı kullanan sayfa pencerenin kodunu da indiriyor (yaklaşık 38 kB gzip) | performans | InspectRelease, Closetkin, Postaven | ✅ ayrı modül; ilk yük 99,4 → 77,8 kB gzip (ölçüldü, 21,6 kB) |
| `AlertDialogContent`: `slide-in-from-left-1/2` + `top-[48%]`, sınıfları Tailwind 4 ile kendisi derleyen uygulamada açılırken yandan kayıyor | hata | InspectRelease | ✅ `DialogContent` ile birlikte (ortak sabit) |
| `PlanComparisonTable`: `min-w-32` / `min-w-28` üç planı 360 px'e sığdırmıyor; "dahil / dahil değil" ve eylem satırı metni prop'la verilemiyor | iyileştirme | Postaven, Greetside, InspectRelease, Closetkin | ✅ `narrow="fit"`, `includedLabel`, `notIncludedLabel`, `actionsLabel`, `actionsLabelVisible` |
| `TwoFactorSetup`, `RecoveryCodes`, `EmailVerificationBanner` (web ve RN), `ResendAction`: örnek başına etiket prop'ları; başlığı kaldırabilme | iyileştirme | Greetside, Postaven, Closetkin | ✅ `title={null}` + etiket prop'ları |
| `CookieConsentBanner`: başlık düzeyi, düğme sırası, ilk odak ve telefonda tek sıra düğme seçeneği | iyileştirme | Greetside, InspectRelease, Postaven | ✅ `headingLevel`, `actionOrder`, `initialFocus`, `mobileActions` |
| `DestructiveConfirmDialog`: `placeholder`, özel karşılaştırma (büyük/küçük harf), sunucu reddedince alanı temizleyip odaklama | iyileştirme | Closetkin, Postaven | ✅ `confirmTextPlaceholder`, `matchConfirmText`, `resetOnReject` |
| RN `KeyboardAwareScreen`: iOS klavye payı üst çubuğu saymıyor (`KeyboardOffsetArea` iki projede ayrı ayrı yazıldı) | hata | Closetkin, NovaDermIQ | ✅ kabın pencere konumu ölçülür |

**Açık kalanlar (2026-12-25)**

| İstek | Tür | Durum |
|---|---|---|
| Koyu `randevu`: kart üstünde `text-destructive`, `bg-warning/10` zeminde 4,38:1 ve `bg-success/10` zeminde 4,48:1 (AA 4,5:1). `destructiveText` yalnız destructive tint'ine göre türetiliyor | a11y | ✅ `#EC5F5F` → `#ED6363` (4,51 ve 4,61); yalnız bu tema, `extended` ile |
| Hata metni iç içe tint'lerde (`StackTrace`, `IncomeExpenseSummary`, `NotificationList`, `LogViewer`, satır hover'ı) AA'nın altında; en düşük 3,95 | a11y | ✅ türetme bu zeminleri de sayar; en düşük 4,5. `randevu` ezmesi kalktı |
| Hata rengi `bg-accent` üstünde: seçili `CiPipeline` aşaması, `CartLineItem`/`PaymentMethodCard`/`DeploymentRow` sil düğmesi (hover) `glowscan` ve koyu `seoloader` temasında 4,5'in altında | a11y | açık; renkle çözülmez, bileşenin hover/seçili zemini değişmeli (görünür fark, kullanıcı kararı) |
| `OtpVerification`: `loading` sırasında alan `disabled` olup odağı düşürür (`TwoFactorSetup`'ta düzeltilenin aynısı) | a11y | açık |

### 0.12.0 geçişinden gelen bulgular (2026-12-25)

`main`'de bitti; sonraki sürümle yayınlanır. Prop verilmeyince görünüm ve davranış aynıdır.

| İstek | Tür | Kaynak | Durum |
|---|---|---|---|
| `TwoFactorSetup`: kopyala düğmesinin adı verilemiyor | iyileştirme | Greetside | ✅ `copyLabel` (`CopyField`'de de) |
| `CookieConsentBanner`: yönet düğmesinin görünümü ve başlık boyu | iyileştirme | Greetside | ✅ `manageVariant`, `titleSize`; yönet düğmesi karar düğmelerinden baskın olamaz |
| `CookieConsentBanner`: tema kökünün dışında şeffaf | hata | Greetside | ✅ token yoksa nötr açık renkler; tema içinde aynı |
| `CookieConsentBanner`: bölge rolü ve ad elle eziliyor | iyileştirme | Postaven | ✅ `landmark`, `label` |
| `PlanComparisonTable` `narrow="fit"` pencereye bakıyor, kaba değil | hata | Postaven | ✅ kap sorgusu (eşik yine 640px) |
