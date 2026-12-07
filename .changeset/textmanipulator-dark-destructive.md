---
"@wowsyler/ds-tokens": patch
---

`textmanipulator` koyu tema: `destructive` artık `#EF4444` (önceden `#DC2626`), `destructiveForeground` artık `#0B0B12` (önceden `#FAFAFA`). Kart ve sayfa zemini üzerindeki `text-destructive` hata metni 4.86:1 kontrasta çıktı (önceden 3.79:1); destructive düğme ve rozetlerdeki metin yaklaşık 5.2:1. Açık tema ve diğer temalar değişmedi. Kontrast testi bu temada destructive için metin eşiğini (4.5) arıyor.
