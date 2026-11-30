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
- `label?: string` - menu heading and prefix of the default trigger label. Default `"Dil secin"`; pass a localized string.
- `triggerAriaLabel?: string | ((selected: LanguageSelectorOption) => string)` - trigger `aria-label`. The function is only called when a language is selected (otherwise `label` is used). Default: `compact` → `"{label}: {name} ({code})"`, `full` → `"{label}: {nativeName} {code}"`. A custom label **must contain the visible trigger text** (WCAG 2.5.3 / axe `label-content-name-mismatch`): the code for `compact`, native name + code for `full`.
- `align?`, `defaultOpen?`, `disabled?`, `className?` (trigger), `contentClassName?`. Ref points to the trigger button.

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
