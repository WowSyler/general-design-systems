---
"@wowsyler/ds-tokens": patch
---

Hata metni (`--destructive-text`, native `colors.destructiveText`) bileşenlerin kullandığı renkli zeminlerin hepsinde
AA'yı (4,5:1) tutar: iç içe kırmızı tint'ler, üzerine gelinen ve okunmamış satırlardaki rozetler, uyarı ve başarı
kutuları. Yalnız açıklık değişti, ton aynı: açık kipte biraz daha koyu, koyu kipte biraz daha açık. Koyu
`textmanipulator` değişmedi. `accent` zemini kapsam dışıdır.

Kendi temasını `resolveColors` ile türeten projelerde de `destructiveText` aynı kurala göre değişebilir.
