import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Archive, PackageSearch, RotateCcw, Trash2 } from "lucide-react";

import {
  Badge,
  DataTable,
  StateView,
  type DataTableColumn,
} from "@wowsyler/ds-ui";

/**
 * DataTable — birleşik tablo (Faz 3). Eski DataTable (variant="simple"),
 * DataTableAdvanced (variant="advanced") ve ResponsiveTable
 * (mobileLayout="cards") görünümlerinin tamamı bu dosyada.
 */

interface BuildRow {
  id: string;
  build: string;
  ortam: string;
  durum: "basarili" | "uyari" | "hata";
  tarih: string;
}

const durumBadge: Record<BuildRow["durum"], React.ReactNode> = {
  basarili: <Badge variant="success">Başarılı</Badge>,
  uyari: <Badge variant="warning">Uyarı</Badge>,
  hata: <Badge variant="destructive-soft">Hata</Badge>,
};

const columns: DataTableColumn<BuildRow>[] = [
  { key: "build", header: "Build" },
  { key: "ortam", header: "Ortam" },
  {
    key: "durum",
    header: "Durum",
    cell: (row) => durumBadge[row.durum],
  },
  { key: "tarih", header: "Tarih", align: "right" },
];

const builds: BuildRow[] = [
  {
    id: "b-2481",
    build: "#2481 · feat/canary-rollout",
    ortam: "Production",
    durum: "basarili",
    tarih: "18 Tem 2026 14:32",
  },
  {
    id: "b-2480",
    build: "#2480 · fix/env-diff-cache",
    ortam: "Staging",
    durum: "uyari",
    tarih: "18 Tem 2026 11:05",
  },
  {
    id: "b-2479",
    build: "#2479 · chore/deps-bump",
    ortam: "Staging",
    durum: "hata",
    tarih: "17 Tem 2026 19:48",
  },
  {
    id: "b-2478",
    build: "#2478 · feat/preview-links",
    ortam: "Preview",
    durum: "basarili",
    tarih: "17 Tem 2026 16:21",
  },
  {
    id: "b-2477",
    build: "#2477 · fix/webhook-retry",
    ortam: "Production",
    durum: "basarili",
    tarih: "16 Tem 2026 09:54",
  },
];

const meta: Meta = {
  title: "Composites/DataTable",
  component: DataTable,
};

export default meta;
type Story = StoryObj;

export const BuildListesi: Story = {
  render: () => (
    <DataTable<BuildRow>
      columns={columns}
      data={builds}
      rowKey={(row) => row.id}
      caption="DeployLens — son build'ler"
    />
  ),
};

export const TiklanabilirSatirlar: Story = {
  render: () => (
    <DataTable<BuildRow>
      columns={columns}
      data={builds}
      rowKey={(row) => row.id}
      onRowClick={(row) => {
        console.log("Build detayına git:", row.id);
      }}
    />
  ),
};

export const BosDurum: Story = {
  render: () => (
    <DataTable<BuildRow>
      columns={columns}
      data={[]}
      rowKey={(row) => row.id}
      emptyState={
        <StateView
          icon={<PackageSearch className="size-6" />}
          title="Henüz build yok"
          description="Bu ortamda henüz bir dağıtım gerçekleşmedi."
          className="border-none py-4"
        />
      }
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <DataTable<BuildRow>
      columns={columns}
      data={[]}
      rowKey={(row) => row.id}
      loading
    />
  ),
};

/* =========================== variant="advanced" =========================== */

/* ------------------------------- DeployLens ------------------------------- */

interface DeployRow {
  id: string;
  dagitim: string;
  ortam: "Production" | "Staging" | "Preview";
  durum: "basarili" | "uyari" | "hata";
  sureSn: number;
  tarihISO: string;
}

const durumRozet: Record<DeployRow["durum"], React.ReactNode> = {
  basarili: <Badge variant="success">Başarılı</Badge>,
  uyari: <Badge variant="warning">Uyarı</Badge>,
  hata: <Badge variant="destructive-soft">Hata</Badge>,
};

function sureBicimle(sn: number): string {
  const dakika = Math.floor(sn / 60);
  const saniye = sn % 60;
  return dakika > 0 ? `${dakika}dk ${saniye}sn` : `${saniye}sn`;
}

