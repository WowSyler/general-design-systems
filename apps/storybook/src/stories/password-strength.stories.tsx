import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import { Button, LabeledField, PasswordInput, PasswordStrength } from "@wowsyler/ds-ui";

const meta: Meta<typeof PasswordStrength> = {
  title: "Forms/PasswordStrength",
  component: PasswordStrength,
  args: { password: "Dolap2026" },
};

export default meta;
type Story = StoryObj<typeof PasswordStrength>;

export const Varsayilan: Story = {
  render: (args) => (
    <div className="w-80 max-w-full">
      <PasswordStrength {...args} />
    </div>
  ),
};

/** Kayıt formu — `PasswordInput` (göster/gizle) + canlı güç göstergesi. */
export const KayitFormu: Story = {
  name: "Kayıt formu",
  render: () => {
    const [password, setPassword] = React.useState("");
    const [score, setScore] = React.useState(0);
    return (
      <form className="w-80 max-w-full space-y-3" onSubmit={(e) => e.preventDefault()}>
        <LabeledField label="Şifre" htmlFor="ps-sifre">
          <PasswordInput
            id="ps-sifre"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </LabeledField>
        <PasswordStrength password={password} onStrengthChange={(r) => setScore(r.score)} />
        <Button type="submit" className="w-full" disabled={score < 3}>
          Hesap oluştur
        </Button>
      </form>
    );
  },
};

/** Özel kurallar ve kontrol listesi olmadan yalnızca çubuk. */
export const OzelKurallar: Story = {
  name: "Özel kurallar",
  render: () => (
    <div className="w-80 max-w-full space-y-6">
      <PasswordStrength
        password="ozan1234"
        minLength={12}
        rules={[
          { id: "length", test: (pw) => pw.length >= 12 },
          { id: "no-name", label: "Adınızı içermez", test: (pw) => !/ozan/i.test(pw) },
          { id: "digit", test: (pw) => /\d/.test(pw) },
        ]}
      />
      <PasswordStrength password="Kısa1!" showChecklist={false} />
    </div>
  ),
};
