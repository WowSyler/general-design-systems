import type { Meta, StoryObj } from "@storybook/react-vite";

import { Checkbox, Fieldset, Input, Label, LabeledField, Legend, RadioGroup, RadioGroupItem } from "@wowsyler/ds-ui";

const meta: Meta<typeof Fieldset> = {
  title: "Forms/Fieldset",
  component: Fieldset,
};

export default meta;
type Story = StoryObj<typeof Fieldset>;

/** Randevu — iletişim bilgileri grubu; `LabeledField` ile birlikte. */
export const Varsayilan: Story = {
  render: (args) => (
    <Fieldset {...args} legend="İletişim bilgileri" description="Randevu hatırlatmaları bu bilgilere gönderilir." className="max-w-md">
      <LabeledField label="Ad Soyad" htmlFor="fs-ad">
        <Input id="fs-ad" defaultValue="Ayşe Yılmaz" />
      </LabeledField>
      <LabeledField label="Telefon" htmlFor="fs-tel" hint="Başında 0 olmadan yazın">
        <Input id="fs-tel" inputMode="tel" />
      </LabeledField>
    </Fieldset>
  ),
};

/** Yerel `disabled` tüm alt kontrollere yayılır (Radix Checkbox dahil). */
export const DevreDisi: Story = {
  name: "Devre dışı",
  render: () => (
    <Fieldset legend="Teslimat adresi" disabled className="max-w-md">
      <LabeledField label="Şehir" htmlFor="fs-sehir">
        <Input id="fs-sehir" defaultValue="İzmir" />
      </LabeledField>
      <div className="flex items-center gap-2">
        <Checkbox id="fs-fatura" defaultChecked />
        <Label htmlFor="fs-fatura">Fatura adresi aynı</Label>
      </div>
    </Fieldset>
  ),
};

/** Radyo grubu + grup düzeyi hata; `<Legend variant="label">` alan etiketi boyutunda. */
export const RadyoGrubuHata: Story = {
  name: "Radyo grubu ve hata",
  render: () => (
    <Fieldset error="Bir teslimat yöntemi seçin." gap="sm" className="max-w-md">
      <Legend variant="label">Teslimat yöntemi</Legend>
      <RadioGroup aria-label="Teslimat yöntemi">
        {["Kargo", "Mağazadan teslim", "Kurye"].map((o) => (
          <div key={o} className="flex items-center gap-2">
            <RadioGroupItem value={o} id={`fs-${o}`} />
            <Label htmlFor={`fs-${o}`}>{o}</Label>
          </div>
        ))}
      </RadioGroup>
    </Fieldset>
  ),
};
