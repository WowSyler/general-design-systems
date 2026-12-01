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
  - `values: Record<string, unknown>`. The form is fully controlled.
  - `onValuesChange(next, changed)` is called with `{ ...values, [name]: value }` and the changed field's `name`.
  - `primaryCount?: number`. The first N fields are always shown; the rest sit under a "more" toggle. Default: all fields shown, no toggle.
  - `labels: { more, less, legend, increment, decrement }`. It is **required** and has **no default language**.
  - `idPrefix: string`. It is required and must be unique on the page. Control ids are `${idPrefix}-${name}`.
  - `ref` and other `div` props go to the root.
- `OptionField` renders a single spec: `spec`, `value`, `onValueChange(value)`, `idPrefix`, `labels: { increment, decrement }`. `ref` goes to the field wrapper.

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
- **Number range:** every emitted number is clamped to `min..max`, also while typing (typing `99` with `max: 10` emits `10`). An emptied number field emits nothing; only the nullable switch emits `null`.
- **Nullable number:** turning the switch on emits `null` and disables the `NumberField`. Turning it off emits the last number seen, or `min`.
- **More section:** the toggle is a `CollapsibleTrigger` with `aria-expanded` and an `aria-controls` that always points at an existing element. The section is always in the DOM (also in SSR) and uses the `hidden` attribute while closed.

## Accessibility
- The form is a `<fieldset>` with `<legend className="sr-only">{labels.legend}</legend>`.
- Every control is bound to its visible label with `htmlFor`, except `SegmentedControl`, which is a `role="group"` `div` and gets `aria-labelledby` instead (its built-in Turkish `aria-label` is removed).
- `description` is bound with `aria-describedby` (`${idPrefix}-${name}-desc`).
- `NumberField` step buttons are named by `labels.increment` / `labels.decrement`.

## Styling
- Semantic tokens only. Layout is mobile first: one column, two from `sm`, three from `lg`. Each field stacks its label above the control; boolean fields put the label and switch on one row.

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
  values={options}
  onValuesChange={(next) => setOptions(next)}
  primaryCount={2}
  labels={{ more: t("more"), less: t("less"), legend: t("options"),
            increment: t("increment"), decrement: t("decrement") }}
/>
```

## Known limits
- `NumberField` formats with its default `locale` (`tr-TR`) when not focused; `OptionField` does not pass a locale through yet.
