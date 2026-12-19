---
"@wowsyler/ds-tokens": minor
---

textmanipulator: Plus Jakarta Sans için ölçüleri eşlenmiş yedek yüz. `fonts.css`'e `"Plus Jakarta Sans Fallback"` (yerel Arial, `size-adjust` 105,75 %, `ascent-override` 98,16 %, `descent-override` 20,99 %; indirme yok) eklendi ve `--font-sans` / `--font-serif` / `--font-display` zincirinde ikinci sırada. Yazı tipi gelince metin yeniden kırılmıyor (CLS). `unicode-range` yalnız latin + latin-ext: Kiril, Devanagari ve CJK metin sistem yazı tipinde kalır. Arial'ı olmayan sistemlerde görünüm değişmez. Diğer temalar etkilenmez.
