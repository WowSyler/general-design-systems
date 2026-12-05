import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowUpRight,
  Car,
  Globe,
  HardDrive,
  Home,
  ShoppingCart,
  Sparkles,
  Users,
  Utensils,
  Zap,
} from "lucide-react";

import { Button, Meter, USAGE_THRESHOLDS } from "@wowsyler/ds-ui";

const meta: Meta<typeof Meter> = {
  title: "Data/Meter",
  component: Meter,
};

export default meta;
type Story = StoryObj<typeof Meter>;

/** Tarif: TRY tutar biçimi (bütçe — eski BudgetBar/BudgetRing). */
const tl = (v: number) =>
  v.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });

/* ------------------------------------------------------------------ Çubuk */

/** Etiketli yatay çubuk (eski MetricBar). */
export const Cubuk: Story = {
  args: {
    label: "Nem",
    value: 72,
    tone: "primary",
    className: "max-w-sm",
  },
};

export const CubukTonlar: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <Meter label="Nem" value={72} tone="primary" />
      <Meter label="Elastikiyet" value={58} tone="success" />
      <Meter label="Gözenek Görünümü" value={41} tone="warning" />
      <Meter label="Kızarıklık" value={23} tone="destructive" />
      <Meter label="Cilt Tonu Eşitliği" value={66} tone="info" />
      <Meter label="Nötr" value={50} tone="neutral" />
    </div>
  ),
};

export const CubukBoyutlar: Story = {
  render: () => (
    <div className="max-w-sm space-y-3">
      <Meter label="Nem (sm)" value={72} size="sm" tone="primary" />
      <Meter label="Elastikiyet (md)" value={58} size="md" tone="success" />
      <Meter label="Kolajen (lg)" value={84} size="lg" tone="primary" />
    </div>
  ),
};

/** Özel değer metni (eski MetricBar `displayValue`). */
export const CubukOzelDeger: Story = {
  args: {
    label: "Kolajen Skoru",
    value: 84,
    valueLabel: "8,4 / 10",
    tone: "success",
    className: "max-w-sm",
  },
};

export const CubukGorunumler: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <Meter label="default" value={68} />
      <Meter label="gradient" value={68} appearance="gradient" />
      <Meter label="glow" value={68} appearance="glow" />
    </div>
  ),
};

/** Eşik tonları: >%80 warning, >=%100 destructive. */
export const CubukEsikler: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <Meter label="CPU" value={55} thresholds={USAGE_THRESHOLDS} />
      <Meter label="Bellek" value={86} thresholds={USAGE_THRESHOLDS} />
      <Meter label="Disk" value={100} thresholds={USAGE_THRESHOLDS} />
    </div>
  ),
};

/* --------------------------------------------- Kota kartı (eski QuotaMeter) */

export const KotaNormal: Story = {
  args: {
    variant: "card",
    thresholds: USAGE_THRESHOLDS,
    label: "Depolama",
    value: 4.1,
    max: 10,
    unit: "GB",
    icon: <HardDrive />,
    className: "max-w-sm",
  },
};

export const KotaEsikUyarisi: Story = {
  args: {
    variant: "card",
    thresholds: USAGE_THRESHOLDS,
    label: "Bant genişliği",
    value: 8.6,
    max: 10,
    unit: "GB",
    icon: <Globe />,
    className: "max-w-sm",
    action: (
      <Button variant="outline" size="sm" className="w-full">
        <ArrowUpRight />
        Planı yükselt
      </Button>
    ),
  },
};

export const KotaLimitAsildi: Story = {
  args: {
    variant: "card",
    thresholds: USAGE_THRESHOLDS,
    label: "Fonksiyon çağrısı",
    value: 1_240_000,
    max: 1_000_000,
    unit: "istek",
    icon: <Zap />,
    className: "max-w-sm",
    action: (
      <Button size="sm" className="w-full">
        <ArrowUpRight />
        Pro plana geç
      </Button>
    ),
  },
};

export const KotaKoltuk: Story = {
  args: {
    variant: "card",
    thresholds: USAGE_THRESHOLDS,
    label: "Ekip koltuğu",
    value: 5,
    max: 5,
    unit: "koltuk",
    icon: <Users />,
    className: "max-w-sm",
    actionOnAlert: true,
    action: (
      <Button variant="outline" size="sm" className="w-full">
        <ArrowUpRight />
        Koltuk ekle
      </Button>
    ),
  },
};

export const DeployLensFaturaPaneli: Story = {
  render: () => (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <Meter variant="card" thresholds={USAGE_THRESHOLDS} label="Depolama" value={4.1} max={10} unit="GB" icon={<HardDrive />} />
      <Meter variant="card" thresholds={USAGE_THRESHOLDS} label="Bant genişliği" value={8.6} max={10} unit="GB" icon={<Globe />} />
      <Meter
        variant="card"
        thresholds={USAGE_THRESHOLDS}
        label="Fonksiyon çağrısı"
        value={1_240_000}
        max={1_000_000}
        unit="istek"
        icon={<Zap />}
        action={
          <Button size="sm" className="w-full">
            <ArrowUpRight />
            Pro plana geç
          </Button>
        }
      />
      <Meter variant="card" thresholds={USAGE_THRESHOLDS} label="Ekip koltuğu" value={4} max={5} unit="koltuk" icon={<Users />} />
    </div>
  ),
};

