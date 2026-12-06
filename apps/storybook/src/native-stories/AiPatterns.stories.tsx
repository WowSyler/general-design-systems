import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AiBadge, ConfidenceHint, InsightCard, Input, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = {
  title: "Native/AI kalıpları",
  component: InsightCard,
  ...nativeMeta,
  args: {},
} satisfies Meta<typeof InsightCard>;
export default meta;

/** InspectRelease kararı — karar çipi, güven, risk, gerekçeler, aksiyonlar. */
export const InsightKarti: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <InsightCard
        title="Checkout · Ödeme butonu"
        summary="Birincil buton rengi değişmiş; kontrast 4.1:1'e düştü."
        verdict={{ label: "Hata", tone: "destructive" }}
        confidence={0.91}
        riskScore={72}
        reasons={["Token dışı renk", "WCAG AA altında"]}
        onAccept={() => undefined}
        onReject={() => undefined}
      />
      <InsightCard
        title="Haftalık cilt analizi"
        summary="T bölgesinde nem düşük."
        verdict={{ label: "İyileşme", tone: "success" }}
        confidence={0.55}
        riskScore={18}
      />
    </VStack>
  ),
};

export const YuklemeVeAkis: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <InsightCard title="Dolap stilist" loading />
      <InsightCard title="Dolap stilist" summary="Bej keten pantolon ile lacivert gömlek " streaming onAccept={() => undefined} />
    </VStack>
  ),
};

/** Fisly fiş alanları — güven seviyeleri ve doğrulama. */
export const GuvenIpucu: StoryObj<typeof meta> = {
  render: () => {
    const [verified, setVerified] = React.useState(false);
    return (
      <VStack gap="md">
        <ConfidenceHint confidence={0.96} showWhenHigh>
          <Input label="Mağaza" value="Migros" onChangeText={() => undefined} />
        </ConfidenceHint>
        <ConfidenceHint confidence={0.7} onVerify={() => undefined}>
          <Input label="Tarih" value="12.11.2026" onChangeText={() => undefined} />
        </ConfidenceHint>
        <ConfidenceHint confidence={0.38} verified={verified} onVerify={() => setVerified(true)}>
          <Input label="Toplam" value="₺342,50" onChangeText={() => undefined} />
        </ConfidenceHint>
      </VStack>
    );
  },
};

export const AiRozeti: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="sm">
      <AiBadge />
      <AiBadge size="md" />
      <AiBadge variant="solid" />
      <AiBadge variant="solid" size="md" hideIcon />
    </VStack>
  ),
};
