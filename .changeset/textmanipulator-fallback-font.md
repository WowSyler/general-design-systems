---
"@wowsyler/ds-tokens": minor
---

textmanipulator: Plus Jakarta Sans için ölçüleri eşlenmiş yedek yüz. `fonts.css`'e `"Plus Jakarta Sans Fallback"` (yerel Arial, `size-adjust` 104,5 %, `ascent-override` 99,33 %, `descent-override` 21,24 %; indirme yok) eklendi ve `--font-sans` / `--font-serif` / `--font-display` zincirinde ikinci sırada. Yazı tipi gelince çok daha az satır yeniden kırılıyor (CLS). `unicode-range` yalnız latin + latin-ext: Kiril, Devanagari ve CJK metin sistem yazı tipinde kalır. Arial'ı olmayan sistemlerde görünüm değişmez. Diğer temalar etkilenmez.
