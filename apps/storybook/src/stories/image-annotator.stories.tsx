import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { DsLocaleProvider, ImageAnnotator, type ImageAnnotation } from "@wowsyler/ds-ui";

/** Sahte ekran görüntüsü (InspectRelease fark bölgeleri için). */
function ekran(w: number, h: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(220 20% 97%)"/><rect width="${w}" height="56" fill="hsl(222 30% 14%)"/><rect x="24" y="18" width="120" height="20" rx="4" fill="hsl(0 0% 100% / 0.85)"/><rect x="24" y="96" width="${w * 0.55}" height="28" rx="4" fill="hsl(222 20% 30%)"/><rect x="24" y="140" width="${w * 0.75}" height="14" rx="4" fill="hsl(222 10% 70%)"/><rect x="24" y="164" width="${w * 0.68}" height="14" rx="4" fill="hsl(222 10% 70%)"/><rect x="24" y="210" width="160" height="40" rx="8" fill="hsl(262 83% 58%)"/><rect x="${w - 340}" y="96" width="300" height="200" rx="12" fill="hsl(189 60% 85%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** Sahte yüz fotoğrafı (NovaDermIQ cilt bölgeleri için). */
function yuz(w: number, h: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="hsl(20 30% 88%)"/><ellipse cx="${w / 2}" cy="${h / 2}" rx="${w * 0.32}" ry="${h * 0.4}" fill="hsl(24 45% 72%)"/><ellipse cx="${w * 0.38}" cy="${h * 0.42}" rx="22" ry="12" fill="hsl(20 30% 30%)"/><ellipse cx="${w * 0.62}" cy="${h * 0.42}" rx="22" ry="12" fill="hsl(20 30% 30%)"/><path d="M ${w * 0.4} ${h * 0.68} Q ${w / 2} ${h * 0.74} ${w * 0.6} ${h * 0.68}" stroke="hsl(350 40% 40%)" stroke-width="6" fill="none"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const farkBolgeleri: ImageAnnotation[] = [
  { id: "r1", type: "rect", x: 0.03, y: 0.22, width: 0.5, height: 0.12, label: "Başlık 4px kaydı", tone: "destructive" },
  { id: "r2", type: "ellipse", x: 0.6, y: 0.24, width: 0.35, height: 0.45, label: "Görsel değişti", tone: "warning" },
  { id: "p1", type: "point", x: 0.12, y: 0.58, label: "CTA rengi", tone: "info" },
  {
    id: "f1",
    type: "path",
    points: [
      { x: 0.04, y: 0.42 },
      { x: 0.2, y: 0.44 },
      { x: 0.4, y: 0.41 },
      { x: 0.66, y: 0.45 },
    ],
    label: "Metin kırılımı",
    tone: "primary",
  },
];

const ciltBolgeleri: ImageAnnotation[] = [
  { id: "alin", type: "ellipse", x: 0.32, y: 0.14, width: 0.36, height: 0.14, label: "Alın: ince çizgiler", tone: "info" },
  { id: "yanak", type: "ellipse", x: 0.22, y: 0.5, width: 0.16, height: 0.14, label: "Sol yanak: kızarıklık", tone: "warning" },
  { id: "leke", type: "point", x: 0.64, y: 0.56, label: "Leke", tone: "destructive" },
];

const meta: Meta<typeof ImageAnnotator> = {
  title: "Composites/ImageAnnotator",
  component: ImageAnnotator,
  args: { src: ekran(800, 450), alt: "Sürüm 1.4 ana sayfa ekran görüntüsü", imageAspectRatio: 800 / 450, maxStageHeight: "24rem" },
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-4xl">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ImageAnnotator>;

/** InspectRelease: fark bölgelerini çiz, taşı, boyutlandır; değer 0–1 normalize. */
export const Varsayilan: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<ImageAnnotation[]>(farkBolgeleri);
    return (
      <div className="flex flex-col gap-3">
        <ImageAnnotator {...args} value={value} onValueChange={setValue} />
        <pre className="max-h-40 overflow-auto rounded-md bg-muted p-2 text-xs">{JSON.stringify(value, null, 1)}</pre>
      </div>
    );
  },
};

/** Boş başlangıç; dikdörtgen aracı seçili ve art arda çizim açık. */
export const Bos: Story = {
  args: { defaultTool: "rect", stickyTool: true, defaultTone: "destructive" },
};

/** Salt okunur: yalnızca gezinme, seçim ve yakınlaştırma. */
export const SaltOkunur: Story = {
  args: { defaultValue: farkBolgeleri, readOnly: true, defaultSelectedId: "r2" },
};

/** NovaDermIQ: cilt bölgeleri (elips + nokta), sınırlı araç ve ton seti. */
export const CiltBolgeleri: Story = {
  args: {
    src: yuz(600, 750),
    alt: "Yüz fotoğrafı",
    imageAspectRatio: 600 / 750,
    defaultValue: ciltBolgeleri,
    tools: ["ellipse", "point"],
    tones: ["info", "warning", "destructive", "success"],
    defaultTone: "warning",
  },
};

/** Liste gizli, İngilizce sözlük. */
export const Ingilizce: Story = {
  args: { defaultValue: farkBolgeleri, showList: false, alt: "Release 1.4 home page screenshot" },
  render: (args) => (
    <DsLocaleProvider locale="en">
      <ImageAnnotator {...args} />
    </DsLocaleProvider>
  ),
};
