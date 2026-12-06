import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import { LocalizedField } from "@wowsyler/ds-ui";

const locales = [
  { code: "tr", label: "Türkçe", flag: "🇹🇷" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
];

const sozluk: Record<string, Record<string, string>> = {
  "Mercimek çorbası": { en: "Lentil soup", de: "Linsensuppe", ar: "شوربة العدس" },
};

/** Demo çevirmen — gerçek uygulamada çeviri API'si çağrılır. */
const translate = (_from: string, to: string, text: string) =>
  new Promise<string>((resolve) => setTimeout(() => resolve(sozluk[text]?.[to] ?? `[${to}] ${text}`), 600));

const meta: Meta<typeof LocalizedField> = {
  title: "Forms/LocalizedField",
  component: LocalizedField,
  args: { locales, label: "Menü öğesi adı" },
};

export default meta;
type Story = StoryObj<typeof LocalizedField>;

/** Greetside — çok dilli menü: eksik çeviriler sekmede işaretli, "Çevir" eylemi. */
export const MenuOgesi: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<Record<string, string>>({ tr: "Mercimek çorbası", en: "Lentil soup" });
    return (
      <div className="max-w-lg">
        <LocalizedField {...args} value={value} onValueChange={setValue} onTranslate={translate} />
      </div>
    );
  },
};

/** Çok satırlı açıklama, iki zorunlu dil ve doğrulama görünür (form gönderimi sonrası). */
export const AciklamaZorunluDiller: Story = {
  args: {
    label: "Ürün açıklaması",
    description: "Türkçe ve İngilizce zorunlu; diğer diller isteğe bağlı.",
    multiline: true,
    requiredLocales: ["tr", "en"],
    showValidation: true,
    defaultValue: { tr: "El yapımı, %100 keten yazlık elbise." },
    placeholder: (locale) => `${locale.label ?? locale.code} açıklama`,
  },
  render: (args) => (
    <div className="max-w-lg">
      <LocalizedField {...args} />
    </div>
  ),
};
