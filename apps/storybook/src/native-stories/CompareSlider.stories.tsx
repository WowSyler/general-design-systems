import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareSlider, Text, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/CompareSlider", component: CompareSlider, ...nativeMeta, args: {} } satisfies Meta<typeof CompareSlider>;
export default meta;
type Story = StoryObj<typeof meta>;

function foto(etiket: string, hue: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="hsl(${hue} 45% 62%)"/><circle cx="300" cy="260" r="150" fill="hsl(${hue} 40% 74%)"/><text x="300" y="520" font-family="sans-serif" font-size="44" fill="white" text-anchor="middle">${etiket}</text></svg>`;
  return { uri: `data:image/svg+xml,${encodeURIComponent(svg)}` };
}

/** NovaDermIQ — cilt ilerlemesi: ayırıcıyı sürükleyin; ekran okuyucuda yukarı/aşağı kaydırma. */
export const OnceSonra: Story = {
  render: () => {
    const [value, setValue] = React.useState(0.5);
    return (
      <VStack gap="sm" style={{ maxWidth: 420 }}>
        <CompareSlider
          beforeSource={foto("1 Mart", 12)}
          afterSource={foto("1 Haziran", 28)}
          beforeLabel="Mart"
          afterLabel="Haziran"
          value={value}
          onValueChange={setValue}
        />
        <Text variant="caption">Önce katmanı: %{Math.round(value * 100)}</Text>
      </VStack>
    );
  },
};

/** Düğüm katmanları ve geniş en-boy oranı. */
export const DugumKatmanlari: Story = {
  render: () => (
    <CompareSlider
      aspectRatio={16 / 9}
      defaultValue={0.3}
      before={<VStack style={{ flex: 1, backgroundColor: "hsl(210 40% 80%)" }} />}
      after={<VStack style={{ flex: 1, backgroundColor: "hsl(150 40% 75%)" }} />}
    />
  ),
};
