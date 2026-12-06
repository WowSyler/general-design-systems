import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@wowsyler/ds-ui";

/**
 * Menubar — masaüstü uygulama menü çubuğu. ←/→ menüler arasında, ↓/Enter açar,
 * Escape kapatır. Öğe görünümü DropdownMenu ile aynıdır.
 */
const meta: Meta<typeof Menubar> = {
  title: "Primitives/Menubar",
  component: Menubar,
};

export default meta;
type Story = StoryObj<typeof Menubar>;

/** Fisly — fiş düzenleyici menü çubuğu (alt menü, onay kutusu, radyo, kısayol). */
export const UygulamaMenusu: Story = {
  render: () => {
    const [cizgiler, setCizgiler] = React.useState(true);
    const [para, setPara] = React.useState("try");
    return (
      <Menubar aria-label="Uygulama menüsü">
        <MenubarMenu>
          <MenubarTrigger>Dosya</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Yeni fiş <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              Aç… <MenubarShortcut>⌘O</MenubarShortcut>
            </MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Dışa aktar</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>PDF</MenubarItem>
                <MenubarItem>CSV</MenubarItem>
                <MenubarItem>Excel</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>
              Yazdır <MenubarShortcut>⌘P</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Düzen</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Geri al <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>
              Yinele <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem>Kes</MenubarItem>
            <MenubarItem>Kopyala</MenubarItem>
            <MenubarItem>Yapıştır</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Görünüm</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked={cizgiler} onCheckedChange={setCizgiler}>
              Kılavuz çizgileri
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarLabel inset>Para birimi</MenubarLabel>
            <MenubarRadioGroup value={para} onValueChange={setPara}>
              <MenubarRadioItem value="try">Türk lirası</MenubarRadioItem>
              <MenubarRadioItem value="eur">Euro</MenubarRadioItem>
              <MenubarRadioItem value="usd">ABD doları</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    );
  },
};

/** Sağdan sola düzen. */
export const RTL: Story = {
  render: () => (
    <div dir="rtl">
      <Menubar dir="rtl" aria-label="القائمة">
        <MenubarMenu>
          <MenubarTrigger>ملف</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>جديد</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>تحرير</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>تراجع</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  ),
};
