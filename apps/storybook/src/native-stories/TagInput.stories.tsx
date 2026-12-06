import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagInput, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/TagInput",
  component: TagInput,
  ...nativeMeta,
  args: { label: "Etiketler" },
} satisfies Meta<typeof TagInput>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Dolap — ilan etiketleri; virgül ya da klavyedeki "Bitti" ekler. */
export const IlanEtiketleri: Story = {
  render: () => {
    const [tags, setTags] = React.useState(["vintage", "keten"]);
    return (
      <VStack gap="md">
        <TagInput label="İlan etiketleri" value={tags} onValueChange={setTags} max={8} helperText={`${tags.length} / 8 etiket`} />
      </VStack>
    );
  },
};

/** Fisly — kategori önerileri (yalnız önerilerden). */
export const KategoriOnerileri: Story = {
  args: {
    label: "Harcama kategorileri",
    defaultValue: ["Market"],
    suggestions: ["Market", "Akaryakıt", "Ulaşım", "Faturalar", "Eczane", "Restoran"],
    allowCustom: false,
    placeholder: "Kategori yazın…",
  },
};

export const SaltOkunur: Story = {
  args: { label: "Etiketler", defaultValue: ["Yeni sezon", "İndirim"], editable: false },
};
