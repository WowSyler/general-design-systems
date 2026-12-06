import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, OfflineBanner, type NetworkStatus } from "@wowsyler/ds-ui";

const meta: Meta<typeof OfflineBanner> = {
  title: "Composites/OfflineBanner",
  component: OfflineBanner,
};

export default meta;
type Story = StoryObj<typeof OfflineBanner>;

export const Cevrimdisi: Story = { args: { status: "offline", onRetry: () => {} } };
export const YenidenBaglaniyor: Story = { args: { status: "reconnecting" } };

/** Durumlar arasında geçiş; çevrimiçine dönünce 3 sn sonra gizlenir. */
export const Gecis: Story = {
  render: () => {
    const [status, setStatus] = React.useState<NetworkStatus>("offline");
    return (
      <div className="flex flex-col gap-3">
        <OfflineBanner status={status} onRetry={() => setStatus("reconnecting")} />
        <div className="flex gap-2">
          {(["offline", "reconnecting", "online"] as const).map((s) => (
            <Button key={s} size="sm" variant={s === status ? "default" : "outline"} onClick={() => setStatus(s)}>
              {s}
            </Button>
          ))}
        </div>
      </div>
    );
  },
};
