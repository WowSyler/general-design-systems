import type { Meta, StoryObj } from "@storybook/react-vite";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import {
  Button,
  FilterPanel,
  FilterSheet,
  type FilterPanelSection,
  type FilterPanelValue,
} from "@wowsyler/ds-ui";

const sections: FilterPanelSection[] = [
  {
    id: "beden",
    type: "checkbox",
    title: "Beden",
    options: [
      { value: "s", label: "S", count: 48 },
      { value: "m", label: "M", count: 91 },
      { value: "l", label: "L", count: 64 },
    ],
  },
  {
    id: "kargo",
    type: "radio",
    title: "Kargo",
    options: [
      { value: "hepsi", label: "Hepsi" },
      { value: "ucretsiz", label: "Ücretsiz kargo" },
    ],
  },
  { id: "fiyat", type: "range", title: "Fiyat", min: 0, max: 2000, step: 50 },
];

function countActive(value: FilterPanelValue): number {
  return Object.values(value).filter((v) =>
    Array.isArray(v) ? v.length > 0 && typeof v[0] === "string" : typeof v === "string" && v !== "hepsi",
  ).length;
}

function Demo(props: { presentation?: "auto" | "sheet" | "dialog"; defaultOpen?: boolean }) {
  const [value, setValue] = useState<FilterPanelValue>({ beden: ["m"] });
  const [key, setKey] = useState(0);
  return (
    <FilterSheet
      {...props}
      activeCount={countActive(value)}
      onClear={() => {
        setValue({});
        setKey((k) => k + 1);
      }}
      trigger={
        <Button variant="outline">
          <SlidersHorizontal /> Filtrele
        </Button>
      }
    >
      <FilterPanel
        key={key}
        hideActions
        className="border-0 p-0 shadow-none"
        sections={sections}
        defaultValue={value}
        onValueChange={setValue}
      />
    </FilterSheet>
  );
}

const meta: Meta<typeof FilterSheet> = {
  title: "Composites/FilterSheet",
  component: FilterSheet,
};

export default meta;
type Story = StoryObj<typeof FilterSheet>;

/** Mobilde alttan sayfa, masaüstünde sağ panel; gövdede mevcut FilterPanel. */
export const Varsayilan: Story = { render: () => <Demo /> };

/** Alt sayfa (mobil) — açık. */
export const AltSayfaAcik: Story = { render: () => <Demo presentation="sheet" defaultOpen /> };

/** Masaüstü sağ panel — açık. */
export const PanelAcik: Story = { render: () => <Demo presentation="dialog" defaultOpen /> };
