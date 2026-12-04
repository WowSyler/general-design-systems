---
"@wowsyler/ds-tokens": minor
---

Token sözleşmesi v2:
- Türetilmiş semantik renkler (`src/derive.ts`): `{primary,success,warning,destructive,info}Subtle/SubtleForeground/Border`, `borderStrong` (≥3:1), `placeholder`, `disabled`, `disabledSurface`, `link`, `focusRing`, `scrim`, `onMedia`, `surface1-3`, `chart6-8`, `chartGrid/Axis`, sıralı (`chartSeq1-5`) ve ıraksak (`chartDiv1-5`) rampalar. Temalar `extended` ile ezebilir.
- Yeni ölçekler: `motion` (duration/easing), `zIndex` (raised/tooltip eklendi), tek `elevation` (0–5, web + native), `opacity`, `focusRing`, `density`, `iconSize`, `letterSpacing`, `textStyles`, `fontSize.2xs`.
- Tailwind preset: `z-modal`, `duration-base`, `ease-standard`, `opacity-disabled`, `text-2xs`, `bg-primary-subtle`, `border-border-strong`, `bg-surface-2`, `bg-chart-6`, `size-icon-md` … (mevcut sınıflar değişmedi).
- Çıktılar: `dist/css/scales.css`, `dist/tokens/<tema>.json` (W3C DTCG), `--chart-N` alias'ları, Tailwind v4 köprüsüne font-display / radius-2xl / gölge / easing / chart alias'ları.
- Native: `NativeTheme` artık `lineHeight`, `letterSpacing`, `textStyles`, `elevation`, `zIndex`, `motion`, `opacity`, `iconSize`, `density` ve türetilmiş renkleri taşır.
- Erişilebilirlik: light temalarda 3:1'in altındaki grafik renkleri (deploylens chart4; dolap chart2/4/5; glowscan chart2-5; fisly chart1/3) aynı tonda koyulaştırıldı.
- KIRICI: kullanılmayan `scales.shadows` kaldırıldı → `scales.elevation[n].web`.
