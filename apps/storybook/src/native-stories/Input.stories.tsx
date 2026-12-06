import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, Input, SearchBar, TextArea, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/Input", component: Input, ...nativeMeta, args: { label: "E-posta", placeholder: "ornek@alan.com" } } satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Varsayilan: Story = {};

export const Durumlar: Story = {
  render: () => {
    const [v, setV] = React.useState("ozan@");
    return (
      <VStack gap="lg">
        <Input label="Ad soyad" placeholder="Adınız" helperText="Faturada görünecek ad." />
        <Input label="E-posta" value={v} onChangeText={setV} error="Geçerli bir e-posta girin." />
        <Input label="Telefon" placeholder="5xx xxx xx xx" editable={false} helperText="Düzenlenemez" />
      </VStack>
    );
  },
};

/** 0.4.2 — kart yüzeyindeki form: alan zemini `fieldTone="surface"` (colors.card). */
export const KartUstunde: Story = {
  render: () => (
    <Card>
      <VStack gap="md">
        <Input label="Tutar" placeholder="0,00" fieldTone="surface" />
        <TextArea label="Not" fieldTone="surface" />
        <SearchBar value="" onChangeText={() => undefined} fieldTone="surface" />
      </VStack>
    </Card>
  ),
};
