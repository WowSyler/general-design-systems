# 0.6 iş listesi

Projelerden gelen ve yeni API gerektirdiği için 0.5.x yamalarına alınmayan istekler.
Kaynak: proje oturumlarının 0.5.1–0.5.3 geri bildirimleri ve
[`geri-bildirim-contents-automation.md`](geri-bildirim-contents-automation.md).

## Web (`@wowsyler/ds-ui`)

| İstek | Kaynak |
|---|---|
| Button `loading` durumu (spinner + `pendingLabel`) | contents-automation, Dolap |
| NavTabs bağlantı (link) kipi | contents-automation |
| SidebarShell daraltma | contents-automation |
| ListRow sarma / button kipi | contents-automation |
| ToggleCard `disabledReason` | contents-automation |
| CursorPagination yalnız-ileri kipi | contents-automation |
| DatePicker / DateRangePicker date-fns dili DS locale'inden | contents-automation |
| Combobox `aria-describedby` | contents-automation |
| Sabit `"tr-TR"` kullanan bileşenler (Rating, FavoriteButton, ProviderCard, AppointmentCard, LogViewer, ActiveFilterChips) ve Calendar ay başlığı DS locale'ine | 0.5.2 kapsam dışı notu |

## Native (`@wowsyler/ds-ui-native`)

| İstek | Kaynak |
|---|---|
| Banner / OfflineBanner: ikon çipini gizleme (`icon={false}` / `showIcon`) | Dolap |
| Banner / OfflineBanner: tüketici `role` ve canlı bölge (`alert` + polite) ezmesi | Dolap |
| OfflineBanner: kompakt metin stili (xs, muted, ortalı), kenarlıksız seçenek | Dolap |
| QuotaBadge: çok satır / ikinci satır (yenilenme tarihi), uzun çevirilerde kesilmeme, canlı bölge | Dolap |
| Button: min. yükseklik ≥ 48 seçeneği, `destructiveOutline` varyantı, `align="start"`, `pendingLabel` | Dolap |
| Chip: checkbox/radio rolü | Dolap |
| KeyboardAwareScreen: Android `behavior="height"`, padding/maxWidth seçenekleri | Dolap |
