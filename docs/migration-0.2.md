# 0.1 → 0.2 Geçiş Notları

Alias tutulmadı (kullanıcı kararı, 2026-12-04). Greetside 0.1.0'a pinli; yükseltirken bu listeyi uygulayın.

## Faz 1 — tokens
- `scales.shadows` kaldırıldı → `scales.elevation[n].web` (Tailwind `shadow-*` sınıfları aynı).
- Light temalarda bazı grafik renkleri 3:1 için koyulaştı (deploylens chart4; dolap chart2/4/5; glowscan chart2–5; fisly chart1/3).

## Faz 2 — API sözleşmesi (`docs/api-sozlesmesi.md`)
### Boyut: `default` → `md`
Button / `buttonVariants`, Toggle, ToggleGroup, ActionButton (`ActionButtonSize`), ExportShareMenu `triggerSize`,
SidebarMenuButton, NumberField, ShareButtons, BackToTop, WelcomeModal, ErrorPageStates ikon boyutları.
`size="default"` yazan her çağrıyı `size="md"` yapın (varsayılan zaten md).

### Callback: `onChange` → `onValueChange`
OtpVerification, ReactionBar (imza aynı), LocationPicker, NumericKeypad, TimePicker, DatePicker.

### ColorSwatches
`selected` → `value`; `onToggle(value)` → `onValueChange(values: string[])` (tam seçim dizisi); `defaultValue` eklendi.

### Ton: `error`/`danger` → `destructive`
AlertCallout `tone`, ResultState `tone` (`ResultStateTone`), SettingsRow ikon tonu (`danger`→`destructive`, `default`→`neutral`).

### Davranış
- SegmentedControl, PeriodSwitcher, QuantityStepper: `value`/`onValueChange` artık opsiyonel (`defaultValue`).
- ChoiceCardGroup, CategoryPicker, TimeSlotGrid: `defaultValue` eklendi.
- SegmentedControl: `role="radiogroup"` + `role="radio"`/`aria-checked` (önceden `group` + `aria-pressed`) — testlerde rol sorgularını güncelleyin.
- Badge `<span>` render eder ve ref alır.
- Overlay z-index: modal 300, popover 400, toast 500, tooltip 600 (Sonner'ın kendi 999999999 değeri yerine 500).
- PricingTable kaydırma kabı klavyeyle odaklanabilir (yeni Tab durağı).
