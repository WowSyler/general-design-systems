import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Button,
  Card,
  Link,
  LockedOverlay,
  Paywall,
  PlanOptionGroup,
  QuotaBadge,
  Sheet,
  Text,
  TrialBanner,
  VStack,
} from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const plans = [
  { value: "monthly", name: "Aylık", price: "₺149,99", period: "/ay" },
  { value: "yearly", name: "Yıllık", price: "₺999,99", period: "/yıl", description: "Aylık ₺83,33", badge: "%45 tasarruf" },
  { value: "lifetime", name: "Ömür boyu", price: "₺2.499", disabled: true },
];

const meta = {
  title: "Native/Monetizasyon",
  component: Paywall,
  ...nativeMeta,
  args: { title: "Fisly Pro" },
} satisfies Meta<typeof Paywall>;
export default meta;

/** Tam ekran paywall (gövde kayar, CTA sabit). */
export const TamEkran: StoryObj<typeof meta> = {
  render: () => (
    <Paywall
      title="Fisly Pro"
      description="Sınırsız fiş tarama ve AI kategorilendirme"
      features={["Sınırsız AI fiş çıkarımı", "Bulut yedekleme", "Aylık raporlar"]}
      plans={plans}
      defaultValue="yearly"
      ctaLabel="7 gün ücretsiz dene"
      trialNote="7 gün ücretsiz, sonra ₺999,99/yıl"
      onSubscribe={() => undefined}
      onRestore={() => undefined}
      onClose={() => undefined}
      legal={<Link title="Koşullar" size="sm" tone="muted" />}
    />
  ),
};

/** Sheet içinde (snap noktaları). */
export const SheetIcinde: StoryObj<typeof meta> = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    return (
      <>
        <Button title="Paywall'ı aç" onPress={() => setOpen(true)} />
        <Sheet visible={open} onClose={() => setOpen(false)} snapPoints={["90%"]} flush>
          <Paywall title="Dolap Plus" features={["Sınırsız AI stilist"]} plans={plans} onClose={() => setOpen(false)} />
        </Sheet>
      </>
    );
  },
};

export const PlanSecenekleri: StoryObj<typeof meta> = {
  render: () => {
    const [value, setValue] = React.useState("monthly");
    return <PlanOptionGroup options={plans} value={value} onValueChange={setValue} />;
  },
};

export const DenemeVeKota: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <TrialBanner daysLeft={10} onCtaPress={() => undefined} />
      <TrialBanner daysLeft={3} onCtaPress={() => undefined} />
      <TrialBanner daysLeft={0} title="Pro" onCtaPress={() => undefined} />
      <VStack gap="sm">
        <QuotaBadge used={2} limit={10} label="AI" />
        <QuotaBadge used={9} limit={10} label="AI" />
        <QuotaBadge used={10} limit={10} label="AI" size="md" />
      </VStack>
    </VStack>
  ),
};

/**
 * 0.5.1 — QuotaBadge: `mode="remaining"` (kalan, sözlükten), `valueLabel` (görünen metni ezer;
 * `label` öneki korunur) ve `onPress` (role=button, ≥ 44pt dokunma kutusu).
 */
export const KotaKalanVeBasilabilir: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <QuotaBadge used={3} limit={5} mode="remaining" />
      <QuotaBadge used={5} limit={5} mode="remaining" label="AI" />
      <QuotaBadge used={3} limit={5} label="AI" valueLabel="Pro" />
      <QuotaBadge used={4} limit={5} mode="remaining" onPress={() => undefined} accessibilityHint="Planları gösterir" />
    </VStack>
  ),
};

export const KilitliIcerik: StoryObj<typeof meta> = {
  render: () => (
    <LockedOverlay title="Pro rapor" description="Detaylı analiz NovaDermIQ Pro ile açılır." onUnlock={() => undefined}>
      <Card>
        <Text>Nem: %42 · Gözenek: orta · Leke: düşük</Text>
      </Card>
    </LockedOverlay>
  ),
};

/**
 * 0.6 — QuotaBadge: `detail` (ikinci satır: yenilenme tarihi), `numberOfLines={0}` (uzun
 * çeviriler kesilmez) ve `live` (kullanım değişince kibar duyuru).
 */
export const KotaIkinciSatir: StoryObj<typeof meta> = {
  render: () => (
    <VStack gap="md">
      <QuotaBadge used={3} limit={5} label="AI" detail="1 Ocak'ta yenilenir" live />
      <QuotaBadge used={2} limit={5} mode="remaining" label="KI-Analysen" valueLabel="Noch 3 KI-Analysen in diesem Monat übrig" numberOfLines={0} />
      <QuotaBadge used={5} limit={5} label="AI" detail="Yenilenme: 1 Ocak" onPress={() => undefined} />
    </VStack>
  ),
};
