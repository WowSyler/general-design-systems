import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Chip, HStack, Sheet, Text, VStack } from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/Sheet", component: Sheet, ...nativeMeta, args: { visible: true, onClose: () => undefined, title: "Filtrele" } } satisfies Meta<typeof Sheet>;
export default meta;

/** Telefonda alttan sayfa, tablette (kısa kenar ≥ 600) ortada kart. */
export const Filtreler: StoryObj<typeof meta> = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    return (
      <>
        <Button title="Filtreleri aç" onPress={() => setOpen(true)} />
        <Sheet visible={open} onClose={() => setOpen(false)} title="Filtrele">
          <VStack gap="lg">
            <Text variant="overline">Beden</Text>
            <HStack gap="sm" wrap>
              {["XS", "S", "M", "L", "XL"].map((b) => (
                <Chip key={b} label={b} selected={b === "M"} onPress={() => undefined} />
              ))}
            </HStack>
            <Button title="Sonuçları göster (128)" fullWidth onPress={() => setOpen(false)} />
          </VStack>
        </Sheet>
      </>
    );
  },
};

/**
 * 0.5.1 — `closeLabel` scrim'in (kapatma düğmesi) erişilebilir adını ezer. VoiceOver scrim'e
 * ulaşır (modal kapsamı scrim + paneli sarar); iOS kaçış hareketi (iki parmak Z) `onClose`'u çağırır.
 */
export const KapatmaEtiketi: StoryObj<typeof meta> = {
  render: () => {
    const [open, setOpen] = React.useState(true);
    return (
      <>
        <Button title="Paneli aç" onPress={() => setOpen(true)} />
        <Sheet visible={open} onClose={() => setOpen(false)} title="Sıralama" closeLabel="Sıralama panelini kapat">
          <Text>Scrim'e dokunmak ya da kaçış hareketi paneli kapatır.</Text>
        </Sheet>
      </>
    );
  },
};
