import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmailVerificationBanner, TextButton, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/EmailVerificationBanner",
  component: EmailVerificationBanner,
  ...nativeMeta,
} satisfies Meta<typeof EmailVerificationBanner>;
export default meta;

/** Tekrar gönder + bekleme; şerit; yalnız eylem (başka ekrana götürür). */
export const Durumlar: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <EmailVerificationBanner email="ada@example.com" onResend={() => undefined} />
      <EmailVerificationBanner variant="strip" tone="info" onResend={() => undefined} defaultCooldown={45} onDismiss={() => undefined} />
      <EmailVerificationBanner icon={false} action={<TextButton size="sm" tone="foreground" underline title="Kodu gir" />} />
    </VStack>
  ),
};
