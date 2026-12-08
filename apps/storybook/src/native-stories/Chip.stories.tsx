import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Chip, HStack, Icon, IconButton, Text, VStack } from "@wowsyler/ds-ui-native";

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

/**
 * 0.7 — `trailing`: ayrı × kaldırma düğmesi (kendi `aria-label`'ı, ≥ 44 pt kutusu). Düğme çipin
 * basılabilir alanının içinde değil yanındadır; ekran okuyucu iki ayrı öğe okur.
 */
export const KaldirilabilirEtiket: Story = {
  render: () => {
    const [tags, setTags] = React.useState(["Vintage", "Pamuk", "Yazlık"]);
    return (
      <VStack gap="sm">
        <HStack gap="sm" wrap aria-label="Etiketler" role="group">
          {tags.map((t) => (
            <Chip
              key={t}
              label={t}
              trailing={
                <IconButton
                  accessibilityLabel={`${t} etiketini kaldır`}
                  size="sm"
                  variant="ghost"
                  icon={({ color }) => <Icon name="close" size={14} color={color} />}
                  onPress={() => setTags((prev) => prev.filter((x) => x !== t))}
                />
              }
            />
          ))}
        </HStack>
        {tags.length === 0 ? <Text color="muted">Etiket kalmadı.</Text> : null}
      </VStack>
    );
  },
};

/** 0.7 — `size="sm"` (12 pt metin, 28 pt hap; dokunma kutusu ≥ 44) ve `disabled` soluklaştırma. */
export const BoyutVePasif: Story = {
  render: () => {
    const [sel, setSel] = React.useState("Tümü");
    return (
      <VStack gap="sm">
        <HStack gap="sm" wrap>
          {["Tümü", "Elbise", "Ceket"].map((c) => (
            <Chip key={c} size="sm" label={c} selected={sel === c} onPress={() => setSel(c)} />
          ))}
        </HStack>
        <HStack gap="sm" wrap>
          <Chip label="Stokta yok" disabled onPress={() => {}} />
          <Chip size="sm" label="Stokta yok" disabled onPress={() => {}} />
        </HStack>
      </VStack>
    );
  },
};

/** 0.7 — `role="radio"` + `announceSelected`: native'de "seçili" de duyurulur (web'de aria-checked). */
export const RadioSeciliDuyurusu: Story = {
  render: () => {
    const [beden, setBeden] = React.useState("M");
    return (
      <HStack gap="sm" wrap aria-label="Beden" role="radiogroup">
        {["S", "M", "L", "XL"].map((b) => (
          <Chip key={b} label={b} role="radio" announceSelected selected={beden === b} onPress={() => setBeden(b)} />
        ))}
      </HStack>
    );
  },
};
