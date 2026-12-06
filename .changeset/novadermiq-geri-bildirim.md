---
"@wowsyler/ds-ui-native": patch
"@wowsyler/ds-ui": patch
---

NovaDermIQ, InspectRelease ve Fisly geri bildirimi (0.4.2). Ayrıntı: docs/migration-0.2.md "## 0.4.2".

- i18n: de, fr, es, it, pt, pt-BR, nl, pl, ar sözlükleri (native + web), ayrı giriş noktası `…/locales/<dil>` olarak eklendi. Gömülü sözlükler yine `tr` ve `en`. `DsLocaleProvider` 11 dili ve bölgeli kodları kabul ediyor, bilinmeyen dil `en`e düşüyor. Yeni dışa aktarımlar: `DS_LOCALES`, `DS_RTL_LOCALES`, `isRtlLocale`, `resolveDsLocale`, `plural` (CLDR zero/one/two/few/many/other), `DsBuiltinLocale`. ar sağdan sola.
- Native: FormField "zorunlu" metni sözlüğe taşındı. ScoreBadge yerel ondalık biçimi, `value={null}` boş durumu, `format` ve `emptyLabel` prop'ları aldı. MetricBar, ProgressBar, ProgressRing, DonutChart, HorizontalBarChart, BudgetBar ve PriceTag yüzdeyi Intl ile biçimliyor; MetricBar'a `valueLabel` ve `format` eklendi. StatusChip AA token çiftlerini kullanıyor. Tüm bileşenler `testID`'yi köke iletiyor. KeyboardAwareScreen'e `scroll={false}` eklendi. Button'a `cta` varyantı eklendi.
- Native (Fisly): Input, TextArea, Select, OTPInput ve SearchBar `fieldTone`/`fieldStyle` alıyor. EmptyState `iconTone`, `iconBackground`, `actionLayout` aldı; ErrorState `actionLayout` aldı. `useNativeTheme` sağlayıcı dışında hata fırlatmak yerine varsayılan temaya düşüp bir kez uyarıyor.
- Web: Button'a `cta` varyantı eklendi. Badge `*-soft` ve StatusBadge AA token çiftlerine geçti. InsightCard ve QuotaBadge Intl yerel ayarını 11 dile göre seçiyor. InspectRelease düzeltmeleri: CardTitle `as`/`asChild`, Skeleton `motion-safe` ve `role="status"`, form denetimlerinde `aria-invalid` stili.
