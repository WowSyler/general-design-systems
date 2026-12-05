import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { CaptureFrame, type CaptureFrameStatus } from "@wowsyler/ds-ui";

/** Kamera önizlemesi yerine geçen sahte yüzey (uygulama burada <video> / CameraView verir). */
function SahteKamera() {
  return <div className="size-full bg-brand-gradient opacity-80" aria-hidden="true" />;
}

const meta: Meta<typeof CaptureFrame> = {
  title: "Composites/CaptureFrame",
  component: CaptureFrame,
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-sm">
        <Story />
      </div>
    ),
  ],
  args: { children: <SahteKamera /> },
};

export default meta;
type Story = StoryObj<typeof CaptureFrame>;

/** NovaDermIQ yüz taraması: oval kılavuz + tarama ışını. */
export const YuzTaramasi: Story = {
  args: { variant: "face", status: "capturing", onCapture: () => {}, flash: "auto" },
};

/** Fisly fiş çekimi: uzun belge oranı, kalite uyarıları. */
export const FisCekimi: Story = {
  args: {
    variant: "document",
    documentAspect: "receipt",
    status: "aligning",
    warnings: ["tooDark", "blurry"],
    onCapture: () => {},
    requireReady: true,
  },
};

/** Kimlik / kart çekimi (ISO ID-1 yatay). */
export const KartCekimi: Story = {
  args: { variant: "document", documentAspect: "card", status: "ready", onCapture: () => {} },
};

/** Dolap ürün fotoğrafı: kare kılavuz, galeri küçük resmi. */
export const UrunFotografi: Story = {
  args: {
    variant: "product",
    status: "ready",
    onCapture: () => {},
    galleryThumbnail: <div className="size-full bg-brand-gradient" aria-hidden="true" />,
    flash: "off",
  },
};

export const Hata: Story = {
  args: { variant: "face", status: "error", onCapture: () => {} },
};

/** Durum akışı: idle → aligning → ready → capturing (duyurular canlı bölgeden). */
export const DurumAkisi: Story = {
  render: (args) => {
    const order: CaptureFrameStatus[] = ["idle", "aligning", "ready", "capturing", "error"];
    const [i, setI] = React.useState(0);
    const status = order[i % order.length]!;
    return (
      <div className="flex flex-col gap-3">
        <CaptureFrame {...args} variant="face" status={status} onCapture={() => setI((n) => n + 1)} />
        <p className="text-center text-xs text-muted-foreground">
          Durum: {status} — deklanşöre basarak ilerletin
        </p>
      </div>
    );
  },
};
