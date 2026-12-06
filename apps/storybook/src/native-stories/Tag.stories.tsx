import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HStack, Tag, Text, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/Tag", component: Tag, ...nativeMeta, args: { label: "Yazlık" } } satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Tonlar: Story = {
  render: () => (
    <HStack gap="sm" wrap>
      {(["neutral", "primary", "success", "warning", "destructive", "info"] as const).map((tone) => (
        <Tag key={tone} label={tone} tone={tone} />
      ))}
      <Tag label="Küçük" size="sm" tone="primary" />
    </HStack>
  ),
};

/** Dolap — seçilebilir filtre etiketleri ve kaldırılabilir etiketler. */
export const SecilebilirKaldirilabilir: Story = {
  render: () => {
    const [selected, setSelected] = React.useState<string[]>(["Keten"]);
    const [tags, setTags] = React.useState(["vintage", "yazlık", "ofis"]);
    const toggle = (t: string) => setSelected((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
    return (
      <VStack gap="md">
        <HStack gap="sm" wrap>
          {["Keten", "Pamuk", "Yün"].map((t) => (
            <Tag key={t} label={t} tone="primary" selected={selected.includes(t)} onPress={() => toggle(t)} />
          ))}
        </HStack>
        <HStack gap="sm" wrap>
          {tags.map((t) => (
            <Tag key={t} label={t} onRemove={() => setTags((s) => s.filter((x) => x !== t))} />
          ))}
        </HStack>
        <HStack gap="sm" wrap>
          {/* Aç/kapa + kaldır birlikte: kardeş düğmeler */}
          {["Hafta sonu", "İş"].map((t) => (
            <Tag key={t} label={t} tone="info" selected={selected.includes(t)} onPress={() => toggle(t)} onRemove={() => undefined} />
          ))}
        </HStack>
        {tags.length === 0 ? <Text variant="caption">Etiket kalmadı</Text> : null}
      </VStack>
    );
  },
};

/** Çok kısa etiketler: aç/kapa her zaman ≥44pt ulaşılabilir, ✕ yalnız kendi tarafında. */
export const KisaEtiketler: Story = {
  render: () => {
    const [selected, setSelected] = React.useState<string[]>(["İş"]);
    const [tags, setTags] = React.useState(["Yazlık", "İş", "A", "Ev"]);
    const toggle = (t: string) => setSelected((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
    return (
      <VStack gap="md">
        <HStack gap="sm">
          {tags.map((t) => (
            <Tag key={t} label={t} tone="info" selected={selected.includes(t)} onPress={() => toggle(t)} onRemove={() => setTags((s) => s.filter((x) => x !== t))} />
          ))}
        </HStack>
        <HStack gap="sm">
          {["Hafta sonu", "A", "B"].map((t) => (
            <Tag key={t} label={t} size="sm" tone="primary" selected={selected.includes(t)} onPress={() => toggle(t)} onRemove={() => undefined} />
          ))}
        </HStack>
      </VStack>
    );
  },
};
