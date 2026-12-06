import type { Meta, StoryObj } from "@storybook/react-vite";

import { AiBadge } from "@wowsyler/ds-ui";

const meta: Meta<typeof AiBadge> = {
  title: "Composites/AiBadge",
  component: AiBadge,
};

export default meta;
type Story = StoryObj<typeof AiBadge>;

export const Subtle: Story = {};

export const Varyantlar: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <AiBadge />
      <AiBadge size="md" />
      <AiBadge variant="solid" />
      <AiBadge variant="solid" size="md" />
      <AiBadge hideIcon label="AI önerisi" size="md" />
    </div>
  ),
};
