import type { Meta, StoryObj } from "@storybook/react-vite";

import { ResendAction } from "@wowsyler/ds-ui";

const meta: Meta<typeof ResendAction> = {
  title: "Composites/ResendAction",
  component: ResendAction,
  args: { onResend: () => undefined },
};

export default meta;
type Story = StoryObj<typeof ResendAction>;

export const Varsayilan: Story = {};

/** Sunucu 429 döndü: `retryAfter` beklemeyi başlatır. */
export const SunucuSiniri: Story = {
  args: { onResend: async () => ({ error: "Çok fazla istek gönderildi.", retryAfter: 90 }) },
};

export const Bekliyor: Story = { args: { defaultCooldown: 30, variant: "link", size: "md" } };
