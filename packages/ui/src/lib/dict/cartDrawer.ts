/** `cartDrawer` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  title: "Sepetim",
  checkout: "Ödemeye geç",
  emptyShort: "Sepetiniz boş",
  itemCount: (count: number) => `${count} ürün`,
  emptyTitle: "Sepetiniz henüz boş",
  emptyDescription: "Beğendiğiniz ürünleri sepete ekleyerek buradan takip edebilirsiniz.",
  startShopping: "Alışverişe başla",
  freeShippingBefore: "Ücretsiz kargoya",
  freeShippingAfter: "kaldı",
  freeShippingProgress: "Ücretsiz kargo ilerlemesi",
  subtotal: "Ara toplam",
  shipping: "Kargo",
  free: "Ücretsiz",
  total: "Toplam",
};

const en: typeof tr = {
  title: "My Cart",
  checkout: "Checkout",
  emptyShort: "Your cart is empty",
  itemCount: (count: number) => `${count} items`,
  emptyTitle: "Your cart is still empty",
  emptyDescription: "Add products you like to your cart to keep track of them here.",
  startShopping: "Start shopping",
  freeShippingBefore: "Only",
  freeShippingAfter: "left for free shipping",
  freeShippingProgress: "Free shipping progress",
  subtotal: "Subtotal",
  shipping: "Shipping",
  free: "Free",
  total: "Total",
};

export const cartDrawerMessages = { tr, en };
