import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, Pencil, Share2, Trash2 } from "lucide-react";

import { ActionSheet, Button } from "@wowsyler/ds-ui";

const actions = [
  { key: "edit", label: "Düzenle", icon: Pencil },
  { key: "share", label: "Paylaş", icon: Share2, description: "Bağlantı ya da uygulama ile" },
  { key: "copy", label: "Kopyasını oluştur", icon: Copy },
  { key: "delete", label: "İlanı sil", icon: Trash2, tone: "destructive" as const },
];

const meta: Meta<typeof ActionSheet> = {
  title: "Composites/ActionSheet",
  component: ActionSheet,
  args: { actions },
};

export default meta;
type Story = StoryObj<typeof ActionSheet>;

/** Mobilde alttan sayfa, masaüstünde diyalog (useIsMobile). */
export const Varsayilan: Story = {
  args: {
    title: "İlan işlemleri",
    trigger: <Button variant="outline">İşlemler</Button>,
  },
};

/** Alt sayfa (mobil) görünümü — açık. */
export const AltSayfaAcik: Story = {
  args: { presentation: "sheet", defaultOpen: true, title: "İlan işlemleri" },
};

/** Masaüstü diyalog görünümü — açık, başlık yalnız ekran okuyucu için. */
export const DiyalogAcik: Story = {
  args: { presentation: "dialog", defaultOpen: true },
};
