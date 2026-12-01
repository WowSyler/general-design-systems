import type { Meta, StoryObj } from "@storybook/react-vite";

import { SplitWorkspace, TextWorkspace, type TextWorkspaceLabels } from "@wowsyler/ds-ui";

const labels: TextWorkspaceLabels = {
  paste: "Paste",
  upload: "Upload",
  copy: "Copy",
  copied: "Copied",
  clear: "Clear",
  download: "Download",
  characters: (n) => `${n.toLocaleString("en")} characters`,
  words: (n) => `${n.toLocaleString("en")} words`,
  lines: (n) => `${n.toLocaleString("en")} lines`,
};

const mobile375 = {
  viewport: {
    options: { mobile375: { name: "Mobil 375", styles: { width: "375px", height: "812px" } } },
  },
};

function panels({ id }: { id: string }) {
  return {
    first: <TextWorkspace label="Input" textareaId={`${id}-in`} labels={labels} defaultValue={"b\na\nc"} />,
    second: (
      <TextWorkspace label="Output" textareaId={`${id}-out`} labels={labels} readOnly value={"a\nb\nc"} />
    ),
  };
}

const meta: Meta<typeof SplitWorkspace> = {
  title: "Layout/SplitWorkspace",
  component: SplitWorkspace,
  parameters: { layout: "padded" },
  globals: { theme: "textmanipulator", mode: "light" },
};

export default meta;
type Story = StoryObj<typeof SplitWorkspace>;

/** Varsayılan: < md sekmeler, ≥ md iki sütun + yeniden boyutlandırma kolu. */
export const Tabs: Story = {
  render: () => (
    <SplitWorkspace
      {...panels({ id: "sw-tabs" })}
      tabLabels={{ first: "Input", second: "Output" }}
      handleLabel="Resize panels"
    />
  ),
};

/** Araç sayfası düzeni: < md alt alta (saf CSS). */
export const Stack: Story = {
  render: () => <SplitWorkspace {...panels({ id: "sw-stack" })} mobileLayout="stack" handleLabel="Resize panels" />,
};

/** Kolsuz: sabit iki eşit sütun. */
export const NotResizable: Story = {
  render: () => <SplitWorkspace {...panels({ id: "sw-fixed" })} mobileLayout="stack" resizable={false} />,
};

export const Dark: Story = {
  ...Tabs,
  globals: { theme: "textmanipulator", mode: "dark" },
};

export const Mobile375Tabs: Story = {
  ...Tabs,
  parameters: mobile375,
  globals: { theme: "textmanipulator", mode: "light", viewport: { value: "mobile375", isRotated: false } },
};

export const Mobile375Stack: Story = {
  ...Stack,
  parameters: mobile375,
  globals: { theme: "textmanipulator", mode: "light", viewport: { value: "mobile375", isRotated: false } },
};
