import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AlertTriangle,
  ExternalLink,
  Gift,
  Info,
  RefreshCw,
  Rocket,
  RotateCcw,
  Sparkles,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle, Button } from "@wowsyler/ds-ui";

const meta: Meta<typeof Alert> = {
  title: "Primitives/Alert",
  component: Alert,
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  render: () => (
    <Alert className="max-w-lg">
      <Info className="size-4" />
      <AlertTitle>Analiz hazır</AlertTitle>
      <AlertDescription>
        GlowScan cilt analiziniz tamamlandı. Nem skorunuz geçen aya göre %12
        arttı — önerilen bakım rutinini profilinizden görebilirsiniz.
      </AlertDescription>
    </Alert>
  ),
};

export const Destructive: Story = {
  render: () => (
    <Alert tone="destructive" className="max-w-lg">
      <AlertTriangle className="size-4" />
      <AlertTitle>Deploy karşılaştırması başarısız</AlertTitle>
      <AlertDescription>
        DeployLens, production ortamının ekran görüntüsünü alamadı. Hedef URL
        yanıt vermiyor olabilir; erişimi kontrol edip yeniden deneyin.
      </AlertDescription>
    </Alert>
  ),
};

export const WithoutIcon: Story = {
  name: "Simgesiz",
  render: () => (
    <Alert className="max-w-lg">
      <AlertTitle>Fiş taraması sıraya alındı</AlertTitle>
      <AlertDescription>
        Yüklediğiniz 4 fiş işleniyor. Kategoriler otomatik atandığında
        bildirim alacaksınız.
      </AlertDescription>
    </Alert>
  ),
};

/* ------------------------------------------------------------------ */
/* appearance="callout" — eski AlertCallout                            */
/* ------------------------------------------------------------------ */

export const CalloutTumTonlar: Story = {
  name: "Callout / Tüm tonlar",
  render: () => (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Alert
        appearance="callout"
        tone="info"
        title="Yeni sürüm hazır"
        description="DeployLens 2.4 yayında. Değişiklik günlüğünü inceleyerek yeni izleme panellerini keşfedin."
      />
      <Alert
        appearance="callout"
        tone="success"
        title="Dağıtım tamamlandı"
        description="production ortamına yapılan dağıtım 42 saniyede başarıyla sonuçlandı."
      />
      <Alert
        appearance="callout"
        tone="warning"
        title="Kota sınırına yaklaşıyorsunuz"
        description="Bu ay kullanılabilir derleme dakikalarınızın %85’ini tükettiniz."
      />
      <Alert
        appearance="callout"
        tone="destructive"
        title="Bağlantı kurulamadı"
        description="Veritabanı sunucusuna erişilemiyor. Bağlantı ayarlarınızı kontrol edip tekrar deneyin."
      />
      <Alert
        appearance="callout"
        tone="neutral"
        title="İpucu"
        description="Klavye kısayolları için ⌘K tuşlarına basarak komut paletini açabilirsiniz."
      />
      <Alert
        appearance="callout"
        tone="primary"
        title="Yeni özellik"
        description="Fisly artık e-arşiv faturalarını da okuyabiliyor."
      />
    </div>
  ),
};

export const CalloutFormDogrulama: Story = {
  name: "Callout / Form doğrulama",
  render: () => (
    <div className="w-full max-w-md">
      <Alert
        appearance="callout"
        tone="destructive"
        title="Formu gönderemedik"
        description="Girdiğiniz e-posta adresi geçersiz görünüyor ve şifre alanı boş bırakılamaz. Lütfen bilgileri kontrol edin."
        action={
          <Button size="sm" variant="outline">
            <RotateCcw className="size-3.5" />
            Alanları düzenle
          </Button>
        }
      />
    </div>
  ),
};

export const CalloutKapatilabilir: Story = {
  name: "Callout / Kapatılabilir",
  render: () => (
    <div className="w-full max-w-md">
      <Alert
        appearance="callout"
        tone="success"
        dismissible
        title="Fişiniz kaydedildi"
        description="Fisly, harcamayı ‘Market’ kategorisine otomatik olarak sınıflandırdı. Dilerseniz düzenleyebilirsiniz."
        onDismiss={() => {}}
      />
    </div>
  ),
};

export const CalloutAksiyonlu: Story = {
  name: "Callout / Aksiyonlu",
  render: () => (
    <div className="w-full max-w-md">
      <Alert
        appearance="callout"
        tone="info"
        title="Cilt analiziniz güncellendi"
        description="GlowScan, son fotoğrafınıza göre bakım rutininizi yeniledi. Yeni önerileri görüntüleyebilirsiniz."
        action={
          <>
            <Button size="sm">Önerileri gör</Button>
            <Button size="sm" variant="ghost">
              <RefreshCw className="size-3.5" />
              Yeniden tara
            </Button>
          </>
        }
      />
    </div>
  ),
};

