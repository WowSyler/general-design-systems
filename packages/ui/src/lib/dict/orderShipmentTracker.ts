/** `orderShipmentTracker` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  label: "Kargo takibi",
  steps: ["Sipariş alındı", "Hazırlanıyor", "Kargoda", "Dağıtımda", "Teslim edildi"],
  status: {
    cancelled: {
      label: "İptal edildi",
      message: "Siparişiniz iptal edildi. Ödemeniz kartınıza iade edilecektir.",
    },
    returned: {
      label: "İade sürecinde",
      message: "Ürün iade için kargoya verildi. İade onayı sonrası bilgilendirileceksiniz.",
    },
  },
  delivered: "Teslim edildi",
  summary: (step: string) => `Kargo durumu: ${step}`,
  inProgress: "işlemde",
  trackingHint: "Takip numarası, kopyalamak için üzerine tıklayıp seçin",
  carrier: "Kargo firması",
  trackingNumber: "Takip No:",
  estimated: "Tahmini teslim:",
};

const en: typeof tr = {
  label: "Shipment tracking",
  steps: ["Order received", "Preparing", "Shipped", "Out for delivery", "Delivered"],
  status: {
    cancelled: {
      label: "Cancelled",
      message: "Your order was cancelled. Your payment will be refunded to your card.",
    },
    returned: {
      label: "Return in progress",
      message:
        "The item was shipped back for return. We will notify you once the return is approved.",
    },
  },
  delivered: "Delivered",
  summary: (step) => `Shipment status: ${step}`,
  inProgress: "in progress",
  trackingHint: "Tracking number — select it to copy",
  carrier: "Carrier",
  trackingNumber: "Tracking No:",
  estimated: "Estimated delivery:",
};

export const orderShipmentTrackerMessages = { tr, en };
