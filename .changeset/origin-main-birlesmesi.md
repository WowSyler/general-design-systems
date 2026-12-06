---
"@wowsyler/ds-tokens": patch
"@wowsyler/ds-ui": minor
---

origin/main (0.2.0–0.3.0) birleşmesi — upstream bileşenleri API sözleşmesi v2'ye bağlandı (bkz. docs/migration-0.2.md "0.3.0'dan 0.4.0'a"):
- `OptionForm`: `values`/`onValuesChange` → `value`/`defaultValue`/`onValueChange(next, name)` (KIRICI, alias yok); `labels` isteğe bağlı (sözlük).
- `TextWorkspace` `labels`, `SplitWorkspace` `tabLabels`/`handleLabel`, `NoticeStack` `label`, `LanguageSelector` `label`, `DiffViewer` `labels`, `UserAccountMenu` `*Label`, `NumberField` `increment/decrementLabel`, `Dialog`/`Sheet` `closeLabel` varsayılanları `useDsMessages` sözlüğünden (tr + en). Varsayılan dil `tr`.
- `useHotkey` tek API'de birleşti (upstream `allowInInputs`/`window`/Kiril `code` yedeği + `event`/`platform`, harflerde birebir Shift, dışa aktarılan yardımcılar).
- `ResultState.toneLabel` → `StateView.toneLabel`; `BottomSheetDraggable` kapat hedefi (`touch-hitbox`) → `DrawerContent variant="sheet"`.
- `SegmentedControl` `aria-labelledby` verildiğinde sözlükteki genel `aria-label`'ı eklemez.
- `NoticeStack` `z-50` → `z-sticky`; `LanguageSelectorTrigger` `size="default"` → `md`.
- tokens: textmanipulator light `chart4` `#CE8509` (WCAG 1.4.11 grafik kontrastı).
