import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  SkeletonCard,
  SkeletonList,
  SkeletonProfileHeader,
  SkeletonThumbnailGrid,
  SkeletonTransactionList,
} from "@wowsyler/ds-ui-native";

import { nativeMeta } from "./_support/meta";

const meta = { title: "Native/SkeletonTemplates", component: SkeletonList, ...nativeMeta } satisfies Meta<typeof SkeletonList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Liste: Story = { args: { count: 4 } };

export const Kart: Story = { render: () => <SkeletonCard showMedia /> };

export const ProfilBasligi: Story = { render: () => <SkeletonProfileHeader /> };

/** Fisly — işlem listesi yüklenirken. */
export const IslemListesi: Story = { render: () => <SkeletonTransactionList count={5} /> };

/** Dolap — gardırop ızgarası yüklenirken. */
export const KucukGorselIzgarasi: Story = { render: () => <SkeletonThumbnailGrid columns={3} count={9} /> };
