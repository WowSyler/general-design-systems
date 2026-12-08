import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sparkles, Receipt } from "lucide-react";

import { QrCode } from "@wowsyler/ds-ui";

const meta: Meta<typeof QrCode> = {
  title: "Primitives/QrCode",
  component: QrCode,
};

export default meta;
type Story = StoryObj<typeof QrCode>;

/**
 * Randevu dijital bileti: check-in ekraninda gosterilen QR blogu.
 * Not: Desen dekoratiftir, gercek veri kodlamaz.
 */
export const RandevuCheckIn: Story = {
  args: {
    value: "randevu://checkin/RND-2026-4821",
    caption: "Salona girişte bu kodu resepsiyona okutun · Randevu #4821",
    "aria-label": "Randevu check-in QR kodu",
  },
};

/**
 * GlowScan seans kodu: merkez logolu, nokta modullu, muted tonlu varyant.
 */
export const GlowScanSeansKodu: Story = {
  args: {
    value: "glowscan://session/skin-analysis/ozan-k",
    tone: "muted",
    moduleStyle: "dots",
    size: 224,
    logo: <Sparkles className="text-primary" />,
    caption: "Cilt analizi sonuçlarını uygulamada açmak için tarayın",
    downloadLabel: "Kaydet",
    shareLabel: "Gönder",
    "aria-label": "GlowScan seans QR kodu",
  },
};

/**
 * Fisly fatura dogrulama: butonsuz, kompakt, kare modullu sade kart.
 */
export const FislyFaturaDogrulama: Story = {
  args: {
    value: "fisly://invoice/verify/2026-000731",
    size: 176,
    modules: 33,
    logo: <Receipt className="text-foreground" />,
    caption: "Fatura no: 2026-000731",
    showActions: false,
    "aria-label": "Fisly fatura doğrulama QR kodu",
  },
};

/**
 * 0.7 — Taranabilir: `scannable` ile deger gercek QR koda kodlanir (bayt kipi, hata
 * duzeltme M, sessiz bolge 4 modul). Kimlik dogrulayici (TOTP) kurulumu gibi telefonla
 * okutulacak kodlar icin.
 */
export const Taranabilir: Story = {
  args: {
    value: "otpauth://totp/Example:alice@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Example",
    scannable: true,
    size: 224,
    caption: "Kimlik doğrulayıcı uygulamanızla tarayın",
    showActions: false,
    "aria-label": "İki adımlı doğrulama kurulum QR kodu",
  },
};

/**
 * 0.7 — Taranabilir + logo: logo verilince duzey H'ye cikar; logo kodun ~%20'lik
 * merkezine yerlesir ve yalniz altindaki moduller bos kalir.
 */
export const TaranabilirLogolu: Story = {
  args: {
    value: "https://randevu.example/checkin/RND-2026-4821",
    scannable: true,
    logo: <Sparkles className="text-primary" />,
    caption: "Check-in bağlantısı · Randevu #4821",
    "aria-label": "Randevu check-in QR kodu (taranabilir)",
  },
};
