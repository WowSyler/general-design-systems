---
"@wowsyler/ds-ui": minor
---

Bileşen birleştirme (KIRICI, alias yok — bkz. docs/migration-0.2.md "Faz 3"):
- `Meter` (bar/ring, eşik tonları) ← MetricBar, ProgressRing, BudgetRing, QuotaMeter, BudgetBar, StatRing; `Stat` ← StatCard, KpiTile.
- `DataTable` (simple/advanced, sıralama, seçim, sayfalama, kolon görünürlüğü, `mobileLayout="cards"`) ← DataTableAdvanced, ResponsiveTable.
- `StateView` (inline/page, preset'ler) ← EmptyState, ResultState, ErrorPageState(s).
- `Steps` tek gösterge (FormWizard ve SetupProgress onu kullanır).
- `Alert` (default/callout/banner, 6 ton, dismissible) ← AlertCallout, AnnouncementBar, PromoBanner.
- `Drawer` snapPoints + `DrawerContent variant="sheet"` ← BottomSheetDraggable.
- PeriodSwitcher = SegmentedControl `variant="compact"` + önceki/sonraki; NotificationCenterPanel `NotificationItem variant="panel"` kullanır.
