---
"@wowsyler/ds-tokens": minor
"@wowsyler/ds-ui": minor
"@wowsyler/ds-ui-native": minor
---

0.6.0 — proje istekleri (docs/backlog-0.6.md). Kırıcı değişiklik yok; tüm eklemeler isteğe bağlı prop/varyanttır.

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
