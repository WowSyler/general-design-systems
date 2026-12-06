import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import { FilterToolbar, SavedFilterMenu, type SavedFilterPreset } from "@wowsyler/ds-ui";

const initialPresets: SavedFilterPreset[] = [
  { id: "yazlik", name: "Yazlık elbiseler", description: "Beden M · 0–500 ₺", isDefault: true },
  { id: "vintage", name: "Vintage çantalar", description: "Çok iyi durumda" },
  { id: "bot", name: "Kışlık botlar", description: "38–39 numara · Süet" },
];

const meta: Meta<typeof SavedFilterMenu> = {
  title: "Composites/SavedFilterMenu",
  component: SavedFilterMenu,
  args: { presets: initialPresets },
};

export default meta;
type Story = StoryObj<typeof SavedFilterMenu>;

function useManagedPresets() {
  const [presets, setPresets] = React.useState(initialPresets);
  return {
    presets,
    onSave: (name: string) => setPresets((p) => [...p, { id: `p-${p.length + 1}`, name }]),
    onRename: (id: string, name: string) => setPresets((p) => p.map((x) => (x.id === id ? { ...x, name } : x))),
    onDelete: (id: string) => setPresets((p) => p.filter((x) => x.id !== id)),
    onDefaultChange: (id: string | null) => setPresets((p) => p.map((x) => ({ ...x, isDefault: x.id === id }))),
  };
}

/** Dolap — FilterToolbar'ın yanında kayıtlı filtreler. */
export const FiltreCubuguYaninda: Story = {
  render: () => {
    const managed = useManagedPresets();
    const [applied, setApplied] = React.useState<string | null>("yazlik");
    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <FilterToolbar className="flex-1" onFilterClick={() => undefined} activeFilterCount={2} />
        <SavedFilterMenu {...managed} value={applied} onValueChange={setApplied} />
      </div>
    );
  },
};

/** Açık menü — uygula, varsayılan yıldızı, yeniden adlandır, sil, mevcut filtreyi kaydet. */
export const Acik: Story = {
  render: () => {
    const managed = useManagedPresets();
    return <SavedFilterMenu {...managed} defaultValue="vintage" defaultOpen />;
  },
};

/** Boş durum; aktif filtre yokken kaydetme pasif. */
export const Bos: Story = {
  args: { presets: [], onSave: () => undefined, canSave: false, defaultOpen: true },
};
