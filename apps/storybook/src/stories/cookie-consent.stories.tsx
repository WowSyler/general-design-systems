import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button, CookieConsentBanner, CookiePreferencesDialog, type CookieConsentValue } from "@wowsyler/ds-ui";

const meta: Meta<typeof CookieConsentBanner> = {
  title: "Composites/CookieConsent",
  component: CookieConsentBanner,
  args: { position: "static", onAccept: () => undefined, onReject: () => undefined, onManage: () => undefined },
};

export default meta;
type Story = StoryObj<typeof CookieConsentBanner>;

const policyLink = <a href="#cerez-politikasi">Çerez politikası</a>;
const categories = [
  { id: "necessary", title: "Zorunlu", description: "Oturum ve güvenlik için gerekir.", required: true },
  { id: "analytics", title: "Analitik", description: "Sayfaların nasıl kullanıldığını ölçer." },
  { id: "marketing", title: "Pazarlama", description: "Reklamların etkisini ölçer." },
];

/** Alta yapışık bant (burada `position="static"`). Kabul ve ret eşit ağırlıktadır. */
export const Bant: Story = { args: { policyLink } };

/** Yüzen kart; karar daha önce verildiği için kapatılabilir. */
export const Kart: Story = {
  args: { variant: "card", policyLink, decisionVariant: "outline", onDismiss: () => undefined },
  render: (args) => (
    <div className="max-w-md">
      <CookieConsentBanner {...args} />
    </div>
  ),
};

/** 0.13 — çerçeveli yönet düğmesi, 16px başlık, pencere yerine adlı sayfa bölgesi. */
export const CerceveliYonet: Story = {
  args: { policyLink, headingLevel: 2, titleSize: "md", manageVariant: "outline", landmark: true, label: "Çerez bildirimi" },
};

/** Tercih penceresi açık. */
export const Tercihler: Story = {
  render: () => (
    <CookiePreferencesDialog defaultOpen categories={categories} value={{ analytics: true }} onSave={() => undefined} policyLink={policyLink} />
  ),
};

function Flow() {
  const [saved, setSaved] = React.useState<CookieConsentValue | null>(null);
  const [managing, setManaging] = React.useState(false);
  const all = (allowed: boolean) => setSaved({ necessary: true, analytics: allowed, marketing: allowed });
  return (
    <div className="space-y-4">
      <Button variant="outline" onClick={() => setManaging(true)}>
        Çerez tercihleri
      </Button>
      <CookieConsentBanner
        position="static"
        open={saved === null}
        onAccept={() => all(true)}
        onReject={() => all(false)}
        onManage={() => setManaging(true)}
      />
      <CookiePreferencesDialog
        open={managing}
        onOpenChange={setManaging}
        categories={categories}
        value={saved ?? undefined}
        onSave={setSaved}
        showBulkActions
      />
    </div>
  );
}

/** Bant + tercih penceresi birlikte; tercih uygulamada saklanır. */
export const TamAkis: Story = { render: () => <Flow /> };

/**
 * 0.12 — başlık `h2`, önce "Tercihleri yönet", telefonda tek sıra düğme. `autoFocus` ile birlikte
 * `initialFocus="manage"` ilk odağı o düğmeye verir.
 */
export const SiraVeYerlesim: Story = {
  args: { policyLink, headingLevel: 2, actionOrder: ["manage", "reject", "accept"], mobileActions: "row" },
};
