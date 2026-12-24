import type { Meta, StoryObj } from "@storybook/react-vite";

import { FaqList } from "@wowsyler/ds-ui";

const meta: Meta<typeof FaqList> = {
  title: "Marketing/FaqList",
  component: FaqList,
  args: {
    items: [
      { id: "deneme", question: "Ücretsiz deneme var mı?", answer: "Evet, 14 gün; kart bilgisi istemiyoruz.", defaultOpen: true },
      { question: "Planımı sonra değiştirebilir miyim?", answer: "İstediğiniz zaman yükseltebilir ya da düşürebilirsiniz." },
      {
        question: "Verilerim nerede saklanıyor?",
        answer: (
          <p>
            Ayrıntılar <a href="#gizlilik">gizlilik politikasında</a>.
          </p>
        ),
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof FaqList>;

/** Tek kart, ayraçlı; JavaScript gerektirmez. */
export const Kart: Story = {};

/** Her soru ayrı kart, artı simgesi, aynı anda tek yanıt. */
export const AyriKartlar: Story = { args: { variant: "separated", icon: "plus", name: "sss" } };

/** Yalnız ayraçlar, küçük boy, sorular `<h3>`. */
export const Sade: Story = { args: { variant: "plain", size: "sm", headingLevel: 3 } };
