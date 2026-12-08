import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Chip, HStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/Chip", component: Chip, ...nativeMeta, args: { label: "Elbise" } } satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Filtreler: Story = {
  render: () => {
    const all = ["Tümü", "Elbise", "Ceket", "Ayakkabı", "Çanta", "Aksesuar"];
    const [sel, setSel] = React.useState("Elbise");
    return (
      <HStack gap="sm" wrap>
        {all.map((c) => (
          <Chip key={c} label={c} selected={sel === c} onPress={() => setSel(c)} />
        ))}
      </HStack>
    );
  },
};

/** 0.6 — `role="checkbox"` (çoklu filtre) ve `role="radio"` (tek seçim, kap `radiogroup`): seçim `aria-checked`. */
export const SecimRolleri: Story = {
  render: () => {
    const [renkler, setRenkler] = React.useState<string[]>(["Siyah"]);
    const [beden, setBeden] = React.useState("M");
    const toggle = (r: string) =>
      setRenkler((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
    return (
      <>
        <HStack gap="sm" wrap aria-label="Renk" role="group">
          {["Siyah", "Beyaz", "Lacivert"].map((r) => (
            <Chip key={r} label={r} role="checkbox" selected={renkler.includes(r)} onPress={() => toggle(r)} />
          ))}
        </HStack>
        <HStack gap="sm" wrap aria-label="Beden" role="radiogroup">
          {["S", "M", "L"].map((b) => (
            <Chip key={b} label={b} role="radio" selected={beden === b} onPress={() => setBeden(b)} />
          ))}
        </HStack>
      </>
    );
  },
};
