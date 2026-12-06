import type { Meta, StoryObj } from "@storybook/react-vite";

import { Truncate } from "@wowsyler/ds-ui";

const meta: Meta<typeof Truncate> = {
  title: "Primitives/Truncate",
  component: Truncate,
  args: { children: "2026-temmuz-migros-sanal-market-fisi-taranmis-kopya.pdf" },
};

export default meta;
type Story = StoryObj<typeof Truncate>;

export const SondanKirpma: Story = {
  name: "Sondan kırpma",
  render: (args) => (
    <div className="w-56 rounded-md border border-border p-2 text-sm">
      <Truncate {...args} />
    </div>
  ),
};

/** Fisly dosya adları — uzantı her zaman görünür. */
export const OrtadanKirpma: Story = {
  name: "Ortadan kırpma (dosya adı)",
  render: (args) => (
    <div className="w-56 rounded-md border border-border p-2 text-sm">
      <Truncate {...args} position="middle" />
    </div>
  ),
};

/** DeployLens commit hash'i — son 6 karakter sabit, tam metin Tooltip'te. */
export const HashTooltip: Story = {
  name: "Hash + Tooltip",
  render: () => (
    <div className="w-32 font-mono text-xs">
      <Truncate position="middle" tailLength={6} tooltip>
        8f3c2a1e9b7d6f5a4c3b2a190817e6d5c4b3a291
      </Truncate>
    </div>
  ),
};
