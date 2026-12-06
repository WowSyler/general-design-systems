import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, Carousel, OnboardingCarousel, Text, VStack, useNativeTheme } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const SLIDES = ["Yeni sezon", "Kombin önerisi", "Dolabını düzenle", "Paylaş"];

const meta = {
  title: "Native/Carousel",
  component: Carousel,
  ...nativeMeta,
  args: { data: SLIDES, renderItem: () => null },
} satisfies Meta<typeof Carousel>;
export default meta;
type Story = StoryObj<typeof meta>;

function Slide({ title }: { title: string }) {
  const { theme } = useNativeTheme();
  return (
    <Card style={{ height: 160, marginHorizontal: 4, justifyContent: "center", alignItems: "center", backgroundColor: theme.colors.primarySubtle }}>
      <Text variant="h3">{title}</Text>
    </Card>
  );
}

/** Dolap — kampanya şeridi: noktalar + oklar; sayfa kaydırma FlatList ile. */
export const Sayfali: Story = {
  render: () => {
    const [index, setIndex] = React.useState(0);
    return (
      <VStack gap="sm">
        <Carousel data={SLIDES} index={index} onIndexChange={setIndex} showArrows renderItem={(s) => <Slide title={s} />} />
        <Text variant="caption">{`Sayfa ${index + 1} / ${SLIDES.length}`}</Text>
      </VStack>
    );
  },
};

/** Kontrolsüz, üçüncü sayfadan başlar. */
export const BaslangicSayfasi: Story = {
  render: () => <Carousel data={SLIDES} defaultIndex={2} renderItem={(s) => <Slide title={s} />} />,
};

/** Otomatik oynatma — "hareketi azalt" açıkken durur. */
export const OtomatikOynatma: Story = {
  render: () => <Carousel data={SLIDES} autoplay autoplayInterval={3000} renderItem={(s) => <Slide title={s} />} />,
};

/** NovaDermIQ — ilk açılış tanıtım turu. */
export const Onboarding: Story = {
  render: () => (
    <VStack style={{ height: 440 }}>
      <OnboardingCarousel
        slides={[
          { icon: <Text variant="h2">📷</Text>, title: "Cildini tara", description: "Ön kamerayla 10 saniyede cilt analizi." },
          { icon: <Text variant="h2">🧴</Text>, title: "Rutinini oluştur", description: "Cilt tipine göre sabah ve akşam rutini." },
          { icon: <Text variant="h2">📈</Text>, title: "İlerlemeni izle", description: "Haftalık skorlarla değişimi gör." },
        ]}
        onSkip={() => undefined}
        onComplete={() => undefined}
      />
    </VStack>
  ),
};
