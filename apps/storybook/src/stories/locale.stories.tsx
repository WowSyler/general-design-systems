import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import {
  CursorPagination,
  DsLocaleProvider,
  PasswordInput,
  SegmentedControl,
  StateView,
  Tag,
  type DsLocale,
} from "@wowsyler/ds-ui";
import { ja } from "@wowsyler/ds-ui/locales/ja";
import { zh } from "@wowsyler/ds-ui/locales/zh";

const meta: Meta<typeof DsLocaleProvider> = {
  title: "Foundations/Locale",
  component: DsLocaleProvider,
};

export default meta;
type Story = StoryObj<typeof DsLocaleProvider>;

function Demo({ locale }: { locale: DsLocale }) {
  return (
    <DsLocaleProvider locale={locale}>
      <div className="flex w-full max-w-md flex-col gap-4">
        <PasswordInput aria-label={locale === "en" ? "Password" : "Şifre"} defaultValue="gizli" />
        <div className="flex gap-2">
          <Tag label="React" onRemove={() => {}} />
          <Tag label="Vite" onRemove={() => {}} />
        </div>
        <CursorPagination onPrevious={() => {}} onNext={() => {}} pageLabel="2" />
        <StateView preset="empty" />
      </div>
    </DsLocaleProvider>
  );
}

/** Dil değiştirici: bileşenlerin varsayılan metinleri (aria-label, boş durum, düğmeler) sözlükten gelir. */
export const DilDegistir: Story = {
  render: function Render() {
    const [locale, setLocale] = useState<DsLocale>("tr");
    return (
      <div className="flex flex-col gap-4">
        <SegmentedControl
          aria-label="Dil"
          options={[
            { value: "tr", label: "Türkçe" },
            { value: "en", label: "English" },
          ]}
          value={locale}
          onValueChange={(v) => setLocale(v as DsLocale)}
        />
        <Demo locale={locale} />
      </div>
    );
  },
};

/** İngilizce sözlük. */
export const Ingilizce: Story = { render: () => <Demo locale="en" /> };

/** `messages` ile kısmi override: yalnızca Tag kaldır etiketi değişir. */
export const KismiOverride: Story = {
  render: () => (
    <DsLocaleProvider locale="en" messages={{ tag: { remove: "Delete tag" } }}>
      <Tag label="Design" onRemove={() => {}} />
    </DsLocaleProvider>
  ),
};

/** 0.5.2: Basitleştirilmiş Çince ve Japonca sözlükler (ayrı giriş noktası). */
export const CinceVeJaponca: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <DsLocaleProvider locale="zh-CN" messages={zh}>
        <div className="flex w-full max-w-md flex-col gap-4">
          <Tag label="React" onRemove={() => {}} />
          <StateView preset="empty" />
        </div>
      </DsLocaleProvider>
      <DsLocaleProvider locale="ja" messages={ja}>
        <div className="flex w-full max-w-md flex-col gap-4">
          <Tag label="React" onRemove={() => {}} />
          <StateView preset="empty" />
        </div>
      </DsLocaleProvider>
    </div>
  ),
};
