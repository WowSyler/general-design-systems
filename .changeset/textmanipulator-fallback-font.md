---
"@wowsyler/ds-tokens": minor
---

textmanipulator: Plus Jakarta Sans için ölçüleri eşlenmiş yedek yazı tipi (harfler ve boşluk için iki yüz). `fonts.css`'e `"Plus Jakarta Sans Fallback"` (yerel Arial, harfler `size-adjust` 108,5 %, boşluk 61,19 %, satır yüksekliği aynı; indirme yok) eklendi ve `--font-sans` / `--font-serif` / `--font-display` zincirinde ikinci sırada. Yazı tipi gelince çok daha az satır yeniden kırılıyor (CLS). `unicode-range` yalnız latin + latin-ext: Kiril, Devanagari ve CJK harfleri sistem yazı tipinde kalır, boşlukları gerçek yazı tipinin genişliğini alır. Arial'ı olmayan sistemlerde görünüm değişmez. Diğer temalar etkilenmez.
