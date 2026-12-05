import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CaptureFrame,
  HStack,
  VStack,
  CropRotateEditor,
  Image,
  ImageViewer,
  PhotoStrip,
  Text,
  useNativeTheme,
  type CaptureFrameStatus,
  type CropRotateValue,
  type PhotoStripItem,
} from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

function foto(etiket: string, hue: number, w = 600, h = 800) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(${hue} 60% 50%)"/><text x="${w / 2}" y="${h / 2}" font-family="sans-serif" font-size="40" fill="white" text-anchor="middle">${etiket}</text></svg>`;
  return { uri: `data:image/svg+xml,${encodeURIComponent(svg)}` };
}

/** Uygulamada expo-camera CameraView buraya gelir. */
function SahteKamera() {
  const { theme } = useNativeTheme();
  return <VStack style={{ flex: 1, backgroundColor: theme.colors.gradientFrom }} />;
}

const meta = {
  title: "Native/CaptureMedia",
  component: CaptureFrame,
  ...nativeMeta,
} satisfies Meta<typeof CaptureFrame>;
export default meta;

type Story = StoryObj<typeof meta>;

/** NovaDermIQ yüz taraması — durum akışı (deklanşör ilerletir). */
export const YuzTaramasi: Story = {
  render: () => {
    const order: CaptureFrameStatus[] = ["idle", "aligning", "ready", "capturing", "error"];
    const [i, setI] = React.useState(1);
    return (
      <VStack style={{ maxWidth: 360, width: "100%" }}>
        <CaptureFrame variant="face" status={order[i % order.length]} flash="auto" onCapture={() => setI((n) => n + 1)}>
          <SahteKamera />
        </CaptureFrame>
      </VStack>
    );
  },
};

/** Fisly fiş çekimi — uzun belge oranı + kalite uyarıları. */
export const FisCekimi: Story = {
  render: () => (
    <VStack style={{ maxWidth: 360, width: "100%" }}>
      <CaptureFrame variant="document" documentAspect="receipt" status="aligning" warnings={["tooDark", "glare"]} onCapture={() => {}}>
        <SahteKamera />
      </CaptureFrame>
    </VStack>
  ),
};

/** Dolap ürün fotoğrafı — kare kılavuz. */
export const UrunFotografi: Story = {
  render: () => (
    <VStack style={{ maxWidth: 360, width: "100%" }}>
      <CaptureFrame variant="product" status="ready" flash="off" onCapture={() => {}}>
        <SahteKamera />
      </CaptureFrame>
    </VStack>
  ),
};

export const GorselVeYedek: Story = {
  render: () => (
    <HStack gap="md">
      <Image source={foto("Ürün", 250)} alt="Ürün" aspectRatio={3 / 4} style={{ width: 120 }} />
      <Image source={null} alt="Yüklenemeyen görsel" aspectRatio={3 / 4} style={{ width: 120 }} />
    </HStack>
  ),
};

export const GorselGoruntuleyici: Story = {
  render: () => (
    <VStack style={{ maxWidth: 360, width: "100%" }}>
      <ImageViewer source={foto("Fiş", 200)} alt="Market fişi" />
    </VStack>
  ),
};

export const KirpVeDondur: Story = {
  render: () => {
    const [value, setValue] = React.useState<CropRotateValue>({
      crop: { x: 0.1, y: 0.1, width: 0.8, height: 0.8 },
      rotation: 0,
    });
    return (
      <VStack gap="sm" style={{ maxWidth: 360, width: "100%" }}>
        <CropRotateEditor source={foto("Fiş", 200)} alt="Fiş" imageAspectRatio={3 / 4} maxStageHeight={320} value={value} onValueChange={setValue} />
        <Text variant="caption">{JSON.stringify(value)}</Text>
      </VStack>
    );
  },
};

export const FotografSeridi: Story = {
  render: () => {
    const [items, setItems] = React.useState<PhotoStripItem[]>([
      { id: "1", source: foto("Ön", 250, 300, 300), alt: "Önden" },
      { id: "2", source: foto("Arka", 290, 300, 300), alt: "Arkadan" },
      { id: "3", source: foto("Etiket", 20, 300, 300), alt: "Etiket" },
    ]);
    const n = React.useRef(4);
    return (
      <PhotoStrip
        value={items}
        onValueChange={setItems}
        max={5}
        onAdd={() => {
          const id = String(n.current++);
          setItems((prev) => [...prev, { id, source: foto(`#${id}`, 120, 300, 300), alt: `Fotoğraf ${id}` }]);
        }}
      />
    );
  },
};