function tarihBicimle(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const deployKolonlari: DataTableColumn<DeployRow>[] = [
  {
    key: "dagitim",
    header: "Dağıtım",
    accessor: (row) => (
      <span className="font-medium tabular-nums text-foreground">
        {row.dagitim}
      </span>
    ),
    sortable: true,
    sortAccessor: (row) => row.dagitim,
  },
  {
    key: "ortam",
    header: "Ortam",
    accessor: (row) => row.ortam,
    sortable: true,
    sortAccessor: (row) => row.ortam,
  },
  {
    key: "durum",
    header: "Durum",
    cell: (row) => durumRozet[row.durum],
  },
  {
    key: "sure",
    header: "Süre",
    align: "right",
    accessor: (row) => (
      <span className="tabular-nums text-muted-foreground">
        {sureBicimle(row.sureSn)}
      </span>
    ),
    sortable: true,
    sortAccessor: (row) => row.sureSn,
  },
  {
    key: "tarih",
    header: "Tarih",
    align: "right",
    accessor: (row) => (
      <span className="tabular-nums text-muted-foreground">
        {tarihBicimle(row.tarihISO)}
      </span>
    ),
    sortable: true,
    sortAccessor: (row) => row.tarihISO,
  },
];

const deployVerisi: DeployRow[] = [
  {
    id: "b-2481",
    dagitim: "#2481 feat/canary-rollout",
    ortam: "Production",
    durum: "basarili",
    sureSn: 102,
    tarihISO: "2026-07-18T14:32:00",
  },
  {
    id: "b-2480",
    dagitim: "#2480 fix/env-diff-cache",
    ortam: "Staging",
    durum: "uyari",
    sureSn: 148,
    tarihISO: "2026-07-18T11:05:00",
  },
  {
    id: "b-2479",
    dagitim: "#2479 chore/deps-bump",
    ortam: "Staging",
    durum: "hata",
    sureSn: 47,
    tarihISO: "2026-07-17T19:48:00",
  },
  {
    id: "b-2478",
    dagitim: "#2478 feat/preview-links",
    ortam: "Preview",
    durum: "basarili",
    sureSn: 211,
    tarihISO: "2026-07-17T16:21:00",
  },
  {
    id: "b-2477",
    dagitim: "#2477 fix/webhook-retry",
    ortam: "Production",
    durum: "basarili",
    sureSn: 89,
    tarihISO: "2026-07-16T09:54:00",
  },
];

/* --------------------------------- Fisly ---------------------------------- */

interface IslemRow {
  id: string;
  aciklama: string;
  kategori: string;
  tutar: number;
  tarihISO: string;
}

const islemKolonlari: DataTableColumn<IslemRow>[] = [
  {
    key: "aciklama",
    header: "İşlem",
    accessor: (row) => (
      <span className="font-medium text-foreground">{row.aciklama}</span>
    ),
    sortable: true,
    sortAccessor: (row) => row.aciklama,
  },
  {
    key: "kategori",
    header: "Kategori",
    accessor: (row) => (
      <Badge variant="secondary" className="font-normal">
        {row.kategori}
      </Badge>
    ),
  },
  {
    key: "tutar",
    header: "Tutar",
    align: "right",
    cell: (row) => (
      <span
        className={
          row.tutar < 0
            ? "font-semibold tabular-nums text-destructive"
            : "font-semibold tabular-nums text-success"
        }
      >
        {row.tutar.toLocaleString("tr-TR", {
          style: "currency",
          currency: "TRY",
          signDisplay: "always",
        })}
      </span>
    ),
    sortable: true,
    sortAccessor: (row) => row.tutar,
  },
  {
    key: "tarih",
    header: "Tarih",
    align: "right",
    accessor: (row) => (
      <span className="tabular-nums text-muted-foreground">
        {new Date(row.tarihISO).toLocaleDateString("tr-TR", {
          day: "2-digit",
          month: "short",
        })}
      </span>
    ),
    sortable: true,
    sortAccessor: (row) => row.tarihISO,
  },
];

const islemVerisi: IslemRow[] = [
  { id: "i-01", aciklama: "Migros market alışverişi", kategori: "Market", tutar: -842.5, tarihISO: "2026-07-19" },
  { id: "i-02", aciklama: "Freelance ödeme — Dolap", kategori: "Gelir", tutar: 12500, tarihISO: "2026-07-18" },
  { id: "i-03", aciklama: "Spotify Premium", kategori: "Abonelik", tutar: -59.99, tarihISO: "2026-07-17" },
  { id: "i-04", aciklama: "Shell akaryakıt", kategori: "Ulaşım", tutar: -1350, tarihISO: "2026-07-16" },
  { id: "i-05", aciklama: "Kira iadesi", kategori: "Gelir", tutar: 2000, tarihISO: "2026-07-15" },
  { id: "i-06", aciklama: "Trendyol sipariş", kategori: "Alışveriş", tutar: -487.9, tarihISO: "2026-07-14" },
  { id: "i-07", aciklama: "Elektrik faturası", kategori: "Fatura", tutar: -623.4, tarihISO: "2026-07-13" },
  { id: "i-08", aciklama: "Kahve — Kronotrop", kategori: "Yeme-İçme", tutar: -145, tarihISO: "2026-07-12" },
  { id: "i-09", aciklama: "Danışmanlık faturası", kategori: "Gelir", tutar: 8750, tarihISO: "2026-07-11" },
  { id: "i-10", aciklama: "Netflix", kategori: "Abonelik", tutar: -149.99, tarihISO: "2026-07-10" },
];

/**
 * DeployLens dağıtımları: sıralanabilir başlıklar, satır seçimi ve seçili
 * satırlar için toplu işlem çubuğu. Süre kolonuna göre sayısal sıralamayı
 * ve tümünü-seç kutusunu deneyin.
 */
export const DeployDagitimlari: Story = {
  parameters: { layout: "padded" },
  render: () => {
    const [secili, setSecili] = React.useState<string[]>(["b-2480"]);
    return (
      <DataTable<DeployRow>
        variant="advanced"
        columns={deployKolonlari}
        data={deployVerisi}
        rowKey={(row) => row.id}
        selectable
        selectedKeys={secili}
        onSelectionChange={setSecili}
        defaultSort={{ key: "tarih", direction: "desc" }}
        zebra
        onRowClick={(row) => console.log("Dağıtım detayı:", row.id)}
        caption="DeployLens — son dağıtımlar"
        bulkActions={[
          {
            id: "rollback",
            label: "Geri al",
            icon: <RotateCcw className="size-4" />,
            onClick: () => console.log("Rollback:", secili),
          },
          {
            id: "arsivle",
            label: "Arşivle",
            icon: <Archive className="size-4" />,
            onClick: () => console.log("Arşivle:", secili),
          },
          {
            id: "sil",
            label: "Sil",
            icon: <Trash2 className="size-4" />,
            variant: "destructive",
            onClick: () => setSecili([]),
          },
        ]}
      />
    );
  },
};

/**
 * Fisly işlem geçmişi: yoğun (compact) yerleşim, yapışkan başlık + kaydırma,
 * sağa hizalı tutarlar ve gelir/gider için tonlu renkler. Tutar başlığına
 * tıklayarak en büyük/küçük işlemleri sıralayın.
 */
export const FislyIslemleri: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <DataTable<IslemRow>
      variant="advanced"
      columns={islemKolonlari}
      data={islemVerisi}
      rowKey={(row) => row.id}
      density="compact"
      stickyHeader
      maxHeight={320}
      defaultSort={{ key: "tarih", direction: "desc" }}
      caption="Fisly — Temmuz işlemleri"
    />
  ),
};

