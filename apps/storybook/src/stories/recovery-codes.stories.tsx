import type { Meta, StoryObj } from "@storybook/react-vite";

import { RecoveryCodes } from "@wowsyler/ds-ui";

const meta: Meta<typeof RecoveryCodes> = {
  title: "Composites/RecoveryCodes",
  component: RecoveryCodes,
  args: {
    codes: ["a1b2-c3d4", "e5f6-g7h8", "j9k0-l1m2", "n3p4-q5r6", "s7t8-u9v0", "w1x2-y3z4", "b5c6-d7e8", "f9g0-h1j2"],
  },
  render: (args) => (
    <div className="max-w-md">
      <RecoveryCodes {...args} />
    </div>
  ),
};

export default meta;
type Story = StoryObj<typeof RecoveryCodes>;

export const Varsayilan: Story = {};

/** Kurulumun son adımı: kaydettiğini onaylamadan bitirilemez. */
export const KurulumSonu: Story = { args: { onDone: () => undefined } };
