import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ActionSheet, Button, Chip, ConfirmSheet, FilterSheet, HStack, Text, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/SheetPatterns",
  component: ActionSheet,
  ...nativeMeta,
  args: { visible: true, onClose: () => undefined, actions: [] },
} satisfies Meta<typeof ActionSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Eylemler: Story = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    return (
      <>
        <Button title="Eylemler" onPress={() => setOpen(true)} />
        <ActionSheet
          visible={open}
          onClose={() => setOpen(false)}
          title="Fiş"
          message="Bu fişle ne yapmak istersiniz?"
          actions={[
            { label: "Paylaş", onPress: () => undefined },
            { label: "Düzenle", description: "Tutar ve kategori", onPress: () => undefined },
            { label: "Arşivle", disabled: true, onPress: () => undefined },
            { label: "Sil", destructive: true, onPress: () => undefined },
          ]}
        />
      </>
    );
  },
};

export const Filtre: Story = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    const [sizes, setSizes] = React.useState<string[]>(["M"]);
    const toggle = (s: string) => setSizes((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));
    return (
      <>
        <Button title="Filtrele" onPress={() => setOpen(true)} />
        <FilterSheet
          visible={open}
          onClose={() => setOpen(false)}
          activeCount={sizes.length}
          onClear={() => setSizes([])}
          onApply={() => setOpen(false)}
        >
          <VStack gap="sm">
            <Text variant="overline">Beden</Text>
            <HStack gap="sm" wrap>
              {["XS", "S", "M", "L", "XL"].map((b) => (
                <Chip key={b} label={b} selected={sizes.includes(b)} onPress={() => toggle(b)} />
              ))}
            </HStack>
          </VStack>
        </FilterSheet>
      </>
    );
  },
};

export const Onay: Story = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    return (
      <>
        <Button title="Sil" variant="destructive" onPress={() => setOpen(true)} />
        <ConfirmSheet
          visible={open}
          destructive
          title="Fiş silinsin mi?"
          description="Bu işlem geri alınamaz."
          confirmLabel="Sil"
          onConfirm={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </>
    );
  },
};
