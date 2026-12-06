import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { QueueStatus, type QueueItem } from "@wowsyler/ds-ui";

const meta: Meta<typeof QueueStatus> = {
  title: "Composites/QueueStatus",
  component: QueueStatus,
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof QueueStatus>;

const initial: QueueItem[] = [
  { id: "1", label: "Migros fişi", description: "₺342,50 · 12 Kas", status: "syncing" },
  { id: "2", label: "A101 fişi", description: "₺89,90 · 12 Kas", status: "pending" },
  { id: "3", label: "Shell fişi", description: "₺1.250 · 11 Kas", status: "error", error: "Sunucu yanıt vermedi" },
];

export const Kuyruk: Story = {
  render: () => {
    const [items, setItems] = React.useState(initial);
    return (
      <QueueStatus
        items={items}
        onRetry={(id) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, status: "syncing" } : x)))}
        onDiscard={(id) => setItems((xs) => xs.filter((x) => x.id !== id))}
        onRetryAll={() => setItems((xs) => xs.map((x) => (x.status === "error" ? { ...x, status: "syncing" } : x)))}
      />
    );
  },
};

export const Bos: Story = { args: { items: [] } };
