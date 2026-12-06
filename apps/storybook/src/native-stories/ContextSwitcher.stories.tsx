import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContextSwitcher, Text, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const defterler = [
  { id: "aile", name: "Kaya ailesi", role: "Yönetici", description: "4 üye" },
  { id: "ev", name: "Ev arkadaşları", role: "Üye", description: "3 üye" },
  { id: "kisisel", name: "Kişisel defter", description: "Yalnız siz" },
];

const meta = {
  title: "Native/ContextSwitcher",
  component: ContextSwitcher,
  ...nativeMeta,
  args: { items: defterler },
} satisfies Meta<typeof ContextSwitcher>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Fisly — aile/ortak defter değiştirme; başlıktaki tetik. */
export const DefterDegistir: Story = {
  render: () => {
    const [current, setCurrent] = React.useState("aile");
    return (
      <VStack gap="md">
        <ContextSwitcher items={defterler} value={current} onValueChange={setCurrent} onAdd={() => undefined} title="Defter değiştir" addLabel="Yeni defter oluştur" />
        <Text variant="caption">Etkin: {current}</Text>
      </VStack>
    );
  },
};

/** Dolap — mağaza seçimi; liste açık. */
export const MagazaListesiAcik: Story = {
  args: {
    items: [
      { id: "vintage", name: "Vintage Köşem", role: "Yönetici", description: "248 ürün" },
      { id: "retro", name: "Retro Dolap", role: "Editör", description: "132 ürün" },
    ],
    defaultOpen: true,
    title: "Mağaza seç",
    onAdd: () => undefined,
    addLabel: "Yeni mağaza ekle",
  },
};
