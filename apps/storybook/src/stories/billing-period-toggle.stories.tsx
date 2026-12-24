import type { Meta, StoryObj } from "@storybook/react-vite";

import { BillingPeriodToggle } from "@wowsyler/ds-ui";

const meta: Meta<typeof BillingPeriodToggle> = {
  title: "Marketing/BillingPeriodToggle",
  component: BillingPeriodToggle,
};

export default meta;
type Story = StoryObj<typeof BillingPeriodToggle>;

export const Varsayilan: Story = {};

/** Yıllık seçenekte tasarruf rozeti. */
export const Tasarruf: Story = { args: { defaultValue: "yearly", savingsLabel: "2 ay bedava" } };
