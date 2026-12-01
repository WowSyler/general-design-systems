import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { OptionForm, type OptionFieldSpec, type OptionFormProps } from "@wowsyler/ds-ui";

const labels: OptionFormProps["labels"] = {
  more: "More options",
  less: "Fewer options",
  legend: "Line sorter options",
  increment: "Increase",
  decrement: "Decrease",
};

/** lineSorter benzeri 6 alan. */
const lineSorterFields: OptionFieldSpec[] = [
  {
    name: "order",
    type: "enum",
    label: "Order",
    choices: [
      { value: "ascending", label: "A → Z" },
      { value: "descending", label: "Z → A" },
    ],
  },
  {
    name: "sortType",
    type: "enum",
    label: "Sort by",
    choices: [
      { value: "alphabetical", label: "Alphabet" },
      { value: "numerical", label: "Number" },
      { value: "length", label: "Length" },
    ],
  },
  { name: "caseSensitive", type: "boolean", label: "Case sensitive", description: "Treat “A” and “a” as different." },
  { name: "groupBlankLines", type: "boolean", label: "Group blank lines" },
  {
    name: "ignorePrefix",
    type: "string",
    label: "Ignore prefix",
    description: "Lines starting with this text are compared without it.",
    placeholder: "e.g. #",
    maxLength: 50,
  },
  {
    name: "locale",
    type: "enum",
    label: "Sort language",
    choices: [
      { value: "en-US", label: "English" },
      { value: "tr-TR", label: "Turkish" },
      { value: "de-DE", label: "German" },
      { value: "fr-FR", label: "French" },
    ],
  },
];

const lineSorterValues: Record<string, unknown> = {
  order: "ascending",
  sortType: "alphabetical",
  caseSensitive: false,
  groupBlankLines: false,
  ignorePrefix: "",
  locale: "en-US",
};

const numberFields: OptionFieldSpec[] = [
  { name: "width", type: "number", label: "Line width", description: "Characters per line.", min: 10, max: 200, step: 5 },
  {
    name: "maxLines",
    type: "number",
    label: "Maximum lines",
    min: 1,
    max: 1000,
    nullable: true,
    nullLabel: "Unlimited",
  },
  { name: "separator", type: "string", label: "Separator", maxLength: 500, multiline: true, placeholder: "One per line" },
];

function Controlled({ fields, initial, primaryCount }: {
  fields: OptionFieldSpec[];
  initial: Record<string, unknown>;
  primaryCount?: number;
}) {
  const [values, setValues] = React.useState(initial);
  return (
    <div className="max-w-4xl space-y-4">
      <OptionForm
        idPrefix="story"
        fields={fields}
        values={values}
        onValuesChange={(next) => setValues(next)}
        primaryCount={primaryCount}
        labels={labels}
      />
      <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs text-muted-foreground">
        {JSON.stringify(values, null, 2)}
      </pre>
    </div>
  );
}

const mobile375 = {
  viewport: {
    options: { mobile375: { name: "Mobil 375", styles: { width: "375px", height: "812px" } } },
  },
};

const meta: Meta<typeof OptionForm> = {
  title: "Composite/OptionForm",
  component: OptionForm,
  parameters: { layout: "padded" },
  globals: { theme: "textmanipulator", mode: "light" },
};

export default meta;
type Story = StoryObj<typeof OptionForm>;

/** lineSorter: ilk 4 alan görünür, kalan 2 "More options" altında. */
export const LineSorter: Story = {
  render: () => <Controlled fields={lineSorterFields} initial={lineSorterValues} primaryCount={4} />,
};

/** Tüm alanlar görünür (primaryCount yok). */
export const AllVisible: Story = {
  render: () => <Controlled fields={lineSorterFields} initial={lineSorterValues} />,
};

/** Sayı, nullable sayı ("Unlimited") ve çok satırlı metin. */
export const NumbersAndText: Story = {
  render: () => <Controlled fields={numberFields} initial={{ width: 80, maxLines: null, separator: "" }} />,
};

export const Dark: Story = {
  ...LineSorter,
  globals: { theme: "textmanipulator", mode: "dark" },
};

export const Mobile375: Story = {
  ...LineSorter,
  parameters: mobile375,
  globals: { theme: "textmanipulator", mode: "light", viewport: { value: "mobile375", isRotated: false } },
};

export const Mobile375Dark: Story = {
  ...NumbersAndText,
  parameters: mobile375,
  globals: { theme: "textmanipulator", mode: "dark", viewport: { value: "mobile375", isRotated: false } },
};
