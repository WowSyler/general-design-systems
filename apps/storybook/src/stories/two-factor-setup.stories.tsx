import type { Meta, StoryObj } from "@storybook/react-vite";

import { TwoFactorSetup } from "@wowsyler/ds-ui";

const meta: Meta<typeof TwoFactorSetup> = {
  title: "Composites/TwoFactorSetup",
  component: TwoFactorSetup,
  args: {
    otpauthUri: "otpauth://totp/Ornek:ada@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Ornek",
    secret: "JBSWY3DPEHPK3PXP",
    onVerify: () => undefined,
    onCancel: () => undefined,
  },
  render: (args) => (
    <div className="max-w-xl">
      <TwoFactorSetup {...args} />
    </div>
  ),
};

export default meta;
type Story = StoryObj<typeof TwoFactorSetup>;

export const Varsayilan: Story = {
  args: { title: "İki adımlı doğrulama", description: "Girişte telefonunuzdaki uygulamanın kodu sorulur." },
};

export const HataliKod: Story = { args: { defaultValue: "123456", error: "Kod yanlış ya da süresi doldu." } };

/** 0.12 — metinler örnek başına prop'tan; başlık verilmezse çizilmez. */
export const OzelMetinler: Story = {
  args: {
    qrLabel: "Acme hesabı QR kodu",
    steps: ["Şirket telefonunuzdaki uygulamayı açın.", "Kodu okutun."],
    manualLabel: "Kamera yok mu? Anahtarı yazın:",
    secretLabel: "Gizli anahtar",
    copyLabel: "Gizli anahtarı kopyala",
    codeLabel: "6 haneli kod",
    verifyLabel: "Etkinleştir",
    pendingLabel: "Denetleniyor…",
  },
};