/* ------------------------------------------------------------------ */
/* appearance="banner" + ton — eski AlertCallout appearance="banner"    */
/* ------------------------------------------------------------------ */

export const BannerSistem: Story = {
  name: "Banner / Sistem (tonlu)",
  render: () => (
    <div className="w-full overflow-hidden rounded-lg border">
      <Alert
        appearance="banner"
        tone="warning"
        dismissible
        title="Planlı bakım çalışması"
        description="Randevu servisleri 20 Temmuz 03:00–04:00 arasında geçici olarak kullanılamayacak."
        action={
          <Button size="sm" variant="ghost">
            Ayrıntılar
            <ExternalLink className="size-3.5" />
          </Button>
        }
        onDismiss={() => {}}
      />
      <div className="bg-background px-5 py-8 text-sm text-muted-foreground">
        Sayfa içeriği bannerın hemen altında akmaya devam eder.
      </div>
    </div>
  ),
};

/* ------------------------------------------------------------------ */
/* appearance="banner" tone="primary" — eski AnnouncementBar            */
/* ------------------------------------------------------------------ */

/** Randevu kampanya duyurusu — ikon, aksiyon linki ve kapatma butonu. */
export const DuyuruRandevuKampanya: Story = {
  name: "Duyuru / Randevu kampanya",
  render: () => (
    <Alert
      appearance="banner"
      icon={<Gift className="size-4" aria-hidden="true" />}
      link={{ label: "Kodu kopyala: YAZSEZON", href: "#" }}
      dismissible
      onDismiss={() => {}}
    >
      Yaz sezonuna özel: ilk 3 ay Randevu Pro'da %50 indirim.
    </Alert>
  ),
};

/** DeployLens sürüm duyurusu. */
export const DuyuruDeployLensSurum: Story = {
  name: "Duyuru / DeployLens sürüm",
  render: () => (
    <Alert
      appearance="banner"
      icon={<Rocket className="size-4" aria-hidden="true" />}
      link={{ label: "Sürüm notları", href: "#" }}
      dismissible
      onDismiss={() => {}}
    >
      DeployLens 3.0 yayında: canlı dağıtım izleme ve otomatik geri alma.
    </Alert>
  ),
};

/** Sade duyuru — aksiyon ve kapatma olmadan, yalnızca parıltı. */
export const DuyuruSade: Story = {
  name: "Duyuru / Sade",
  render: () => (
    <Alert appearance="banner" icon={<Sparkles className="size-4" aria-hidden="true" />}>
      Fisly artık e-arşiv faturalarını da destekliyor.
    </Alert>
  ),
};

/** Parıltı katmanı kapalı, kapatılabilir sürüm. */
export const DuyuruParıltısızKapatılabilir: Story = {
  name: "Duyuru / Parıltısız, kapatılabilir",
  render: () => (
    <Alert
      appearance="banner"
      effect="none"
      link={{ label: "Detaylar", href: "#" }}
      dismissible
      onDismiss={() => {}}
    >
      Dolap'ta kargo ücretleri bu hafta sonu tüm ilanlarda ücretsiz.
    </Alert>
  ),
};

/* ------------------------------------------------------------------ */
/* appearance="banner" size="sm" role="status" — eski PromoBanner       */
/* ------------------------------------------------------------------ */

export const KampanyaBandi: Story = {
  name: "Kampanya bandı / Aksiyonlu",
  parameters: { layout: "fullscreen" },
  render: () => (
    <Alert
      appearance="banner"
      size="sm"
      role="status"
      action={
        <Button size="sm" variant="secondary" className="h-7 rounded-full px-3 text-xs">
          Hemen Geç
        </Button>
      }
      dismissible
      onDismiss={() => {
        console.log("Kampanya bandı kapatıldı");
      }}
    >
      Yaz kampanyası: Randevu Pro'ya yıllık geçişte 2 ay hediye! 31 Temmuz'a kadar geçerli.
    </Alert>
  ),
};

export const KampanyaBandiSade: Story = {
  name: "Kampanya bandı / Sade",
  parameters: { layout: "fullscreen" },
  render: () => (
    <Alert appearance="banner" size="sm" role="status">
      GlowScan v2 yayında: yeni gözenek analizi ve haftalık gelişim grafiği.
    </Alert>
  ),
};
