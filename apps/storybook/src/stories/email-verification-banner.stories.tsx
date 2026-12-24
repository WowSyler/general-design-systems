import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, EmailVerificationBanner } from "@wowsyler/ds-ui";

const meta: Meta<typeof EmailVerificationBanner> = {
  title: "Composites/EmailVerificationBanner",
  component: EmailVerificationBanner,
  args: { email: "ada@example.com", onResend: () => undefined },
};

export default meta;
type Story = StoryObj<typeof EmailVerificationBanner>;

/** Kart görünümü; gönderdikten sonra 60 saniye bekletir. */
export const Kart: Story = {};

/** Sayfa üstünde tam genişlik şerit, kapatılabilir, ek eylemli. */
export const Serit: Story = {
  args: {
    variant: "strip",
    tone: "info",
    onDismiss: () => undefined,
    action: (
      <Button variant="ghost" size="sm">
        Adresi değiştir
      </Button>
    ),
  },
};

/** E-posta az önce gönderildi: bekleme baştan açık. */
export const Bekliyor: Story = { args: { defaultCooldown: 45 } };