/**
 * Boş durum: kayıt bulunmadığında StateView ile anlamlı bir mesaj gösterilir.
 */
export const GelismisBosDurum: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <DataTable<DeployRow>
        variant="advanced"
      columns={deployKolonlari}
      data={[]}
      rowKey={(row) => row.id}
      selectable
      emptyState={
        <StateView
          icon={<PackageSearch className="size-6" />}
          title="Henüz dağıtım yok"
          description="Bu ortamda henüz bir dağıtım gerçekleşmedi."
          className="border-none py-4"
        />
      }
    />
  ),
};

/**
 * Yükleniyor durumu: veri gelene kadar iskelet (skeleton) satırları gösterilir.
 */
export const GelismisYukleniyor: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <DataTable<IslemRow>
      variant="advanced"
      columns={islemKolonlari}
      data={[]}
      rowKey={(row) => row.id}
      selectable
      loading
      loadingRows={5}
      density="compact"
    />
  ),
};

/* ======================== mobileLayout="cards" ======================== */

/* ----------------------------- DeployLens ----------------------------- */

interface Deploy {
  id: string;
  build: string;
  ortam: string;
  durum: "basarili" | "uyari" | "hata";
  sure: string;
  tarih: string;
}

const deployDurumu: Record<Deploy["durum"], React.ReactNode> = {
  basarili: <Badge variant="success-soft">Başarılı</Badge>,
  uyari: <Badge variant="warning-soft">Uyarı</Badge>,
  hata: <Badge variant="destructive-soft">Hata</Badge>,
};

const deployColumns: DataTableColumn<Deploy>[] = [
  { key: "build", header: "Build" },
  { key: "ortam", header: "Ortam" },
  { key: "durum", header: "Durum", cell: (row) => deployDurumu[row.durum] },
  { key: "sure", header: "Süre", align: "right" },
  { key: "tarih", header: "Tarih", align: "right", hideOnMobile: true },
];

