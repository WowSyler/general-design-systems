---
"@wowsyler/ds-ui": minor
---

0.12.0 geçişinden gelen eksikler. Yeni prop'lar isteğe bağlıdır; verilmeyince görünüm ve davranış aynıdır.

- `CookieConsentBanner`: `manageVariant` (`ghost` | `outline`), `titleSize` (`sm` | `md` | `lg`), `landmark` ve `label`.
- `CookieConsentBanner` tema kökünün dışında artık şeffaf değil: tanımsız token'lar nötr açık renklere düşer.
- `TwoFactorSetup` ve `CopyField`: `copyLabel`, kopyala düğmesinin erişilebilir adı.
- `PlanComparisonTable` `narrow="fit"` pencereye değil tablonun durduğu kaba bakar. Kabı 640px'ten dar olan geniş
  pencerede sütunlar artık sıkı düzendedir.
