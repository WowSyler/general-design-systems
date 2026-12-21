# OptionForm / OptionField

A schema-driven options form. Each option is described by an `OptionFieldSpec`, and the form picks the control. It is built for text-tool pages: the consumer maps a tool's option schema to specs, and the form reports every change.

## When to use
- Use it for a tool's settings panel, where the fields come from data rather than hand-written JSX.
- Do not use it for forms with submit, validation messages or async state (use `Form` / `FormField`).

## API
- `OptionFieldSpec` is a discriminated union on `type`. Every spec has `name`, `label` and an optional `description`.
  - `enum`: `choices: { value, label }[]`, `control?: "auto" | "segmented" | "select"` (default `"auto"`).
  - `boolean`.
  - `number`: `min`, `max`, `step?`. With `nullable: true`, `nullLabel` is **required**; without it, `nullLabel` is not allowed.
  - `string`: `maxLength` (**required**), `placeholder?`, `multiline?`.
- `OptionForm` props:
  - `fields: OptionFieldSpec[]`. Apply any visibility filter before passing them.
  - `value?: Record<string, unknown>` (controlled) or `defaultValue?: Record<string, unknown>` (uncontrolled, default `{}`). DS API contract v2; renamed from 0.3.0's `values` / `onValuesChange` (no alias).
  - `onValueChange?(next, changed)` is called with `{ ...value, [name]: fieldValue }` and the changed field's `name`.
  - `primaryCount?: number`. The first N fields are always shown; the rest sit under a "more" toggle. Default: all fields shown, no toggle.
  - `labels?: Partial<{ more, less, legend, increment, decrement }>`. Optional overrides; missing keys come from the DS dictionary (`m.optionForm.*`, `m.quantity.*`; tr default, en via `DsLocaleProvider`).
  - `idPrefix: string`. It is required and must be unique on the page. Control ids are `${idPrefix}-${name}`.
  - `locale?: string`. Intl locale for number fields (e.g. the page locale `"en-US"`), passed to every `NumberField`. Without it `NumberField`'s default `"tr-TR"` applies.
  - `ref` and other `div` props go to the root.
- `OptionField` renders a single spec: `spec`, `value`, `onValueChange(value)`, `idPrefix`, `labels?: Partial<{ increment, decrement }>`, `locale?`. `ref` goes to the field wrapper.

## Control mapping
| Spec | Control |
|---|---|
| `enum`, `auto`, ≤ 3 choices | `SegmentedControl` |
| `enum`, `auto`, > 3 choices | `Select` |
| `enum`, `control: "segmented"` / `"select"` | forced |
| `boolean` | `Switch` |
| `number` | `NumberField` (+ a `Switch` labelled `nullLabel` when `nullable`) |
| `string` | `Input`, or `Textarea` when `multiline` |

## Behaviour
- **Value coercion:** `enum` and `string` read a string (else `""`), `boolean` reads `=== true`, `number` reads a finite number (else empty).
- **Number range:** every emitted number is within `min..max`.
  - Above `max` is clamped while typing (typing `99` with `max: 10` emits `10`).
  - Below `min` is **not emitted while typing**, so typing `50` with `min: 10` emits only `50` (never `10` for the first keystroke). If the field is left (blur) with a below-`min` value, `min` is emitted then.
  - An emptied number field emits nothing; only the nullable switch emits `null`.
- **Descriptions:** `description` is linked with `aria-describedby` to the control, and for a nullable number also to the `nullLabel` switch.
- **Nullable number:** turning the switch on emits `null` and disables the `NumberField`. Turning it off emits the last number seen, or `min`.
- **More section:** the toggle is a `CollapsibleTrigger` with `aria-expanded` and an `aria-controls` that always points at an existing element. The section is always in the DOM (also in SSR) and uses the `hidden` attribute while closed.

## Accessibility
- The form is a `<fieldset>` with `<legend className="sr-only">{labels.legend}</legend>`.
- Every control is bound to its visible label with `htmlFor`, except `SegmentedControl`, which is a `role="radiogroup"` `div` (radio items, roving tabindex) and gets `aria-labelledby` instead (its dictionary `aria-label` is not added when `aria-labelledby` is present).
- `description` is bound with `aria-describedby` (`${idPrefix}-${name}-desc`).
- `NumberField` step buttons are named by `labels.increment` / `labels.decrement` (dictionary fallback `m.quantity`).

## Styling
- Semantic tokens only. Columns follow the form's own width, not the viewport: at most three, each at least 16rem, so a form in a narrow panel never overflows. Each field stacks its label above the control; boolean fields put the label and switch on one row.

## Example
```tsx
<OptionForm
  idPrefix="lineSorter"
  fields={[
    { name: "order", type: "enum", label: t("order"), choices: [
      { value: "ascending", label: t("asc") }, { value: "descending", label: t("desc") } ] },
    { name: "caseSensitive", type: "boolean", label: t("caseSensitive") },
    { name: "ignorePrefix", type: "string", label: t("ignorePrefix"), maxLength: 50 },
  ]}
  value={options}
  onValueChange={(next) => setOptions(next)}
  primaryCount={2}
  labels={{ more: t("more"), less: t("less"), legend: t("options"),
            increment: t("increment"), decrement: t("decrement") }}
/>
```

## Known limits
- Without `locale`, `NumberField` formats with its default `tr-TR` when not focused. Pass the page locale.
