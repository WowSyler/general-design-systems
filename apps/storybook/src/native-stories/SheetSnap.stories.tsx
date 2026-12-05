import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, ListRow, Sheet, Text, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/SheetSnap",
  component: Sheet,
  ...nativeMeta,
  args: { visible: true, onClose: () => undefined, title: "Son işlemler", snapPoints: ["40%", "90%"] },
} satisfies Meta<typeof Sheet>;
export default meta;

/** Tutamaçtan sürükle (ya da tutamaca bas): %40 ↔ %90; aşağı fırlat → kapanır. */
export const SnapNoktalari: StoryObj<typeof meta> = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    const [snap, setSnap] = React.useState(0);
    return (
      <>
        <Button title="Sayfayı aç" onPress={() => setOpen(true)} />
        <Sheet
          visible={open}
          onClose={() => setOpen(false)}
          title="Son işlemler"
          snapPoints={["40%", "90%"]}
          snapPoint={snap}
          onSnapPointChange={setSnap}
          flush
        >
          <VStack gap="none">
            <Text variant="caption" style={{ paddingHorizontal: 16, paddingBottom: 8 }}>{`Snap: ${snap === 0 ? "%40" : "%90"}`}</Text>
            {["Market", "Ulaşım", "Kafe", "Faturalar", "Eczane"].map((t) => (
              <ListRow key={t} bordered title={t} subtitle="Bugün" value="-₺120,00" />
            ))}
          </VStack>
        </Sheet>
      </>
    );
  },
};
