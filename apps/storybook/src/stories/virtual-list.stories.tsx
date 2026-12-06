import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import {
  Badge,
  Button,
  VirtualList,
  useMediaQuery,
  type VirtualListHandle,
} from "@wowsyler/ds-ui";

/**
 * VirtualList — bağımlılıksız pencereli liste. Yalnızca görünür öğeler + overscan
 * render edilir; sabit ya da ölçülen yükseklik, `scrollToIndex`, listbox klavyesi.
 */
const meta: Meta = {
  title: "Composites/VirtualList",
};

export default meta;
type Story = StoryObj;

interface Islem {
  id: string;
  aciklama: string;
  tutar: number;
  tarih: string;
  durum: "basarili" | "beklemede" | "iade";
}

const DURUMLAR: Islem["durum"][] = ["basarili", "beklemede", "iade"];
const islemler: Islem[] = Array.from({ length: 10000 }, (_, i) => ({
  id: `trx-${i + 1}`,
  aciklama: `Fiş #${String(i + 1).padStart(5, "0")} · Market alışverişi`,
  tutar: Math.round(((i * 7919) % 5000) + 25),
  tarih: `${String((i % 28) + 1).padStart(2, "0")}.11.2026`,
  durum: DURUMLAR[i % 3]!,
}));

const tl = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
const durumBadge = {
  basarili: <Badge variant="success">Başarılı</Badge>,
  beklemede: <Badge variant="warning">Beklemede</Badge>,
  iade: <Badge variant="secondary">İade</Badge>,
} as const;

/** Fisly — 10.000 işlem, sabit satır yüksekliği, scrollToIndex. */
export const SabitYukseklik: Story = {
  render: () => {
    const ref = React.useRef<VirtualListHandle>(null);
    return (
      <div className="w-full max-w-lg space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => ref.current?.scrollToIndex(0)}>
            Başa git
          </Button>
          <Button size="sm" variant="outline" onClick={() => ref.current?.scrollToIndex(4999, { align: "center" })}>
            5.000. işleme git
          </Button>
          <Button size="sm" variant="outline" onClick={() => ref.current?.scrollToIndex(islemler.length - 1)}>
            Sona git
          </Button>
        </div>
        <VirtualList
          ref={ref}
          aria-label="İşlemler"
          items={islemler}
          getKey={(t) => t.id}
          itemHeight={48}
          height={320}
          className="border"
          renderItem={(t) => (
            <div className="flex h-full items-center justify-between gap-3 border-b px-3 text-sm">
              <span className="truncate">{t.aciklama}</span>
              <span className="shrink-0 tabular-nums">{tl.format(t.tutar)}</span>
            </div>
          )}
        />
      </div>
    );
  },
};

/** Değişken (ölçülen) yükseklik — tahmini 56px, gerçek yükseklik ResizeObserver ile. */
export const OlculenYukseklik: Story = {
  render: () => (
    <VirtualList
      aria-label="Notlar"
      items={islemler.slice(0, 2000)}
      getKey={(t) => t.id}
      estimateItemHeight={56}
      height={320}
      gap={8}
      className="w-full max-w-lg border p-2"
      renderItem={(t, i) => (
        <div className="rounded-md border bg-card p-3 text-sm">
          <div className="font-medium">{t.aciklama}</div>
          {i % 3 === 0 ? (
            <p className="mt-1 text-muted-foreground">
              Bu not daha uzundur: mağaza iadesi, kasa fişi fotoğrafı ve kategori düzeltmesi içerir.
            </p>
          ) : null}
        </div>
      )}
    />
  ),
};

/**
 * Listbox — ↑/↓/Home/End/PageUp/PageDown, Enter seçer. Seçilebilir satırlar
 * dokunma hedefidir: dokunmatik cihazda (`pointer: coarse`) satır yüksekliği
 * ≥44px verilir (WCAG 2.5.5); fare/trackpad'de yoğun 36px kalır.
 */
export const Listbox: Story = {
  render: () => {
    const [secili, setSecili] = React.useState<number | null>(null);
    const coarse = useMediaQuery("(pointer: coarse)");
    return (
      <div className="w-full max-w-sm space-y-2">
        <VirtualList
          role="listbox"
          aria-label="Müşteri seç"
          items={islemler}
          getKey={(t) => t.id}
          itemHeight={coarse ? 44 : 36}
          height={240}
          className="border"
          itemClassName="px-3"
          onItemActivate={setSecili}
          renderItem={(t) => <span className="flex h-full items-center text-sm">{t.aciklama}</span>}
        />
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Seçilen: {secili === null ? "—" : islemler[secili]?.aciklama}
        </p>
      </div>
    );
  },
};

/**
 * DataTable satırları — DataTable sanallaştırmaz; binlerce satırlık tabloda aynı
 * sütun ızgarasını başlık + VirtualList satırlarıyla kurun. (Sıralama/seçim gerekirse
 * veriyi dışarıda sıralayıp `items`'a verin.)
 */
export const DataTableSatirlari: Story = {
  render: () => {
    const cols = "grid grid-cols-[1fr_7rem_6rem_7rem] items-center gap-3 px-3";
    return (
      <div className="w-full max-w-3xl overflow-hidden rounded-md border text-sm">
        <div className={`${cols} h-10 border-b bg-muted/50 font-medium text-muted-foreground`} aria-hidden="true">
          <span>Açıklama</span>
          <span className="text-end">Tutar</span>
          <span>Tarih</span>
          <span>Durum</span>
        </div>
        <VirtualList
          aria-label="İşlem tablosu (10.000 satır)"
          items={islemler}
          getKey={(t) => t.id}
          itemHeight={44}
          height={360}
          className="rounded-none"
          renderItem={(t) => (
            <div className={`${cols} h-full border-b hover:bg-muted/50`}>
              <span className="truncate">{t.aciklama}</span>
              <span className="text-end tabular-nums">{tl.format(t.tutar)}</span>
              <span>{t.tarih}</span>
              <span>{durumBadge[t.durum]}</span>
            </div>
          )}
        />
      </div>
    );
  },
};
