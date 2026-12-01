---
"@wowsyler/ds-ui": minor
"@wowsyler/ds-tokens": patch
---

Tool-page building blocks for the textmanipulator.com frontend (Faz 1), plus follow-ups. All new components take their text from a required `labels` (or label) prop; there is no default language.

New in `@wowsyler/ds-ui`:

- `TextWorkspace`: labelled text area with an action bar (paste, upload, copy, clear, download) and a character/word/line counter strip (`countText` is exported). The editable textarea is uncontrolled, so text typed or pasted before hydration is kept and reported once through `onValueChange`. Upload and drag-and-drop accept files up to 5 MB that match `accept`. Read-only mode shows `value` (output pane).
- `SplitWorkspace`: two-pane workspace. Both panes are server-rendered; at ≥ md a resizable separator (pointer, keyboard, double-click resets to 50%), below md either tabs (`mobileLayout="tabs"`, default) or a stack (`mobileLayout="stack"`). Pane content is never remounted on viewport, tab or hydration changes. `tabLabels` / `handleLabel` are required at the type level.
- `OptionForm` / `OptionField`: schema-driven options form (`enum` → SegmentedControl or Select, `boolean` → Switch, `number` → NumberField with an optional "unlimited" Switch, `string` → Input or Textarea), with a "more" section (`primaryCount`). Fully controlled; `labels` and `idPrefix` are required.
- `OptionForm` / `OptionField`: new `locale?: string`, passed to every `NumberField`, so numbers are formatted in the page locale (without it `NumberField`'s `tr-TR` default applies).
- `NumberField`: new `incrementLabel` / `decrementLabel` (step button names; defaults stay `"Artır"` / `"Azalt"` for backward compatibility) and `aria-describedby`, forwarded to the inner input.
- `ResultState`: new `toneLabel?: string` for the screen-reader tone text (e.g. `"Error"`). Without it the existing Turkish mapping (`"Hata"`, `"Başarılı"` …) is kept.
- `FooterColumns`: new `gridClassName` (link grid) and `brandClassName` (logo/description cell), so consumers no longer need structural selectors such as `[&>div>div:first-child]`.
- `LanguageSelectorTrigger` (and `LanguageSelectorTriggerProps`): the `LanguageSelector` trigger button on its own (`label`, `code`, `variant`, `flag?`, `ariaLabel?`, plus button attributes and ref), for placeholders while a lazily loaded selector loads. `LanguageSelector` now renders through it; its trigger markup is unchanged, except that the button gets a `group/lang-trigger` class and the chevron rotates via `group-data-[state=open]/lang-trigger:rotate-180` instead of internal state.
- `NoticeStackProvider`: each notice's `render` runs inside its own error boundary.

Behavior changes:

- `TextWorkspace` `accept` is applied strictly: `text/*` files no longer bypass a narrower `accept` (with `accept=".csv"`, a `.txt` file goes to `onFileRejected`). The default `accept` contains `text/*`, so the default behavior does not change.
- `TextWorkspace` read-only mode never shows `paste`, `upload` or `clear`, even when listed in `actions`, and their handlers do nothing there.
- `TextWorkspace`: when `readOnly` switches back to `false`, the remounted textarea shows `defaultValue` and the counters are reset to it (they used to keep the old text). `onValueChange` is not called for this.
- `SplitWorkspace`: `pointercancel` and `lostpointercapture` end a separator drag, so a cancelled touch/pen drag no longer leaves the drag state stuck.
- `OptionField` number fields no longer clamp to `min` on every keystroke: typing `50` with `min: 10` emits `50` only (it used to emit `10` first). A below-`min` value is not emitted while typing; it is clamped to `min` when the field loses focus. Values above `max` are still clamped while typing.
- `OptionField`: the nullable "unlimited" Switch is now linked to the field description with `aria-describedby`.
- `NoticeStackProvider`: a notice whose `render` throws is hidden (treated as dismissed until it re-registers) and the next notice is shown, instead of the error crashing the tree. Dismissing a notice that is not shown never moves focus later (the focus-restore flag lasts at most one commit).

`@wowsyler/ds-tokens`:

- `css/themes.css` now contains only `@import`s. The `:root { --font-* }` fallbacks moved to the new `css/fonts-fallback.css`, which is the **first** import, so theme classes come after it and win. Before, the `:root` block came after the theme imports and, at the same specificity, overrode a theme's `--font-*` on `<html class="theme-…">`. Pages with a theme class on `<html>` now get the theme fonts there.
