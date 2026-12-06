import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, LockedOverlay } from "@wowsyler/ds-ui";

const meta: Meta<typeof LockedOverlay> = {
  title: "Composites/LockedOverlay",
  component: LockedOverlay,
};

export default meta;
type Story = StoryObj<typeof LockedOverlay>;

const Content = () => (
  <div className="flex flex-col gap-2 rounded-lg border p-4">
    <p className="font-semibold">Detaylı cilt raporu</p>
    <p className="text-sm text-muted-foreground">Nem: %42 · Gözenek: orta · Leke: düşük</p>
    <Button size="sm" variant="outline">Raporu indir</Button>
  </div>
);

export const Kilitli: Story = {
  render: () => (
    <div className="max-w-md">
      <LockedOverlay title="Pro özellik" description="Detaylı rapor NovaDermIQ Pro ile açılır." onUnlock={() => {}} ctaLabel="Pro'ya geç">
        <Content />
      </LockedOverlay>
    </div>
  ),
};

export const AcKapa: Story = {
  render: () => {
    const [locked, setLocked] = React.useState(true);
    return (
      <div className="flex max-w-md flex-col gap-3">
        <LockedOverlay locked={locked} blur="sm" onUnlock={() => setLocked(false)}>
          <Content />
        </LockedOverlay>
        {!locked ? <Button size="sm" variant="ghost" onClick={() => setLocked(true)}>Tekrar kilitle</Button> : null}
      </div>
    );
  },
};
