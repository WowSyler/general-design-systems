---
"@wowsyler/ds-ui": minor
"@wowsyler/ds-ui-native": minor
---

Faz 5e/5f:
- Web temel bileşenler: `Text`/`Heading` (textStyles), `Link` (external a11y), `Fieldset`/`Legend`, `Inline`, `Truncate` (orta kırpma), `InlineEdit`, `PasswordStrength`.
- Web navigasyon: `NavigationMenu`, `Menubar`, `Toolbar` (yeni Radix bağımlılıkları), `KeyboardShortcutsHelp` + `useHotkey`, bağımlılıksız `VirtualList`.
- Native: `Carousel`, `OnboardingCarousel`, `Steps`, `Tag`, `Tooltip`, `WeekCalendar`, Skeleton şablonları, `createThemeBridge` + `NativeThemeProvider overrides`, `QuantityStepper` uncontrolled + basılı tutma.
- **Kırıcı (native):** `Calendar` ayrı bileşen oldu; `onChange` → `onValueChange`, `mode="range"`, `locale` eklendi.
