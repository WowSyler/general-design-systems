import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Fab, HStack, Text, VStack, useNativeTheme } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/Fab", component: Fab, ...nativeMeta, args: {} } satisfies Meta<typeof Fab>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Ekran benzeri kapsayıcı: Fab `position="bottom-right"` ile mantıksal uç-alt köşeye yerleşir. */
function Ekran({ children, height = 320 }: { children: React.ReactNode; height?: number }) {
  const { theme } = useNativeTheme();
  return (
    <VStack
      style={{
        position: "relative",
        height,
        overflow: "hidden",
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface1,
        padding: theme.space.lg,
      }}
    >
      {children}
    </VStack>
  );
}

export const TonlarVeBoyutlar: Story = {
  render: () => (
    <VStack gap="md">
      <HStack gap="md" wrap align="center">
        <Fab size="sm" />
        <Fab />
        <Fab size="lg" />
      </HStack>
      <HStack gap="md" wrap align="center">
        {(["neutral", "primary", "success", "warning", "destructive", "info"] as const).map((tone) => (
          <Fab key={tone} tone={tone} accessibilityLabel={tone} />
        ))}
      </HStack>
      <Fab label="Fiş tara" />
    </VStack>
  ),
};

/** Fisly — kaydırırken gizlenen genişletilmiş Fab (burada düğmeyle simüle edilir). */
export const KaydirinceGizle: Story = {
  render: () => {
    const [visible, setVisible] = React.useState(true);
    return (
      <Ekran>
        <Fab label={visible ? "Gizle" : "Göster"} tone="neutral" size="sm" onPress={() => setVisible((v) => !v)} />
        <Text variant="caption">Fab görünür: {visible ? "evet" : "hayır"}</Text>
        <Fab label="Fiş tara" position="bottom-right" visible={visible} />
      </Ekran>
    );
  },
};

/** Dolap — hız menüsü (speed dial) perdeyle. */
export const HizMenusu: Story = {
  render: () => {
    const [son, setSon] = React.useState("—");
    return (
      <Ekran height={360}>
        <Text variant="caption">Son eylem: {son}</Text>
        <Fab
          position="bottom-right"
          defaultOpen
          actions={[
            { label: "Ürün ekle", onPress: () => setSon("Ürün ekle") },
            { label: "Kombin oluştur", onPress: () => setSon("Kombin oluştur") },
            { label: "Fotoğraftan içe aktar", onPress: () => setSon("Fotoğraftan içe aktar") },
          ]}
        />
      </Ekran>
    );
  },
};
