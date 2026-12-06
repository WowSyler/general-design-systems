import type { Meta, StoryObj } from "@storybook/react-vite";
import { HStack, Text, Tooltip } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/Tooltip",
  component: Tooltip,
  ...nativeMeta,
  args: { content: "Nem oranı son taramaya göre hesaplandı.", children: null },
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Dokununca açılır, 3 sn sonra kendiliğinden kapanır. */
export const Dokunma: Story = {
  render: () => (
    <HStack gap="sm" style={{ paddingTop: 64 }}>
      <Text>Nem skoru</Text>
      <Tooltip content="Nem oranı son taramaya göre hesaplandı." accessibilityLabel="Nem skoru hakkında">
        <Text variant="bodyMedium">ⓘ</Text>
      </Tooltip>
    </HStack>
  ),
};

/** Basılı tutunca açılır; altta konumlanır, otomatik kapanmaz. */
export const BasiliTut: Story = {
  render: () => (
    <Tooltip content="Basılı tutarak açıklamayı görün." trigger="longPress" placement="bottom" duration={0} accessibilityLabel="Yardım">
      <Text variant="bodyMedium">Basılı tut</Text>
    </Tooltip>
  ),
};
