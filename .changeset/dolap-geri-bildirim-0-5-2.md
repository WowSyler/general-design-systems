---
"@wowsyler/ds-tokens": patch
"@wowsyler/ds-ui": patch
"@wowsyler/ds-ui-native": patch
---

Dolap entegrasyonu geri bildirimi (0.5.2) + Fisly modal erişilebilirliği. Kırıcı API değişikliği yok; görünüm yalnız hata düzeltmesinde değişir (mobil footer aralığı). Ayrıntı: `docs/migration-0.2.md` → "0.5.2".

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
