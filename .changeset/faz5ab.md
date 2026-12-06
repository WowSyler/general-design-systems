---
"@wowsyler/ds-ui": minor
"@wowsyler/ds-ui-native": minor
---

Faz 5a/5b — yeni bileşenler:
- Web grafik altyapısı: `chart-scale` (linear/band/nice ticks), `ChartGrid/Axis/Legend/Tooltip/DataTable`, `useChartInteraction`; 15 grafik ortak primitive'lere taşındı (görsel aynı), 8 grafikte klavye+fare tooltip, tümünde sr-only veri tablosu. **Kırıcı (test sorguları):** grafik kök rolü `img` → `figure`; tooltip'li grafikler yeni bir sekme durağı kazanır (`tooltip={false}` kapatır) — bkz. docs/migration-0.2.md.
- Web `ActionSheet`, `FilterSheet`, `ConfirmSheet` (mobilde Drawer, masaüstünde Dialog/Sheet/AlertDialog).
- Native: `ToastProvider` + `useToast` kuyruğu, Sheet `snapPoints` + sürükleme, `ActionSheet`/`FilterSheet`/`ConfirmSheet`, haptik adaptörü, etkileşimli grafikler + `HorizontalBarChart` + `ChartTooltip`, Select FlatList, ListRow/TransactionRow memo, palet chart1–8.
- Web + native: `CaptureFrame` (yüz/belge/ürün), `ImageViewer` (zoom/pan), `CropRotateEditor`, `PhotoStrip`, `Image` (yer tutucu + hata yedeği); LightboxViewer `viewer`, CameraControls `captureDisabled`.
