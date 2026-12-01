---
"@wowsyler/ds-ui": minor
"@wowsyler/ds-tokens": patch
---

Tool-page building blocks for the textmanipulator.com frontend (Faz 1), plus follow-ups. All new components take their text from a required `labels` (or label) prop; there is no default language.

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
