---
"@wowsyler/ds-ui": patch
---

RSC sınırı + responsive/dokunma hedefi denetimi düzeltmeleri (görsel dil değişmedi).

- **"use client"**: `useDsMessages()` / `useControllableState()` / `React.use*()` çağıran 95 kaynak modül artık `"use client"` ile başlıyor. i18n geçişiyle hook'a kavuşan ama direktifsiz kalan bileşenler (Stat, Breadcrumb, Pagination, grafikler, kartlar …) Next.js App Router'da server component olarak çalışıp prerender'da "Attempted to call useDsMessages() from the server" hatası veriyordu. Yeni koruyucu test (`test/use-client-directive.test.ts`) hook çağırıp direktifi olmayan modülü ve dist'te kaybolan direktifi yakalar.
- **Saf yardımcılar server'da çağrılabilir kalır**: `priceTagVariants`, `accountCardVariants`, `miniCartBadgeVariants`, `gitRefVariants`, `moneyAmountVariants`, `skipLinkVariants`, `statusDotVariants`, `trendDeltaBadgeVariants` ve `getStepState` (+ `StepState` tipi) direktifsiz kardeş modüllere taşındı; aynı adlarla kök barrel ve alt girişlerden export edilir.
- **ChartDataTable**: `sr-only` artık tabloyu saran `<div>`'de (tablo 1px'e sıkışmadığından 320px'te sayfayı yatay taşırıyordu).
- **Toolbar** `max-w-full` ile dar ekranda sarar; **NavigationMenuList** `flex-wrap`.
- **Dokunma alanı (`touch-hitbox`, görünmez ::after)**: Link, InlineEdit, ImageViewer kontrolleri, Paywall `legal` bağlantıları, Scheduler / ResourceTimeline etkinlik düğmeleri (kırpma iç `span`'a taşındı). TagInput kutusu dokunmatikte Input gibi ≥44px ve iç `<input>`'un dokunma hedefi olarak işaretli (`data-touch-target`).
- **ui-native** (fixed sürüm grubu): Tag (aç/kapa + kaldır) aç/kapa katmanı çipin tamamını 44pt kaplar; TagInput ✕ ve metin alanı 44pt dokunma kutusu (negatif margin, yerleşim aynı); BarChart etkileşimli sütunları boşluğu içeren bantlar; HorizontalBarChart / DonutChart lejant satırları 44pt; LineChart dokunma şeritleri yoğun ızgara (WCAG 2.5.8) olarak işaretli.
