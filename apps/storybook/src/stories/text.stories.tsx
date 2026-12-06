import type { Meta, StoryObj } from "@storybook/react-vite";

import { Heading, Text, type TextVariant } from "@wowsyler/ds-ui";

const meta: Meta<typeof Text> = {
  title: "Foundations/Text",
  component: Text,
  args: { children: "Gardırobundaki her parça değer taşır." },
};

export default meta;
type Story = StoryObj<typeof Text>;

const variants: TextVariant[] = [
  "display",
  "h1",
  "h2",
  "h3",
  "h4",
  "bodyLg",
  "body",
  "bodySm",
  "label",
  "caption",
  "overline",
  "code",
];

export const Varsayilan: Story = {};

/** Token metin stilleri (`scales.textStyles`) — her satır bir `variant`. */
export const MetinStilleri: Story = {
  name: "Metin stilleri",
  render: () => (
    <div className="max-w-3xl space-y-4">
      {variants.map((v) => (
        <div key={v} className="grid grid-cols-[6rem_1fr] items-baseline gap-4">
          <Text as="span" variant="caption" tone="muted">
            {v}
          </Text>
          <Text as="span" variant={v} truncate>
            Çağrı İşletme Şubesi
          </Text>
        </div>
      ))}
    </div>
  ),
};

export const TonlarVeKirpma: Story = {
  name: "Tonlar ve kırpma",
  render: () => (
    <div className="max-w-sm space-y-2">
      {(["neutral", "muted", "primary", "success", "warning", "destructive", "info"] as const).map((t) => (
        <Text key={t} variant="bodySm" tone={t} weight="medium">
          {t} — Fisly harcama özeti
        </Text>
      ))}
      <Text variant="bodySm" lineClamp={2} tone="muted">
        GlowScan, cildinin nem, gözenek ve leke durumunu haftalık olarak takip eder; rutinini sonuçlara göre
        günceller ve sana özel ürün önerileri hazırlar. Uzun açıklamalar iki satırda kırpılır.
      </Text>
    </div>
  ),
};

/** Heading — anlamsal düzey (`level`) ile görsel boyut (`size`) bağımsızdır. */
export const BaslikDuzeyleri: Story = {
  name: "Heading: düzey ve boyut",
  render: () => (
    <div className="space-y-4">
      <Heading level={1}>h1 · varsayılan boyut</Heading>
      <Heading level={2}>h2 · varsayılan boyut</Heading>
      <Heading level={3}>h3 · varsayılan boyut</Heading>
      <Heading level={4}>h4 · varsayılan boyut</Heading>
      <Heading level={2} size="display">
        h2 · display boyutunda pazarlama başlığı
      </Heading>
      <Heading level={1} size="h4" tone="muted">
        h1 · panel içinde küçük sayfa başlığı
      </Heading>
    </div>
  ),
};
