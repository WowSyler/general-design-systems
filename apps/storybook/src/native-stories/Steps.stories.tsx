import type { Meta, StoryObj } from "@storybook/react-vite";
import { Steps, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const STEPS = [
  { label: "Hesap", description: "E-posta ve parola" },
  { label: "Profil", description: "Ad ve fotoğraf", optional: true },
  { label: "Cilt tipi" },
  { label: "Bitti" },
];

const meta = { title: "Native/Steps", component: Steps, ...nativeMeta, args: { steps: STEPS, current: 1 } } satisfies Meta<typeof Steps>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Yatay: Story = {};

export const Dikey: Story = { args: { orientation: "vertical", current: 2 } };

export const Cipler: Story = {
  render: () => (
    <VStack gap="md">
      <Steps steps={STEPS} current={0} variant="chips" />
      <Steps steps={STEPS} current={3} variant="chips" />
    </VStack>
  ),
};
