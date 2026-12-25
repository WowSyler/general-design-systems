---
"@wowsyler/ds-ui-native": minor
---

- `KeyboardAwareScreen`: iOS'ta klavye payına üst çubuk ve güvenli alan kendiliğinden katılır; alttaki düğme klavyenin arkasında kalmaz. Açıkça verilen `keyboardVerticalOffset` (0 dahil) aynen kullanılır, Android değişmez.
- `EmailVerificationBanner`: `cooldownLabel`, `pendingLabel`, `errorMessage`; `title={null}` başlığı kaldırır.
