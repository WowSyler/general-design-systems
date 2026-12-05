import type { Meta, StoryObj } from "@storybook/react-vite";
import { LifeBuoy, Plus, Shirt } from "lucide-react";

import { Button, StateView } from "@wowsyler/ds-ui";

/**
 * StateView — birleşik boş / sonuç / hata durumu (Faz 3).
 * - size="inline" + tone="neutral": eski EmptyState görünümü
 * - size="inline" + tone (success/destructive/warning/info/primary): eski ResultState
 * - size="page" / preset (404, 500, offline, maintenance, forbidden): eski ErrorPageState
 */
const meta: Meta<typeof StateView> = {
  title: "Composites/StateView",
  component: StateView,
};

export default meta;
type Story = StoryObj<typeof StateView>;

/* ----------------------- Boş durum (eski EmptyState) ----------------------- */

export const BosHenuzKiyafetYok: Story = {
  args: {
    icon: <Shirt className="size-6" />,
    title: "Henüz kıyafet yok",
    description:
      "Gardırobunu oluşturmak için ilk kıyafetinin fotoğrafını ekle. Yapay zekâ stilistin kombin önerileri için kıyafetlerini tanısın.",
    actions: (
      <Button>
        <Plus className="mr-2 size-4" /> Kıyafet Ekle
      </Button>
    ),
  },
};

export const BosSadeceBaslik: Story = {
  args: {
    title: "Henüz kombin oluşturulmadı",
  },
};

/** preset="empty": varsayılan ikon + "Kayıt bulunamadı" başlığı. */
export const BosPreset: Story = {
  args: { preset: "empty" },
};

/* --------------------- İşlem sonucu (eski ResultState) --------------------- */

export const OdemeBasarili: Story = {
  args: {
    tone: "success",
    title: "Ödemeniz alındı",
    description:
      "Fisly Pro aboneliğiniz başlatıldı. Fatura e-posta adresinize gönderildi; fişlerinizi artık sınırsız tarayabilirsiniz.",
    actions: (
      <>
        <Button>Panele Git</Button>
        <Button variant="outline">Faturayı İndir</Button>
      </>
    ),
  },
};

export const OdemeBasarisiz: Story = {
  args: {
    tone: "destructive",
    title: "Ödeme tamamlanamadı",
    description:
      "Kartınız bankanız tarafından reddedildi. Kart bilgilerinizi kontrol edip tekrar deneyin veya farklı bir kart kullanın.",
    actions: (
      <>
        <Button>Tekrar Dene</Button>
        <Button variant="ghost">Destek ile İletişime Geç</Button>
      </>
    ),
  },
};

export const AbonelikUyarisi: Story = {
  args: {
    tone: "warning",
    title: "Aboneliğinizin süresi dolmak üzere",
    description:
      "GlowScan Premium üyeliğiniz 3 gün içinde sona erecek. Cilt analizi geçmişinize erişiminizi kaybetmemek için yenileyin.",
    actions: <Button>Aboneliği Yenile</Button>,
  },
};

export const BilgiEkrani: Story = {
  args: {
    tone: "info",
    title: "Randevunuz onay bekliyor",
    description:
      "Salon sahibi randevu talebinizi inceliyor. Onaylandığında size bildirim göndereceğiz.",
  },
};

/* ------------------- Tam sayfa (eski ErrorPageState) ------------------- */

export const SayfaBulunamadi: Story = {
  args: {
    preset: "404",
    homeHref: "/panel",
    footer: (
      <span>
        Yanlış bir bağlantıya mı geldiniz? DeployLens durum panosunu kontrol
        edin.
      </span>
    ),
  },
};

export const SayfaSunucuHatasi: Story = {
  args: {
    preset: "500",
    title: "Dağıtım tamamlanamadı",
    description:
      "DeployLens derleme sunucusunda beklenmeyen bir hata oluştu. Ekibimiz otomatik olarak bilgilendirildi; birkaç dakika sonra dağıtımı yeniden başlatabilirsiniz.",
    footer: (
      <span>Sorun devam ederse olay kimliği: DPL-2026-07-19-8842</span>
    ),
  },
};

export const SayfaCevrimdisiKalindi: Story = {
  args: {
    preset: "offline",
    title: "Bağlantınız koptu",
    description:
      "Dolap gardırobunuzu senkronize edemiyoruz. İnternet bağlantınızı kontrol edip yeniden deneyin; eklediğiniz kıyafetler çevrimiçi olunca yüklenecek.",
  },
};

export const SayfaBakimModu: Story = {
  args: {
    preset: "maintenance",
    title: "GlowScan kısa bir molada",
    description:
      "Cilt analizi motorumuzu daha isabetli hâle getirmek için planlı bakım yapıyoruz. Çalışmanın 20 dakika içinde tamamlanmasını bekliyoruz.",
    footer: <span>Tahmini bitiş: bugün 14.30</span>,
  },
};

export const SayfaErisimEngellendi: Story = {
  args: {
    preset: "forbidden",
    title: "Bu salona erişiminiz yok",
    description:
      "Randevu yönetim paneline yalnızca salon yöneticileri erişebilir. Yetki gerektiğini düşünüyorsanız işletme sahibinizle iletişime geçin.",
    secondaryAction: (
      <Button variant="ghost" size="lg">
        <LifeBuoy aria-hidden="true" />
        Destek ile İletişim
      </Button>
    ),
  },
};
