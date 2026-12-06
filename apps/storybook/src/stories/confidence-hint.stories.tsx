import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { ConfidenceHint, Input, Label } from "@wowsyler/ds-ui";

const meta: Meta<typeof ConfidenceHint> = {
  title: "Composites/ConfidenceHint",
  component: ConfidenceHint,
};

export default meta;
type Story = StoryObj<typeof ConfidenceHint>;

/** Fisly fiş çıkarımı — alan bazında güven seviyeleri. */
export const Seviyeler: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ch-store">Mağaza</Label>
        <ConfidenceHint confidence={0.97} showWhenHigh>
          <Input id="ch-store" defaultValue="Migros" />
        </ConfidenceHint>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ch-date">Tarih</Label>
        <ConfidenceHint confidence={0.71} onVerify={() => {}}>
          <Input id="ch-date" defaultValue="12.11.2026" />
        </ConfidenceHint>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="ch-total">Toplam</Label>
        <ConfidenceHint confidence={0.38} onVerify={() => {}}>
          <Input id="ch-total" defaultValue="₺342,50" />
        </ConfidenceHint>
      </div>
    </div>
  ),
};

/** Doğrula → vurgu kalkar. */
export const Dogrulama: Story = {
  render: () => {
    const [verified, setVerified] = React.useState(false);
    return (
      <div className="flex max-w-sm flex-col gap-1.5">
        <Label htmlFor="ch-vat">KDV</Label>
        <ConfidenceHint confidence={0.42} verified={verified} onVerify={() => setVerified(true)}>
          <Input id="ch-vat" defaultValue="₺52,25" />
        </ConfidenceHint>
      </div>
    );
  },
};
