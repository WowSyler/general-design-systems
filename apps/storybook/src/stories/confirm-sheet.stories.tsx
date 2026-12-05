import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, ConfirmSheet } from "@wowsyler/ds-ui";

const meta: Meta<typeof ConfirmSheet> = {
  title: "Composites/ConfirmSheet",
  component: ConfirmSheet,
};

export default meta;
type Story = StoryObj<typeof ConfirmSheet>;

/** Mobilde alttan sayfa, masaüstünde AlertDialog. */
export const Varsayilan: Story = {
  args: {
    title: "Randevu iptal edilsin mi?",
    description: "İptal edilen randevu takvimden kaldırılır.",
    trigger: <Button variant="outline">Randevuyu iptal et</Button>,
  },
};

/** Yıkıcı onay — masaüstü AlertDialog açık. */
export const YikiciDiyalog: Story = {
  args: {
    presentation: "dialog",
    defaultOpen: true,
    tone: "destructive",
    title: "Hesap silinsin mi?",
    description: "Bu işlem geri alınamaz.",
    confirmLabel: "Evet, sil",
  },
};

/** Alt sayfa (mobil) görünümü — açık. */
export const AltSayfaAcik: Story = {
  args: {
    presentation: "sheet",
    defaultOpen: true,
    title: "Değişiklikler kaydedilsin mi?",
  },
};
