import type { Meta, StoryObj } from "@storybook/react-vite";

import { InsightCard } from "@wowsyler/ds-ui";

const meta: Meta<typeof InsightCard> = {
  title: "Composites/InsightCard",
  component: InsightCard,
  decorators: [(Story) => <div className="max-w-lg"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof InsightCard>;

/** InspectRelease — görsel regresyon kararı. */
export const RegresyonKarari: Story = {
  args: {
    title: "Checkout · Ödeme butonu",
    summary: "Birincil buton rengi #2563eb → #1d4ed8 değişmiş; kontrast oranı 4.1:1'e düştü.",
    verdict: { label: "Hata", tone: "destructive" },
    confidence: 0.91,
    riskScore: 72,
    reasons: [
      "Değişiklik tasarım token'ı dışında bir renk kullanıyor",
      "Aynı PR'da tema dosyası değişmemiş",
      "WCAG AA kontrast eşiğinin altında",
    ],
    onAccept: () => {},
    onReject: () => {},
    acceptLabel: "Hata olarak işaretle",
    rejectLabel: "Bilinçli değişiklik",
  },
};

/** Bilinçli değişiklik — düşük risk. */
export const BilincliDegisiklik: Story = {
  args: {
    title: "Ana sayfa · Hero",
    summary: "Başlık metni güncellenmiş; yerleşim ve renkler aynı.",
    verdict: { label: "Bilinçli değişiklik", tone: "success" },
    confidence: 0.68,
    riskScore: 12,
    onAccept: () => {},
  },
};

/** NovaDermIQ — cilt analizi özeti, açıklama gizli. */
export const CiltAnalizi: Story = {
  args: {
    title: "Haftalık cilt analizi",
    summary: "T bölgesinde nem düşük; gözenek görünürlüğü geçen haftaya göre %8 azaldı.",
    verdict: { label: "İyileşme", tone: "info" },
    confidence: 0.45,
    reasons: ["Işık koşulları değişken", "Son 3 fotoğraf karşılaştırıldı"],
  },
};

export const Yukleniyor: Story = { args: { title: "Analiz", loading: true } };

export const Akis: Story = {
  args: {
    title: "Dolap stilist",
    summary: "Bej keten pantolon ile lacivert gömlek kombini öneriliyor; ",
    streaming: true,
    onAccept: () => {},
  },
};
