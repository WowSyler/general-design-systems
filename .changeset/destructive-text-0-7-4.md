---
"@wowsyler/ds-tokens": patch
"@wowsyler/ds-ui": patch
"@wowsyler/ds-ui-native": patch
---

Hata metni kontrastı: yeni türetilmiş `destructiveText` token'ı (`--destructive-text`, v4 `--color-destructive-text`, native `colors.destructiveText`). Tüm temalarda background/card/popover/muted, `bg-destructive/10`–`/15` ve `destructiveSubtle` üzerinde ≥ 4,5:1. Tailwind v3 preset'inde `text-destructive` artık buna bağlı (sınıf adı aynı); `bg-/border-/ring-destructive` dolguları değişmez. Görünür değişiklik: koyu modda hata metni açılır (ör. dolap `#B91C1C` 3,07:1 → `#D47272` 6,11:1), açık modda biraz koyulaşır. Native bileşenler metin/ikon için `destructiveText` kullanır.
