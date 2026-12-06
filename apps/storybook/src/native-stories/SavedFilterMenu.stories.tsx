import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, SavedFilterMenu, type SavedFilterPreset } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const initial: SavedFilterPreset[] = [
  { id: "market", name: "Bu ay market", description: "Market · Bu ay", isDefault: true },
  { id: "fatura", name: "Faturalar", description: "Elektrik, su, doğalgaz" },
  { id: "yakit", name: "Akaryakıt", description: "Son 3 ay" },
];

const meta = {
  title: "Native/SavedFilterMenu",
  component: SavedFilterMenu,
  ...nativeMeta,
  args: { visible: true, onClose: () => undefined, presets: initial },
} satisfies Meta<typeof SavedFilterMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Fisly — harcama listesinde kayıtlı filtreler; "⋯" ile yönetim. */
export const KayitliFiltreler: Story = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    const [presets, setPresets] = React.useState(initial);
    const [applied, setApplied] = React.useState<string | null>("market");
    return (
      <>
        <Button title="Kayıtlı filtreler" variant="outline" onPress={() => setOpen(true)} />
        <SavedFilterMenu
          visible={open}
          onClose={() => setOpen(false)}
          presets={presets}
          value={applied}
          onValueChange={setApplied}
          onSave={(name) => setPresets((p) => [...p, { id: `p${p.length + 1}`, name }])}
          onRename={(id, name) => setPresets((p) => p.map((x) => (x.id === id ? { ...x, name } : x)))}
          onDelete={(id) => setPresets((p) => p.filter((x) => x.id !== id))}
          onDefaultChange={(id) => setPresets((p) => p.map((x) => ({ ...x, isDefault: x.id === id })))}
        />
      </>
    );
  },
};

export const Bos: Story = {
  args: { presets: [], onSave: () => undefined, canSave: false },
};
