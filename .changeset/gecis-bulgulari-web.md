---
"@wowsyler/ds-ui": minor
---

0.11 geçişinden gelen düzeltmeler ve isteğe bağlı prop'lar. Yeni prop verilmezse görünüm aynıdır.

**Düzeltmeler**

- `ResendAction`, `CookieConsentBanner`, `CookiePreferencesDialog`: düğmeler form içinde formu göndermez.
- `ResponsiveDialog`: mobil çekmecede ve kapanış animasyonu bitmeden yeniden açılınca odak içeri girer.
- `TwoFactorSetup`: doğrulama sürerken odak alanda kalır (`disabled` yerine `readOnly`).
- `InputOTP` (ve onu kullanan `OtpVerification`, `TwoFactorSetup`): dolu alana yapıştırılan tam kod eskisinin yerine geçer, aradaki boşluk ve tireler atılır, `onComplete` çağrılır.
- `CookieConsentBanner`: `autoFocus` ile alınan odak kapanınca açan öğeye döner.
- `Dialog`, `AlertDialog` ve `ResponsiveDialog` (masaüstü): Tailwind 4 ile kendi sınıflarını derleyen uygulamada yandan kayarak açılmaz.
- `CookieConsentBanner` ve `CookiePreferencesDialog` ayrı modüllerdir; pencereyi `import()` ile yükleyen sayfa Dialog/Drawer kodunu ilk yükte indirmez. İçe aktarma yolları ve `dsUiContentFor(["cookie-consent"])` aynıdır.

**Yeni prop'lar**

- `CookieConsentBanner`: `headingLevel`, `actionOrder`, `initialFocus`, `mobileActions`.
- `DestructiveConfirmDialog`: `confirmTextPlaceholder`, `matchConfirmText`, `resetOnReject`.
- `PlanComparisonTable`: `narrow="fit"`, `includedLabel`, `notIncludedLabel`, `actionsLabel`, `actionsLabelVisible`.
- `TwoFactorSetup`: `qrLabel`, `steps`, `manualLabel`, `secretLabel`, `copiedLabel`, `codeLabel`, `pendingLabel`.
- `RecoveryCodes`: `listLabel`, `copiedLabel`. `ResendAction`: `errorMessage`.
- `EmailVerificationBanner`: `cooldownLabel`, `pendingLabel`, `errorMessage`; `title={null}` başlığı kaldırır (önceden varsayılan başlığı gösterirdi).
