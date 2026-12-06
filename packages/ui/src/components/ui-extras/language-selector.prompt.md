# LanguageSelector

DropdownMenu-based UI language / region picker. Trigger shows a Globe icon and the short code (`compact`) or flag + native name + code (`full`).

## When to use
- Switching the interface language in a header, settings page or footer.
- Not for picking arbitrary values (use Select / Combobox).

## Props
- `languages?: LanguageSelectorOption[]` - defaults to `languageSelectorPresets`.
  - `value: string` - unique code (`"de"`).
  - `flag: string` - emoji, rendered `aria-hidden`.
  - `name: string` - the language's name **in the current UI language** (what the viewer reads). Shown as the **primary (top) line** in the menu and used in the default trigger `aria-label`. English UI: `"German"`; Turkish UI: `"Almanca"`.
  - `nativeName: string` - the language's name **in that language itself** (endonym), independent of the UI language: `"Deutsch"`, `"Türkçe"`, `"中文"`. Shown as the **subtitle (muted) line** in the menu and as the text of the `full` trigger.
  - `code?: string` - short code on the trigger and in the row; defaults to `value.toUpperCase()`.
- `value? / defaultValue? / onValueChange?` - controlled or uncontrolled selection.
- `variant?: "compact" | "full"` - default `compact`.
- `label?: string` - menu heading and prefix of the default trigger label. Default from the DS dictionary `m.languageSelector.label` (tr "Dil seçin", en "Select language" via `DsLocaleProvider`).
- `triggerAriaLabel?: string | ((selected: LanguageSelectorOption) => string)` - trigger `aria-label`. The function is only called when a language is selected (otherwise `label` is used). Default: `compact` → `"{label}: {name} ({code})"`, `full` → `"{label}: {nativeName} {code}"`. A custom label **must contain the visible trigger text** (WCAG 2.5.3 / axe `label-content-name-mismatch`): the code for `compact`, native name + code for `full`.
- `align?`, `defaultOpen?`, `disabled?`, `className?` (trigger), `contentClassName?`. Ref points to the trigger button.

## LanguageSelectorTrigger
The selector's trigger button on its own (no dropdown code), with the same Button variant, classes, content and ARIA. `LanguageSelector` renders through it. Use it to show the trigger before a lazily loaded selector (e.g. a placeholder while the menu chunk loads), so the markup is not copied.
- `label: string` - the language name. Visible in `full` (LanguageSelector passes `nativeName`); in `compact` it is only used in the default `aria-label` (LanguageSelector passes `name`).
- `code: string` - visible short code.
- `variant?: "compact" | "full"` - default `compact`. Not passed to Button.
- `flag?: string` - emoji before the name in `full`, `aria-hidden`.
- `ariaLabel?: string` - accessible name; must contain the visible text (WCAG 2.5.3). Default: `compact` → `"{label} ({code})"`, `full` → `"{label} {code}"`.
- Other button attributes (`aria-haspopup`, `aria-expanded`, `data-state`, event handlers, `disabled`, `className`) and the ref go to the `<button>`; `type` defaults to `"button"`. The chevron rotates when `data-state="open"` is set (Radix sets it on the real trigger).

```tsx
<LanguageSelectorTrigger label={t("languageNames.de")} code="DE"
  ariaLabel={t("languageCurrent", { language: t("languageNames.de"), code: "DE" })}
  aria-haspopup="menu" aria-expanded={false} data-state="closed" onPointerDown={open} />
```

## Example
```tsx
<LanguageSelector
  languages={[
    { value: "en", flag: "🇬🇧", name: t("lang.en"), nativeName: "English", code: "EN" },
    { value: "de", flag: "🇩🇪", name: t("lang.de"), nativeName: "Deutsch", code: "DE" },
  ]}
  value={locale}
  onValueChange={setLocale}
  label={t("language")}
  triggerAriaLabel={(lang) => t("languageCurrent", { language: lang.name, code: lang.code })}
/>
```
