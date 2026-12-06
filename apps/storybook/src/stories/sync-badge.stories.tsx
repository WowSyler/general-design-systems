import type { Meta, StoryObj } from "@storybook/react-vite";

import { SyncBadge } from "@wowsyler/ds-ui";

const meta: Meta<typeof SyncBadge> = {
  title: "Composites/SyncBadge",
  component: SyncBadge,
  args: { status: "synced" },
};

export default meta;
type Story = StoryObj<typeof SyncBadge>;

export const Eslendi: Story = {};

export const Durumlar: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <SyncBadge status="synced" />
      <SyncBadge status="syncing" />
      <SyncBadge status="pending" pendingCount={3} />
      <SyncBadge status="error" onRetry={() => {}} />
      <SyncBadge status="pending" size="md" />
    </div>
  ),
};
