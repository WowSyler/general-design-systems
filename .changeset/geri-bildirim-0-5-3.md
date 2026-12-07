---
"@wowsyler/ds-tokens": patch
"@wowsyler/ds-ui": patch
"@wowsyler/ds-ui-native": patch
---

0.5.3 — contents-automation geri bildirimi ve katmanlı CSS düzeltmesi (kırıcı API değişikliği yok).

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
