# @wowsyler/ds-ui

## 0.3.0

### Minor Changes

- 51680eb: DiffViewer: optional `labels` prop (added, removed, unchanged, unified, split, summary with `{additions}`/`{deletions}` placeholders; missing keys fall back to the current Turkish text) and `fileName` is now optional. The view badge uses `text-xs` instead of `text-[10px]`.

### Patch Changes

- @wowsyler/ds-tokens@0.3.0

## 0.2.1

### Patch Changes

- Updated dependencies [d6aea62]
  - @wowsyler/ds-tokens@0.2.1

## 0.2.0

### Minor Changes

- 8fdfb23: İlk yayın (GitHub Packages).

  - **@wowsyler/ds-ui-native:** bileşen seti genişletildi (form, geri bildirim, yapı, alan
    bileşenleri, `./charts` giriş noktası), tablet/responsive hook'ları, RTL ve
    erişilebilirlik iyileştirmeleri; `dist/` derlemesi. Tüm dokunulabilir öğeler
    gerçek ≥44pt dokunma kutusuna sahip (`hitSlop` yerine). **Davranış değişikliği:**
    `Button` ve `IconButton`'da `style` artık dış dokunma kutusuna uygulanır; görsel
    yüzey stili için `IconButton`'da `contentStyle` kullanın. `ListRow`'a
    `switchValue`/`onSwitchChange` eklendi.
  - **@wowsyler/ds-ui:** RTL desteği (`DsThemeProvider` `dir`/`defaultDir`, mantıksal
    utility'ler), dokunmatik cihazlarda ≥44px dokunma hedefleri, mobil taşma
    düzeltmeleri; dosya başına ESM çıktısı ve korunan `"use client"`
    direktifleri (Next.js App Router), `@wowsyler/ds-ui/tailwind-preset`.
  - **@wowsyler/ds-tokens:** WCAG AA kontrastı için destructive/success/warning/info,
    dark primary, mutedForeground ve GlowScan odak halkası tonları koyulaştırıldı.
    `pointer-coarse` / `pointer-fine` / `hover-none` variant'ları,
    `touch-hitbox` utility'si, `fonts.css` dışa aktarımı.
  - Test altyapısı: token kontrast/sözleşme testleri, bileşen davranış testleri,
    tüm story'ler için render + axe erişilebilirlik denetimi, tüketici smoke testi.

- 0aef64e: Add the `textmanipulator` theme (tokens) and new `@wowsyler/ds-ui` pieces for the textmanipulator.com frontend: `useHotkey` hook, `MegaMenu` and `NoticeStack` components.

  Localizable / accessible labels for multi-locale consumers (`@wowsyler/ds-ui`):

  - `LanguageSelector`: new `triggerAriaLabel?: string | ((selected) => string)`. The default trigger label is now `"{label}: {name} ({code})"` (`compact`) or `"{label}: {nativeName} {code}"` (`full`), so it contains the visible text (WCAG 2.5.3) and follows `label` instead of a hardcoded Turkish "Dil: …". `name` / `nativeName` semantics are documented (UI-language name vs endonym).
  - `UserAccountMenu`: new `triggerAriaLabel`, `signOutShortcut`, `profileLabel`, `settingsLabel`, `themeLabel`, `shortcutsLabel`. **Behavior change:** the sign-out row no longer shows a ⇧⌘Q shortcut by default (pass `signOutShortcut={["⇧", "⌘", "Q"]}` to restore it). The `full` trigger no longer sets an `aria-label` by default (its name comes from the visible name + e-mail), and the trigger avatar is `aria-hidden`.
  - `SheetContent` / `DialogContent`: new `closeLabel?: string` (default `"Close"`) for the screen-reader text of the close button; `SheetContentProps` and `DialogContentProps` are exported.
  - `MegaMenu`: `footer` can be a render function `({ close, link }) => ReactNode`; `link()` renders through `renderLink`, joins arrow-key navigation (`data-mega-link`) and closes the menu. The footer is now an arrow-key section. Trigger and links get `pointer-coarse:min-h-11` (the trigger is `min-h-9` on fine pointers instead of `min-h-11` below `sm`).

  Accessible target size for close buttons (`@wowsyler/ds-ui`, WCAG 2.2 SC 2.5.8):

  - `SheetContent` / `DialogContent`: the X close button is now 24x24 (`size-6`, 44x44 with `pointer-coarse:size-11`) with a centered 16px icon, adjusted offsets (icon does not move) and a `focus-visible` ring (was ~16px with `focus:` ring).
  - `ResponsiveDialogContent`: new `closeLabel?: string`, forwarded to `DialogContent` on desktop and not passed to the mobile `Drawer`.
  - `BottomSheetDraggable` and `LightboxViewer` close buttons get `touch-hitbox` (44x44 on coarse pointers).

  Theme border colour and keyboard layouts:

  - `@wowsyler/ds-tokens` Tailwind preset: `borderColor.DEFAULT` is now `hsl(var(--border))`. A bare `border` (and Tailwind preflight's `*` border colour) follows the theme, also in dark mode, instead of Tailwind's gray-200 (`#e5e7eb`). Consumers that relied on gray-200 for bare borders will see the theme border colour.
  - `useHotkey` (`@wowsyler/ds-ui`): letter combos also match the physical key (`e.code`, e.g. `KeyK`) when `e.key` is not a Latin letter, so `mod+k` works on Cyrillic and other non-Latin layouts. On Latin layouts (AZERTY, QWERTZ) the typed letter still decides.

- dfb9564: Tool-page building blocks for the textmanipulator.com frontend (Faz 1), plus follow-ups. All new components take their text from a required `labels` (or label) prop; there is no default language.

  New in `@wowsyler/ds-ui`:

  - `TextWorkspace`: labelled text area with an action bar (paste, upload, copy, clear, download) and a character/word/line counter strip (`countText` is exported).
    - The editable textarea is uncontrolled, so text typed or pasted before hydration is kept and reported once through `onValueChange`.
    - Upload and drag-and-drop accept files up to 5 MB that match `accept`, which is applied strictly: `text/*` files are accepted only when `accept` lists `text/*` (the default does), so with `accept=".csv"` a `.txt` goes to `onFileRejected`.
    - Read-only mode shows `value` (output pane) and never shows `paste`, `upload` or `clear`, even when listed in `actions`.
    - When `readOnly` switches back to `false`, the textarea is remounted with `defaultValue` and the counters follow it; `onValueChange` is not called for that.
  - `SplitWorkspace`: two-pane workspace. Both panes are server-rendered; at ≥ md a resizable separator (pointer, keyboard, double-click resets to 50%), below md either tabs (`mobileLayout="tabs"`, default) or a stack (`mobileLayout="stack"`). Pane content is never remounted on viewport, tab or hydration changes. `pointercancel` / `lostpointercapture` end a drag. `tabLabels` / `handleLabel` are required at the type level.
  - `OptionForm` / `OptionField`: schema-driven options form (`enum` → SegmentedControl or Select, `boolean` → Switch, `number` → NumberField with an optional "unlimited" Switch, `string` → Input or Textarea), with a "more" section (`primaryCount`). Fully controlled; `labels` and `idPrefix` are required.
    - `locale?: string` is passed to every `NumberField`, so numbers are formatted in the page locale (without it `NumberField`'s `tr-TR` default applies).
    - Emitted numbers are always within `min..max`. Above `max` is clamped while typing; below `min` is not emitted while typing (typing `50` with `min: 10` emits only `50`) and is clamped to `min` when the field loses focus.
    - `description` is linked with `aria-describedby` to the control and, for nullable numbers, to the "unlimited" Switch.
  - `NumberField`: new `incrementLabel` / `decrementLabel` (step button names; defaults stay `"Artır"` / `"Azalt"` for backward compatibility) and `aria-describedby`, forwarded to the inner input.
  - `ResultState`: new `toneLabel?: string` for the screen-reader tone text (e.g. `"Error"`). Without it the existing Turkish mapping (`"Hata"`, `"Başarılı"` …) is kept.
  - `FooterColumns`: new `gridClassName` (link grid) and `brandClassName` (logo/description cell), so consumers no longer need structural selectors such as `[&>div>div:first-child]`.
  - `LanguageSelectorTrigger` (and `LanguageSelectorTriggerProps`): the `LanguageSelector` trigger button on its own (`label`, `code`, `variant`, `flag?`, `ariaLabel?`, plus button attributes and ref), for placeholders while a lazily loaded selector loads. It lives in its own module (`ui-extras/language-selector-trigger`) that does not import DropdownMenu, so importing only the trigger keeps Radix DropdownMenu out of the consumer bundle.

  Behavior changes in existing components:

  - `LanguageSelector` renders its trigger through `LanguageSelectorTrigger`. The markup is the same, except that the button gets a `group/lang-trigger` class and the chevron rotates via `group-data-[state=open]/lang-trigger:rotate-180` instead of internal state. A `full` selector with an empty language list now shows the `full` layout (label + `--`) instead of the compact one.
  - `NoticeStackProvider`: each notice's `render` runs inside its own error boundary. A notice that throws is hidden (treated as dismissed until it re-registers) and the next notice is shown, instead of the error crashing the tree. Dismissing a notice that is not shown never moves focus later (the focus-restore flag lasts at most one commit).

  `@wowsyler/ds-tokens`:

  - `css/themes.css` now contains only `@import`s. The `:root { --font-* }` fallbacks moved to the new `css/fonts-fallback.css`, which is the **first** import, so theme classes come after it and win. Before, the `:root` block came after the theme imports and, at the same specificity, overrode a theme's `--font-*` on `<html class="theme-…">`. Pages with a theme class on `<html>` now get the theme fonts there.

### Patch Changes

- Updated dependencies [8fdfb23]
- Updated dependencies [0aef64e]
- Updated dependencies [dfb9564]
  - @wowsyler/ds-tokens@0.2.0
