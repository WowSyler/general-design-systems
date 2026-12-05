import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayoutGrid, List } from "lucide-react";

import { SegmentedControl } from "@wowsyler/ds-ui";

const meta: Meta<typeof SegmentedControl> = {
  title: "Iconic/SegmentedControl",
  component: SegmentedControl,
  parameters: { layout: "centered" },
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

/** Dolap ürün listesi görünüm seçici (Izgara / Liste). */
export const DolapGorunum: Story = {
  render: function DolapRender() {
    const [gorunum, setGorunum] = React.useState("izgara");
    return (
      <SegmentedControl
        value={gorunum}
        onValueChange={setGorunum}
        options={[
          { value: "izgara", label: "Izgara", icon: <LayoutGrid /> },
          { value: "liste", label: "Liste", icon: <List /> },
        ]}
      />
    );
  },
};

/** Fisly dashboard dönem seçici (Ay / Çeyrek / Yıl). */
export const FislyDonem: Story = {
  render: function FislyRender() {
    const [donem, setDonem] = React.useState("ay");
    return (
      <SegmentedControl
        value={donem}
        onValueChange={setDonem}
        options={[
          { value: "ay", label: "Ay" },
          { value: "ceyrek", label: "Çeyrek" },
          { value: "yil", label: "Yıl" },
        ]}
      />
    );
  },
};

/**
 * Kompakt varyant (eski PeriodSwitcher segmenti) — önceki/sonraki okları
 * gerekmiyorsa PeriodSwitcher yerine doğrudan bu tarif kullanılır.
 */
export const KompaktDonem: Story = {
  name: "Kompakt (dönem tarifi)",
  render: function KompaktRender() {
    const [donem, setDonem] = React.useState("ay");
    return (
      <SegmentedControl
        variant="compact"
        aria-label="Dönem seçimi"
        value={donem}
        onValueChange={setDonem}
        options={[
          { value: "hafta", label: "Hafta" },
          { value: "ay", label: "Ay" },
          { value: "yil", label: "Yıl" },
        ]}
      />
    );
  },
};

/** Kontrolsüz kompakt varyant, ikonlu. */
export const KompaktIkonlu: Story = {
  name: "Kompakt / ikonlu",
  render: () => (
    <SegmentedControl
      variant="compact"
      defaultValue="liste"
      options={[
        { value: "izgara", label: "Izgara", icon: <LayoutGrid /> },
        { value: "liste", label: "Liste", icon: <List /> },
      ]}
    />
  ),
};
