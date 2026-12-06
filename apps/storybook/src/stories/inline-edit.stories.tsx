import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import { InlineEdit, Text } from "@wowsyler/ds-ui";

const meta: Meta<typeof InlineEdit> = {
  title: "Forms/InlineEdit",
  component: InlineEdit,
  args: { label: "Proje adı", defaultValue: "deploylens-web" },
};

export default meta;
type Story = StoryObj<typeof InlineEdit>;

/** Tıkla / Enter → düzenle; Enter ya da odak dışı kaydeder, Escape iptal eder. */
export const Varsayilan: Story = {};

export const Dogrulama: Story = {
  name: "Doğrulama",
  args: {
    label: "Bütçe adı",
    defaultValue: "Market",
    validate: (v: string) => (v.trim().length < 2 ? "En az 2 karakter girin." : null),
  },
};

/** Sunucuya kaydetme — bekleme durumu; "hata" içeren ad reddedilir. */
export const AsenkronKaydetme: Story = {
  name: "Asenkron kaydetme",
  render: (args) => {
    const [value, setValue] = React.useState("Ada Güzellik · Kadıköy");
    return (
      <div className="max-w-sm space-y-2">
        <InlineEdit
          {...args}
          label="Salon adı"
          value={value}
          onValueChange={setValue}
          showActions
          onSave={(next) =>
            new Promise<void>((resolve, reject) =>
              setTimeout(() => (/hata/i.test(next) ? reject(new Error("Ad kaydedilemedi.")) : resolve()), 800),
            )
          }
        />
        <Text variant="caption" tone="muted">
          Kayıtlı: {value}
        </Text>
      </div>
    );
  },
};

export const CokSatirli: Story = {
  name: "Çok satırlı",
  args: {
    label: "İlan açıklaması",
    multiline: true,
    defaultValue: "Az kullanılmış, M beden.\nKargo alıcıya aittir.",
  },
  render: (args) => (
    <div className="max-w-md">
      <InlineEdit {...args} />
    </div>
  ),
};

export const Bos: Story = {
  name: "Boş değer",
  args: { label: "Not", defaultValue: "" },
};
