import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import { Label, TagInput } from "@wowsyler/ds-ui";

const meta: Meta<typeof TagInput> = {
  title: "Forms/TagInput",
  component: TagInput,
  args: { "aria-label": "Etiketler" },
};

export default meta;
type Story = StoryObj<typeof TagInput>;

/** Dolap — ilan etiketleri: Enter veya virgülle ekleyin, Backspace son etiketi siler. */
export const IlanEtiketleri: Story = {
  render: (args) => {
    const [tags, setTags] = React.useState(["vintage", "keten", "yazlık"]);
    return (
      <div className="max-w-md space-y-2">
        <Label htmlFor="ilan-etiketleri">İlan etiketleri</Label>
        <TagInput {...args} aria-label={undefined} id="ilan-etiketleri" value={tags} onValueChange={setTags} max={8} />
        <p className="text-xs text-muted-foreground">{tags.length} / 8 etiket</p>
      </div>
    );
  },
};

/** Fisly — öneri listeli kategori etiketleri (combobox), yalnız önerilerden seçim. */
export const KategoriOnerileri: Story = {
  args: {
    "aria-label": "Harcama kategorileri",
    defaultValue: ["Market"],
    suggestions: ["Market", "Akaryakıt", "Ulaşım", "Faturalar", "Eczane", "Restoran", "Kırtasiye", "Giyim"],
    allowCustom: false,
    placeholder: "Kategori ara…",
  },
  render: (args) => (
    <div className="max-w-md">
      <TagInput {...args} />
    </div>
  ),
};

/** Doğrulama: e-posta adresi listesi; yapıştırılan virgüllü/satırlı liste bölünür. */
export const EpostaDogrulama: Story = {
  args: {
    "aria-label": "Davet edilecek e-postalar",
    placeholder: "ad@ornek.com",
    defaultValue: ["ayse@ornek.com", "mehmet@ornek.com"],
    validate: (tag: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) ? true : "Geçerli bir e-posta girin"),
    tagVariant: "outline",
  },
  render: (args) => (
    <div className="max-w-md">
      <TagInput {...args} />
    </div>
  ),
};

export const Pasif: Story = {
  args: { defaultValue: ["Yeni sezon", "İndirim"], disabled: true },
};

/** 0.7 — görünür "Ekle" düğmesi (`showAddButton`) ve örnek başına `removeLabel` / `addLabel`. */
export const EkleDugmeli: Story = {
  render: () => {
    const [tags, setTags] = React.useState(["keten"]);
    return (
      <div className="max-w-md space-y-2">
        <Label htmlFor="ekle-dugmeli">Anahtar kelimeler</Label>
        <TagInput
          id="ekle-dugmeli"
          value={tags}
          onValueChange={setTags}
          showAddButton
          addLabel="Kelime ekle"
          removeLabel={(tag) => `${tag} kelimesini kaldır`}
        />
      </div>
    );
  },
};
