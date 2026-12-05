import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CalendarPlus,
  Camera,
  Clock,
  Heart,
  MessageCircle,
  Phone,
  ScanFace,
  Share2,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Truck,
} from "lucide-react";

import {
  Button,
  Checkbox,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Label,
} from "@wowsyler/ds-ui";

const meta: Meta<typeof Drawer> = {
  title: "Primitives/Drawer",
  component: Drawer,
};

export default meta;
type Story = StoryObj<typeof Drawer>;

const kategoriler = [
  { id: "elbise", etiket: "Elbise" },
  { id: "pantolon", etiket: "Pantolon" },
  { id: "ceket", etiket: "Ceket" },
  { id: "ayakkabi", etiket: "Ayakkabı" },
  { id: "aksesuar", etiket: "Aksesuar" },
];

const FilterDrawerBody = () => (
  <DrawerContent>
    <div className="mx-auto w-full max-w-sm">
      <DrawerHeader>
        <DrawerTitle>Gardırobu filtrele</DrawerTitle>
        <DrawerDescription>
          Dolabınızda görmek istediğiniz kategorileri seçin.
        </DrawerDescription>
      </DrawerHeader>
      <div className="grid gap-3 px-4">
        {kategoriler.map((kategori) => (
          <div key={kategori.id} className="flex items-center gap-2">
            <Checkbox id={`drawer-${kategori.id}`} defaultChecked={kategori.id === "elbise"} />
            <Label htmlFor={`drawer-${kategori.id}`}>{kategori.etiket}</Label>
          </div>
        ))}
      </div>
      <DrawerFooter>
        <Button>Filtreleri uygula</Button>
        <DrawerClose asChild>
          <Button variant="outline">Vazgeç</Button>
        </DrawerClose>
      </DrawerFooter>
    </div>
  </DrawerContent>
);

export const Default: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">
          <SlidersHorizontal className="mr-2 size-4" /> Filtrele
        </Button>
      </DrawerTrigger>
      <FilterDrawerBody />
    </Drawer>
  ),
};

export const Open: Story = {
  render: () => (
    <Drawer defaultOpen>
      <DrawerTrigger asChild>
        <Button variant="outline">
          <SlidersHorizontal className="mr-2 size-4" /> Filtrele
        </Button>
      </DrawerTrigger>
      <FilterDrawerBody />
    </Drawer>
  ),
};

/* ------------------------------------------------------------------ */
/* Snap noktalı alt sayfa — eski BottomSheetDraggable                   */
/* variant="sheet" + snapPoints; vaul sürükleme/snap davranışı.        */
/* ------------------------------------------------------------------ */

/** Varsayılan snap noktaları: peek / half / full. */
const SNAP_POINTS = [0.3, 0.58, 0.92];

/**
 * Dolap ürün detayı: tetikleyiciyle açılan, kavrama kolundan sürükleyerek
 * peek/half/full arasında geçen alt sayfa; sabit alt aksiyon alanı.
 */
export const SnapDolapUrunDetayi: Story = {
  name: "Snap / Dolap ürün detayı",
  render: () => (
    <div className="flex min-h-[420px] items-start justify-center p-6">
      <Drawer
        snapPoints={SNAP_POINTS}
        defaultActiveSnapPoint={SNAP_POINTS[1]}
        shouldScaleBackground={false}
      >
        <DrawerTrigger asChild>
          <Button>
            <ShoppingBag aria-hidden="true" />
            Ürün detayını aç
          </Button>
        </DrawerTrigger>
        <DrawerContent variant="sheet" className="h-full max-h-[97%]">
          <DrawerHeader>
            <DrawerTitle>Vintage Deri Ceket</DrawerTitle>
            <DrawerDescription>Kadın · M beden · Çok iyi durumda</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-content-center rounded-full bg-primary/10 text-primary [&_svg]:size-5">
                    <ShieldCheck aria-hidden="true" />
                  </span>
                  <div className="text-sm">
                    <p className="font-medium text-foreground">Güvenli ödeme koruması</p>
                    <p className="text-muted-foreground">Ürün eline ulaşana kadar askıda</p>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="mb-1.5 text-sm font-semibold text-foreground">Açıklama</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Gerçek deri, 90'lar kesim vintage ceket. Az kullanıldı, hiçbir
                  yıpranma yok. Astarı temiz, fermuarları sağlam.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Marka</p>
                  <p className="font-medium text-foreground">Belirtilmemiş</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Kargo</p>
                  <p className="flex items-center gap-1 font-medium text-foreground">
                    <Truck className="size-4 text-primary" aria-hidden="true" />
                    Alıcı öder
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Heart aria-hidden="true" />
                  Favori
                </Button>
                <Button variant="ghost" size="sm">
                  <Share2 aria-hidden="true" />
                  Paylaş
                </Button>
              </div>
            </div>
          </DrawerBody>
          <DrawerFooter>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="flex-1">
                <MessageCircle aria-hidden="true" />
                Satıcıya sor
              </Button>
              <Button className="flex-[1.6]">
                <ShoppingBag aria-hidden="true" />
                Sepete ekle · 1.450 ₺
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  ),
};

/**
 * GlowScan tarama seçenekleri: kontrollü snap (activeSnapPoint /
 * setActiveSnapPoint) ve kart zemini (surface="card").
 */
