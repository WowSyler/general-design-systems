---
"@wowsyler/ds-tokens": minor
"@wowsyler/ds-ui": minor
"@wowsyler/ds-ui-native": minor
---

0.7.0 — proje boşlukları (contents-automation 2026-12-08, Dolap). Kırıcı değişiklik yok; yeni her şey isteğe bağlı.

- ui: LanguageSelector `menuitemradio` + `aria-checked`, yerel ada `lang`, `modal`. ThemeModeToggle `onModeChange` ve
  hidrasyon güvenli ad/ikon (React 418). MultiSelect `aria-describedby`, `removeLabel`, `selectedLabel`. Combobox seçenek
  `description`. TimezoneSelect `id` / `aria-label` / `aria-labelledby` / `aria-describedby`. TagInput `removeLabel`,
  `addLabel`, `showAddButton`. FormWizard adım başlığına odak (varsayılan; `focusHeadingOnStepChange`), `label`,
  `stepListLabel`, `showStepList`. MonthCalendar `timeZone`, `getDayKey`, etkinlik `dayKey`, `getDayLabel`.
  LightboxViewer video öğesi. HeatCalendar `days` (tarih + ipucu), `thresholds`, `start`/`end`, `weekStartsOn`.
  QrCode `scannable` (bağımlılıksız gerçek QR kodlayıcı), `errorCorrection`, `quietZone`. SidebarTrigger `aria-expanded`
  / `aria-controls`. PasswordInput `inputClassName`.
- ui (davranış): IntegrationCard işleyicisiz düğme çizmez (`onAction`); CountdownTimer `inline` gün eki sözlükten (13 dil).
- native: Chip `trailing`, `size="sm"`, `announceSelected`, pasifte soluklaşma. Screen / KeyboardAwareScreen `scrollRef`,
  `scrollViewProps.style`, `contentProps`; `scroll={false}` kipinde açık `edges`.
- tokens: değişiklik yok (sabit grup).