const deploys: Deploy[] = [
  {
    id: "d-2481",
    build: "#2481 · feat/canary-rollout",
    ortam: "Production",
    durum: "basarili",
    sure: "3d 12s",
    tarih: "14 Tem 2026 14:32",
  },
  {
    id: "d-2480",
    build: "#2480 · fix/env-diff-cache",
    ortam: "Staging",
    durum: "uyari",
    sure: "2d 48s",
    tarih: "14 Tem 2026 11:05",
  },
  {
    id: "d-2479",
    build: "#2479 · chore/deps-bump",
    ortam: "Staging",
    durum: "hata",
    sure: "1d 05s",
    tarih: "13 Tem 2026 19:48",
  },
  {
    id: "d-2478",
    build: "#2478 · feat/preview-links",
    ortam: "Preview",
    durum: "basarili",
    sure: "4d 20s",
    tarih: "13 Tem 2026 16:21",
  },
];

export const MobilKartDeployListesi: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div className="mx-auto max-w-4xl">
      <DataTable<Deploy>
        mobileLayout="cards"
        columns={deployColumns}
        data={deploys}
        rowKey={(row) => row.id}
        primaryColumn="build"
        caption="DeployLens — geniş ekranda tablo, mobilde kart olarak görünür."
      />
    </div>
  ),
};

/* -------------------------------- Fisly -------------------------------- */

interface Islem {
  id: string;
  aciklama: string;
  kategori: string;
  tutar: string;
  tarih: string;
}

const islemColumns: DataTableColumn<Islem>[] = [
  { key: "aciklama", header: "Açıklama" },
  { key: "kategori", header: "Kategori" },
  {
    key: "tutar",
    header: "Tutar",
    align: "right",
    cell: (row) => (
      <span className="font-semibold tabular-nums text-foreground">
        {row.tutar}
      </span>
    ),
  },
  { key: "tarih", header: "Tarih", align: "right" },
];

const islemler: Islem[] = [
  {
    id: "i-1",
    aciklama: "Migros market alışverişi",
    kategori: "Market",
    tutar: "-₺842,50",
    tarih: "14 Tem",
  },
  {
    id: "i-2",
    aciklama: "Temmuz maaşı",
    kategori: "Gelir",
    tutar: "+₺48.500,00",
    tarih: "12 Tem",
  },
  {
    id: "i-3",
    aciklama: "Spotify Premium",
    kategori: "Abonelik",
    tutar: "-₺59,99",
    tarih: "10 Tem",
  },
];

export const MobilKartTiklanabilir: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div className="mx-auto max-w-3xl">
      <DataTable<Islem>
        mobileLayout="cards"
        columns={islemColumns}
        data={islemler}
        rowKey={(row) => row.id}
        primaryColumn="aciklama"
        onRowClick={(row) => console.log("İşlem detayı:", row.id)}
        caption="Fisly — satıra/karta tıklayarak detaya gidin."
      />
    </div>
  ),
};

/* --------------------------- Yükleme & Boş --------------------------- */

export const MobilKartYuklemeVeBos: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">
          Yükleniyor
        </p>
        <DataTable<Islem>
          mobileLayout="cards"
          columns={islemColumns}
          data={[]}
          rowKey={(row) => row.id}
          primaryColumn="aciklama"
          loading
        />
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-muted-foreground">
          Boş durum
        </p>
        <DataTable<Islem>
          mobileLayout="cards"
          columns={islemColumns}
          data={[]}
          rowKey={(row) => row.id}
          primaryColumn="aciklama"
          emptyState={
            <span className="text-sm text-muted-foreground">
              Bu dönemde henüz işlem yok.
            </span>
          }
        />
      </div>
    </div>
  ),
};

/* ------------------------ Sayfalama + kolon görünürlüğü ------------------------ */

/**
 * Sayfalama (pageSize) ve tablo üstünde ColumnToggle seçicisi (columnToggle).
 * "Build" kolonu hideable=false ile kilitli.
 */
export const SayfalamaVeKolonSecici: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <DataTable<IslemRow>
      variant="advanced"
      columns={islemKolonlari.map((k) =>
        k.key === "aciklama" ? { ...k, hideable: false } : k
      )}
      data={islemVerisi}
      rowKey={(row) => row.id}
      pageSize={4}
      columnToggle
      defaultColumnVisibility={{ kategori: false }}
      toolbar={
        <h3 className="text-sm font-semibold text-foreground">
          Fisly — işlemler
        </h3>
      }
      selectable
    />
  ),
};