export const SnapGlowScanKontrollu: Story = {
  name: "Snap / GlowScan kontrollü",
  render: function GlowScanRender() {
    const [open, setOpen] = React.useState(false);
    const [snap, setSnap] = React.useState<number | string | null>(SNAP_POINTS[1]!);
    const etiketler = ["Peek", "Half", "Full"];
    const index = SNAP_POINTS.indexOf(snap as number);

    return (
      <div className="flex min-h-[420px] items-start justify-center p-6">
        <Button onClick={() => setOpen(true)}>
          <ScanFace aria-hidden="true" />
          Tarama seçeneklerini aç
        </Button>
        <Drawer
          open={open}
          onOpenChange={setOpen}
          snapPoints={SNAP_POINTS}
          activeSnapPoint={snap}
          setActiveSnapPoint={setSnap}
          shouldScaleBackground={false}
        >
          <DrawerContent variant="sheet" surface="card" className="h-full max-h-[97%]">
            <DrawerHeader>
              <DrawerTitle>Cilt Taraması Ayarları</DrawerTitle>
              <DrawerDescription>{`Aktif snap: ${etiketler[index] ?? "-"}`}</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  {etiketler.map((etiket, i) => (
                    <Button
                      key={etiket}
                      size="sm"
                      variant={index === i ? "default" : "outline"}
                      onClick={() => setSnap(SNAP_POINTS[i]!)}
                    >
                      {etiket}
                    </Button>
                  ))}
                </div>
                <ul className="space-y-2">
                  {[
                    { icon: <Sun aria-hidden="true" />, baslik: "Aydınlatma kontrolü", aciklama: "Doğal ışıkta en doğru sonuç" },
                    { icon: <Camera aria-hidden="true" />, baslik: "Yüksek çözünürlük", aciklama: "Gözenek ve leke analizi için" },
                    { icon: <Sparkles aria-hidden="true" />, baslik: "Yapay zekâ önerileri", aciklama: "Tarama sonrası bakım rutini öner" },
                  ].map((secenek) => (
                    <li
                      key={secenek.baslik}
                      className="flex items-center gap-3 rounded-xl border border-border p-3"
                    >
                      <span className="grid size-10 shrink-0 place-content-center rounded-full bg-primary/10 text-primary [&_svg]:size-5">
                        {secenek.icon}
                      </span>
                      <div className="min-w-0 text-sm">
                        <p className="font-medium text-foreground">{secenek.baslik}</p>
                        <p className="text-muted-foreground">{secenek.aciklama}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <Button className="w-full">
                  <ScanFace aria-hidden="true" />
                  Taramayı başlat
                </Button>
              </div>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </div>
    );
  },
};

/** Randevu hızlı aksiyon menüsü: iki snap noktalı (peek/half) kompakt sayfa. */
export const SnapRandevuHizliAksiyon: Story = {
  name: "Snap / Randevu hızlı aksiyon",
  render: () => (
    <div className="flex min-h-[420px] items-start justify-center p-6">
      <Drawer snapPoints={[0.32, 0.55]} shouldScaleBackground={false}>
        <DrawerTrigger asChild>
          <Button variant="outline">Hızlı işlemler</Button>
        </DrawerTrigger>
        <DrawerContent variant="sheet" className="h-full max-h-[97%]">
          <DrawerHeader>
            <DrawerTitle>Ayşe Yılmaz · 14:30 Randevu</DrawerTitle>
            <DrawerDescription>Saç kesimi + fön · Kuaför Deniz</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <ul className="divide-y divide-border">
              {[
                { icon: <CalendarPlus aria-hidden="true" />, baslik: "Randevuyu ertele", aciklama: "Başka bir güne taşı" },
                { icon: <Clock aria-hidden="true" />, baslik: "Hatırlatma kur", aciklama: "1 saat önce bildirim gönder" },
                { icon: <Phone aria-hidden="true" />, baslik: "Müşteriyi ara", aciklama: "0 5xx xxx xx xx" },
                { icon: <MessageCircle aria-hidden="true" />, baslik: "Mesaj gönder", aciklama: "Hazır şablonla bilgilendir" },
              ].map((aksiyon) => (
                <li key={aksiyon.baslik}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 py-3 text-start transition-colors hover:text-primary"
                  >
                    <span className="grid size-9 shrink-0 place-content-center rounded-full bg-muted text-foreground [&_svg]:size-4">
                      {aksiyon.icon}
                    </span>
                    <span className="min-w-0 text-sm">
                      <span className="block font-medium text-foreground">{aksiyon.baslik}</span>
                      <span className="block text-muted-foreground">{aksiyon.aciklama}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  ),
};

/** Açık snap'li sheet — statik yakalama ve a11y denetimi için. */
export const SnapAcik: Story = {
  name: "Snap / Açık",
  render: () => (
    <Drawer snapPoints={SNAP_POINTS} defaultOpen shouldScaleBackground={false}>
      <DrawerContent variant="sheet" className="h-full max-h-[97%]">
        <DrawerHeader>
          <DrawerTitle>Filtreler</DrawerTitle>
          <DrawerDescription>Kavrama kolunu ↑/↓ ile boyutlandırın.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="text-sm text-muted-foreground">İçerik gövdesi kaydırılabilir.</p>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  ),
};
