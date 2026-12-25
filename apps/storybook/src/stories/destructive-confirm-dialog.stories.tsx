import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, DestructiveConfirmDialog, Input } from "@wowsyler/ds-ui";

const meta: Meta<typeof DestructiveConfirmDialog> = {
  title: "Composites/DestructiveConfirmDialog",
  component: DestructiveConfirmDialog,
  args: { onConfirm: () => undefined },
};

export default meta;
type Story = StoryObj<typeof DestructiveConfirmDialog>;

/** Proje adı yazılmadan onaylanamaz. */
export const AdiYazarak: Story = {
  args: {
    defaultOpen: true,
    title: "Proje silinsin mi?",
    description: "Bu işlem geri alınamaz.",
    consequences: ["Bütün raporlar silinir", "Ekip üyeleri erişimini kaybeder"],
    confirmText: "acme-web",
  },
};

/** Tetikleyici ile; yazma alanı yok. */
export const Tetikleyici: Story = {
  args: {
    trigger: <Button variant="destructive">Üyeyi çıkar</Button>,
    title: "Üye çıkarılsın mı?",
    description: "Ada Lovelace projeye erişemeyecek.",
    confirmLabel: "Çıkar",
    pendingLabel: "Çıkarılıyor…",
  },
};

/** Ek alan (parola) ve işlem hatası. */
export const ParolaVeHata: Story = {
  args: {
    defaultOpen: true,
    title: "Hesap silinsin mi?",
    confirmText: "SİL",
    error: "Parola yanlış.",
    children: (
      <div className="grid gap-2">
        <label htmlFor="silme-parola" className="text-sm font-medium">
          Parola
        </label>
        <Input id="silme-parola" type="password" autoComplete="current-password" />
      </div>
    ),
  },
};

/**
 * 0.12 — büyük/küçük harfe duyarsız karşılaştırma ve yer tutucu. Sunucu reddedince (`onConfirm` → `false`)
 * `resetOnReject` alanı temizleyip odaklar.
 */
export const EsnekKarsilastirma: Story = {
  args: {
    defaultOpen: true,
    title: "Çalışma alanı silinsin mi?",
    description: "Bu işlem geri alınamaz.",
    confirmText: "Acme",
    confirmTextPlaceholder: "Çalışma alanının adı",
    matchConfirmText: (typed, expected) => typed.trim().toLowerCase() === expected.toLowerCase(),
    resetOnReject: true,
    onConfirm: () => false,
  },
};
