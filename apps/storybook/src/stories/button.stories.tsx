import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Download, Plus } from "lucide-react";

import { Button } from "@wowsyler/ds-ui";

const meta: Meta<typeof Button> = {
  title: "Primitives/Button",
  component: Button,
  args: { children: "Kaydet" },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Birincil</Button>
      <Button variant="secondary">İkincil</Button>
      <Button variant="outline">Çerçeveli</Button>
      <Button variant="ghost">Hayalet</Button>
      <Button variant="destructive">Sil</Button>
      <Button variant="cta">Analizi başlat</Button>
      <Button variant="link">Bağlantı</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Küçük</Button>
      <Button size="md">Normal</Button>
      <Button size="lg">Büyük</Button>
      <Button size="icon" aria-label="Ekle">
        <Plus className="size-4" />
      </Button>
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <Button>
      <Download className="mr-2 size-4" /> Raporu indir
    </Button>
  ),
};

/**
 * 0.6 — `loading`: düğme odakta kalır (`aria-disabled` + `aria-busy`), tık engellenir;
 * `pendingLabel` metni ve erişilebilir adı değiştirir. Tıklayınca 2 sn yükleniyor.
 */
export const Yukleniyor: Story = {
  render: function Render() {
    const [pending, setPending] = React.useState(false);
    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button
          loading={pending}
          pendingLabel="Kaydediliyor…"
          onClick={() => {
            setPending(true);
            window.setTimeout(() => setPending(false), 2000);
          }}
        >
          Kaydet
        </Button>
        <Button variant="outline" loading>
          Yükleniyor
        </Button>
        <Button variant="secondary" loading pendingLabel="Gönderiliyor…">
          Gönder
        </Button>
      </div>
    );
  },
};
