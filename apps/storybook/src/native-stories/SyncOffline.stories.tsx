import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  HStack,
  OfflineBanner,
  QueueStatus,
  SyncBadge,
  VStack,
  type NetworkStatus,
  type QueueItem,
} from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/Sync ve çevrimdışı",
  component: QueueStatus,
  ...nativeMeta,
  args: { items: [] },
} satisfies Meta<typeof QueueStatus>;
export default meta;

export const CevrimdisiBandi: StoryObj<typeof meta> = {
  render: () => {
    const [status, setStatus] = React.useState<NetworkStatus>("offline");
    return (
      <VStack gap="md">
        <OfflineBanner status={status} onRetry={() => setStatus("reconnecting")} />
        <HStack gap="sm">
          {(["offline", "reconnecting", "online"] as const).map((s) => (
            <Button key={s} size="sm" variant={s === status ? "primary" : "outline"} title={s} onPress={() => setStatus(s)} />
          ))}
        </HStack>
      </VStack>
    );
  },
};

/** 0.5.3: `tone="neutral"` — sakin çevrimdışı şeridi (varsayılan warning); slim ile sekme çubuğu üstü. */
export const NotrCevrimdisiSeridi: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <OfflineBanner status="offline" tone="neutral" />
      <OfflineBanner status="offline" tone="neutral" variant="slim" onRetry={() => undefined} />
    </VStack>
  ),
};

export const EsitlemeRozeti: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="sm">
      <SyncBadge status="synced" />
      <SyncBadge status="syncing" />
      <SyncBadge status="pending" pendingCount={3} />
      <SyncBadge status="error" onRetry={() => undefined} />
    </VStack>
  ),
};

const initial: QueueItem[] = [
  { id: "1", label: "Migros fişi", description: "₺342,50", status: "syncing" },
  { id: "2", label: "A101 fişi", description: "₺89,90", status: "pending" },
  { id: "3", label: "Shell fişi", status: "error", error: "Sunucu yanıt vermedi" },
];

export const Kuyruk: StoryObj<typeof meta> = {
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

export const BosKuyruk: StoryObj<typeof meta> = {};
