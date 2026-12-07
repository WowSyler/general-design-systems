---
"@wowsyler/ds-tokens": patch
---

`textmanipulator` koyu tema: `destructive` artık `#F87171` (önceden `#DC2626`), `destructiveForeground` artık `#0B0B12` (önceden `#FAFAFA`). `text-destructive` hata metni kart üzerinde 6.62:1, sayfa zemininde 7.09:1 (önceden 3.79:1 / 4.06:1). Destructive düğme ve rozet metni dinlenmede 7.09:1; Button hover'ında (`bg-destructive/90`) en az 5.89:1, Badge hover'ında (`bg-destructive/80`) en az 4.87:1. Açık tema ve diğer temalar değişmedi. Kontrast testi bu temada destructive metnini ve koyu moddaki hover karışımlarını (sayfa ve kart zemininde) 4.5 eşiğiyle denetliyor.