/* -------------------------------------------- Bütçe satırı (eski BudgetBar) */

export const ButceSatiri: Story = {
  args: {
    variant: "row",
    thresholds: USAGE_THRESHOLDS,
    format: tl,
    label: "Yemek",
    value: 2340,
    max: 4000,
    icon: <Utensils />,
    className: "max-w-md",
  },
};

export const ButceSatiriEsikUyarisi: Story = {
  args: {
    variant: "row",
    thresholds: USAGE_THRESHOLDS,
    format: tl,
    label: "Market",
    value: 3680,
    max: 4000,
    icon: <ShoppingCart />,
    className: "max-w-md",
  },
};

export const ButceSatiriLimitAsildi: Story = {
  args: {
    variant: "row",
    thresholds: USAGE_THRESHOLDS,
    format: tl,
    label: "Yakıt",
    value: 5240,
    max: 4000,
    icon: <Car />,
    className: "max-w-md",
  },
};

export const FislyKategoriListesi: Story = {
  render: () => (
    <div className="w-full max-w-md divide-y divide-border rounded-xl border border-border bg-card p-2 shadow-sm">
      {[
        { label: "Kira", value: 12500, max: 12500, icon: <Home /> },
        { label: "Yemek", value: 2340, max: 4000, icon: <Utensils /> },
        { label: "Market", value: 3680, max: 4000, icon: <ShoppingCart /> },
        { label: "Yakıt", value: 5240, max: 4000, icon: <Car /> },
        { label: "Eğlence", value: 720, max: 2500, icon: <Sparkles /> },
      ].map((row) => (
        <Meter key={row.label} variant="row" thresholds={USAGE_THRESHOLDS} format={tl} {...row} />
      ))}
    </div>
  ),
};

/* ------------------------------------------- Halka (eski ProgressRing) */

export const Halka: Story = {
  args: {
    shape: "ring",
    value: 62,
    tone: "warning",
  },
};

export const HalkaGlowScanSkoru: Story = {
  args: {
    shape: "ring",
    value: 84,
    label: "GlowScan skoru",
    valueLabel: (
      <span className="flex flex-col items-center leading-none">
        <span className="text-xl font-bold">8.4</span>
        <span className="mt-1 text-[10px] font-normal text-muted-foreground">/ 10</span>
      </span>
    ),
    diameter: 120,
    strokeWidth: 10,
  },
};

export const HalkaTonlar: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <Meter shape="ring" value={84} tone="primary" />
      <Meter shape="ring" value={100} tone="success" />
      <Meter shape="ring" value={62} tone="warning" />
      <Meter shape="ring" value={18} tone="destructive" />
      <Meter shape="ring" value={45} diameter={56} strokeWidth={6} />
      <Meter shape="ring" value={70} appearance="gradient" />
    </div>
  ),
};

/* ----------------------------------- Parıltılı halka (eski StatRing) */

export const HalkaGlow: Story = {
  args: {
    shape: "ring",
    appearance: "glow",
    value: 84,
    label: "Cilt Sağlığı",
  },
};

export const HalkaGlowOzelEtiket: Story = {
  args: {
    shape: "ring",
    appearance: "glow",
    value: 91,
    diameter: 160,
    valueLabel: (
      <span className="flex flex-col items-center leading-none">
        <span className="font-display text-3xl font-bold tabular-nums">A+</span>
        <span className="mt-1 text-[10px] font-medium text-muted-foreground">Performans</span>
      </span>
    ),
    label: "GlowScan raporu",
  },
};

export const HalkaGlowIkili: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-8">
      <Meter shape="ring" appearance="glow" value={84} label="Cilt Sağlığı" />
      <Meter shape="ring" appearance="glow" value={62} label="Nem dengesi" />
    </div>
  ),
};

/* ------------------------------------ Bütçe halkası (eski BudgetRing) */

const budgetRing = {
  shape: "ring",
  variant: "summary",
  tone: "success",
  thresholds: USAGE_THRESHOLDS,
  format: tl,
} as const;

export const ButceHalkasi: Story = {
  args: { ...budgetRing, label: "Market", value: 2340, max: 4000 },
};

export const ButceHalkasiUyariEsigi: Story = {
  args: { ...budgetRing, label: "Ulaşım", value: 1720, max: 2000 },
};

export const ButceHalkasiAsim: Story = {
  args: { ...budgetRing, label: "Yeme İçme", value: 3150, max: 2500 },
};

export const AylikGenelButce: Story = {
  args: { ...budgetRing, label: "Aylık Toplam Bütçe", value: 8450, max: 15000, diameter: 200 },
};
