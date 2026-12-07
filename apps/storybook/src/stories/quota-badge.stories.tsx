import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sparkles } from "lucide-react";

import { QuotaBadge } from "@wowsyler/ds-ui";

const meta: Meta<typeof QuotaBadge> = {
  title: "Composites/QuotaBadge",
  component: QuotaBadge,
  args: { used: 3, limit: 5 },
};

export default meta;
type Story = StoryObj<typeof QuotaBadge>;

export const Varsayilan: Story = {};

/** Eşikler: >%80 uyarı, %100 yıkıcı (Meter USAGE_THRESHOLDS). */
export const Esikler: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <QuotaBadge used={2} limit={10} label="AI" icon={<Sparkles />} />
      <QuotaBadge used={8} limit={10} label="AI" icon={<Sparkles />} />
      <QuotaBadge used={9} limit={10} label="AI" icon={<Sparkles />} />
      <QuotaBadge used={10} limit={10} label="AI" icon={<Sparkles />} />
      <QuotaBadge used={4} limit={5} size="md" tone="primary" label="Stilist" />
    </div>
  ),
};

/** 0.5.3: `escalate={false}` — kullanım dolsa da verilen ton (bilgi amaçlı sayaç); "doldu" eki okunmaya devam eder. */
export const SabitTon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <QuotaBadge used={9} limit={10} label="Taslak" escalate={false} />
      <QuotaBadge used={10} limit={10} label="Taslak" escalate={false} tone="info" />
      <QuotaBadge used={10} limit={10} label="Taslak" />
    </div>
  ),
};
