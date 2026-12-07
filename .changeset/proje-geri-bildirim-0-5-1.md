---
"@wowsyler/ds-tokens": patch
"@wowsyler/ds-ui": patch
"@wowsyler/ds-ui-native": patch
---

Tüketici uygulama geri bildirimi (0.5.1). Tüm eklemeler isteğe bağlı, varsayılan görünüm değişmedi (ayrıntı: `docs/migration-0.2.md` → "0.5.1").

- **tokens**: isteğe bağlı `cta` / `ctaForeground` renk token'ı. Tanımlamayan tema `accent` çiftine düşer. CSS `--cta`, v4 köprüsü ve native `colors.cta` her temada bulunur; v3 preset `bg-cta` / `text-cta-foreground` (eski CSS için accent'e düşer). Yalnız `glowscan` tanımlar: açık mod mevcut accent çifti, koyu mod `#E39A8C` / `#241012` (≈ 8:1).
- **ui**: `Button variant="cta"` artık `bg-cta text-cta-foreground` kullanır (glowscan koyu dışında görünüm aynı).
- **ui-native**:
  - Tüketicinin `aria-label` / `accessibilityLabel`'ı sözlük adını ezer: ScoreBadge, StatusChip, MetricBar, Badge, StatCard. BudgetBar, QuotaBadge, SkinMetricCard ve MoneyText bu prop'ları yeni alıyor.
  - ScoreBadge `size` (sm · md · lg) ve `shape="circle"` (40 · 56 · 72 pt).
  - Button `numberOfLines` (1 dışında `minHeight` + sarma), ghost `tone="primary"`, `layout="auto"`, `pressScale` (Animated, hareketi azalt'a uyar). `cta` varyantı yeni token'ı kullanır.
  - QuotaBadge `mode="remaining"` (11 dilde yeni sözlük anahtarları), `valueLabel`, `onPress` (role button, ≥ 44 pt).
  - Sheet / AdaptiveModal: `closeLabel` eklendi. `onAccessibilityEscape` ile kapanır. Modal kapsamı artık scrim'i de içerir, bu yüzden VoiceOver kapatma düğmesine ulaşır.
  - KeyboardAwareScreen `transparent` (`scroll={false}` kipinde zemini kaldırır).
