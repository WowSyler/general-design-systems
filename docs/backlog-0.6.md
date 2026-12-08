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

| İstek | Kaynak |
|---|---|
| RN Chip: `trailing` slotu (ör. × kaldırma), `size` sm/md (sm = 12pt metin), disabled soluklaştırma | Dolap |
| RN Chip `role="radio"`: seçili durumu `aria-checked` yerine/yanında `selected` olarak duyurma seçeneği | Dolap |
| RN KeyboardAwareScreen / Screen: ScrollView ref iletimi (`scrollRef`), `contentContainerStyle` dışında içerik sınıfı/stil geçişi, safe-area kenarlarını kapatma (JS stack header altında çift boşluk) | Dolap |
