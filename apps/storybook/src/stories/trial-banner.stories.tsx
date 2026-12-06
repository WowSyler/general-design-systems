import type { Meta, StoryObj } from "@storybook/react-vite";

import { TrialBanner } from "@wowsyler/ds-ui";

const meta: Meta<typeof TrialBanner> = {
  title: "Composites/TrialBanner",
  component: TrialBanner,
  args: { onCtaClick: () => {} },
};

export default meta;
type Story = StoryObj<typeof TrialBanner>;

export const OnGun: Story = { args: { daysLeft: 10 } };

/** Ton süre azaldıkça yükselir. */
export const TonYukselmesi: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <TrialBanner {...args} daysLeft={10} />
      <TrialBanner {...args} daysLeft={3} />
      <TrialBanner {...args} daysLeft={1} />
      <TrialBanner {...args} daysLeft={0.3} />
      <TrialBanner {...args} daysLeft={0} ctaLabel="Abone ol" />
    </div>
  ),
};

export const Callout: Story = {
  args: { daysLeft: 2, appearance: "callout", description: "Pro özelliklere erişimin sürmesi için planını seç.", dismissible: true },
};
