# WorkPlace Design System — Build Conventions

## 1. Required wrapper (nothing renders correctly without it)

Wrap every screen in `DsThemeProvider`. It applies the theme class that defines
ALL color/font CSS variables — without it, components render unstyled
(black-on-white, default serif font, no brand colors).

```jsx
<DsThemeProvider applyTo="root" defaultTheme="deploylens" defaultMode="light">
  {/* your screen */}
</DsThemeProvider>
```

Use `applyTo="root"` for the screen's top-level wrapper — portal-based overlays
(Dialog, DropdownMenu, Select, Popover, Tooltip) render outside the DOM subtree
and only inherit theme variables from the page root. Use `applyTo="self"` ONLY
for nested sections that mix a second theme inside a page (e.g. theme preview
panels).

- `defaultTheme` — one of the 7 project themes: `"deploylens"` (dev-tool, blue
  #0B5CFF), `"dolap"` (wardrobe app, violet), `"randevu"` (booking platform,
  indigo), `"glowscan"` (beauty/spa, rose+cream, serif typography), `"fisly"`
  (finance, emerald), `"textmanipulator"` (online text tools, violet→blue),
  `"inspectrelease"` (visual regression tool, near-black primary, neutral greys), `"seoloader"` (SEO audit tool, teal primary, slate neutrals). Pick the theme matching the product you're designing for.
- `defaultMode` — `"light"` or `"dark"`. Every theme fully supports both.

## 2. Styling idiom: semantic Tailwind tokens ONLY

Style layout glue with Tailwind v3 utilities bound to semantic tokens. NEVER
use raw palette classes (`bg-blue-500`, `text-gray-600`) — they ignore the
theme. The vocabulary:

| Purpose | Classes |
|---|---|
| Surfaces | `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `bg-secondary`, `bg-accent` |
| Text | `text-foreground`, `text-muted-foreground`, `text-card-foreground`, `text-primary`, on-color: `text-primary-foreground` etc. |
| Brand/action | `bg-primary text-primary-foreground`, focus: `ring-ring` |
| Status | `bg-destructive`, `bg-success`, `bg-warning`, `bg-info` (+ `text-*`); soft surfaces: `bg-success-subtle text-success-subtle-foreground border-success-border` (same for primary/warning/destructive/info) |
| Borders | `border` (token-bound), `border-input`, `border-border-strong` (form controls, ≥3:1), `divide-*` |
| Layers / motion | `bg-surface-2`, `bg-surface-3`, `z-dropdown` < `z-modal` < `z-popover` < `z-toast` < `z-tooltip`, `duration-base`, `ease-standard`, `text-2xs` — never `z-[…]` or `text-[11px]` |
| Charts | `bg-chart-1` … `bg-chart-8` (theme-tuned categorical palette) |
| Admin shell | `bg-sidebar`, `text-sidebar-foreground`, `bg-sidebar-accent`, `border-sidebar-border` |
| Brand gradient | `bg-brand-gradient` (theme's gradient; pair with `text-primary-foreground`) |
| Radius | `rounded-sm/md/lg/xl/2xl` — bound to the theme's `--radius` |
| Fonts | `font-sans` (body), `font-display` (hero headings), `font-serif`, `font-mono` — glowscan maps these to Cormorant Garamond / Playfair Display automatically |

Dark mode needs no `dark:` variants for colors — the same semantic classes
re-resolve when mode changes. Responsive: standard `sm:`/`md:`/`lg:` prefixes.

## 3. Component API conventions

- Color/meaning axis is always `tone`: `neutral | primary | success | warning | destructive | info`
  (never `error`/`danger`). Size is `sm | md | lg` (default `md`; there is no `size="default"`).
- Value components use `value` / `defaultValue` / `onValueChange` (not `onChange`); overlays use
  `open` / `defaultOpen` / `onOpenChange`.
- Removed in 0.2 — do NOT use: `MetricBar`, `ProgressRing`, `StatRing`, `QuotaMeter`, `BudgetBar`,
  `BudgetRing` → `Meter`; `StatCard`, `KpiTile` → `Stat` / `Stat variant="hero"`; `DataTableAdvanced`,
  `ResponsiveTable` → `DataTable variant="advanced"` / `mobileLayout="cards"`; `EmptyState`,
  `ResultState`, `ErrorPageState` → `StateView`; `AlertCallout`, `AnnouncementBar`, `PromoBanner` →
  `Alert appearance="callout" | "banner"`; `BottomSheetDraggable` → `Drawer snapPoints` +
  `DrawerContent variant="sheet"`.
- `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage`, `useForm` live in the
  `@wowsyler/ds-ui/form` entry in real apps (they are on the same global here).

## 4. Compose with the shipped components

Layout system: `AppShell` (topbar app), `SidebarShell` (admin dashboard),
`MarketingShell` (public site), `AuthShell` (centered auth), plus `Container`,
`Stack`/`VStack`/`HStack`, `Grid`, `PageHeader`, `Section`.

Pick by page type — prefer these over hand-rolling; check each component's
`.prompt.md` for its API:
- **Landing/marketing**: `SplitHero`, `GradientHero`, `FeatureCard`,
  `TestimonialCard`, `LogoCloud`, `StatsStrip`, `CtaBanner`, `Alert appearance="banner"` (promo strip),
  `FooterColumns`, `MediaFrame`, `PlanCard`, `GlassCard`, `FeatureCta`, `NavigationMenu`
- **Monetization**: `Paywall` + `PlanOptionGroup`, `PlanCard`, `TrialBanner`, `QuotaBadge`, `LockedOverlay`
- **Dashboard/data**: `Stat`, `DataTable`, `VirtualList` (thousands of rows), `LineChart`, `BarChart`,
  `DonutChart`, `Sparkline`, `HeatCalendar`, `Meter` (bar/ring), `QuotaBadge`,
  `CategoryBreakdown`, `ActivityFeed`, `PeriodSwitcher`, `CompareSlider`, `InsightCard`, `AiBadge`
- **Booking/scheduling**: `Scheduler` (editable day/week, resource columns), `ResourceTimeline`,
  `MonthCalendar`, `WeekCalendar` (read-only), `TimeSlotGrid`, `WeeklyHoursEditor`,
  `DateExceptionList`, `Steps`
- **Commerce**: `ProductCard`, `Rating`, `QuantityStepper`, `CartLineItem`,
  `ImageGrid`+`PhotoCard`
- **App/content**: `ListRow`+`ListGroup`, `NotificationList`+`NotificationItem`,
  `ChatBubble`+`ChatList`, `ScoreBadge`, `StateView` (empty / result / 404·500·offline pages),
  `AvatarGroup`, `Prose`, `CodeBlock`, `Tag`, `TagInput`, `Kbd`+`KbdGroup`, `Spinner`,
  `SearchBar`, `PasswordInput`, `PasswordStrength`, `LabeledField`, `Fieldset`, `InlineEdit`,
  `Combobox`, `MultiSelect`, `ColorSwatches`, `FileDropzone`, `Text`/`Heading`, `Link`, `Truncate`,
  `Inline`, `Icon`, `Toolbar`, `Menubar`, `KeyboardShortcutsHelp`, `SortableList`, `Kanban`,
  `LocalizedField`, `OfflineBanner`, `SyncBadge`, `QueueStatus`
- **Overlays**: `Dialog`, `AlertDialog`, `Sheet` (side panel), `Drawer` (bottom, snap points),
  `ActionSheet`, `ConfirmSheet`, `FilterSheet` (bottom sheet on mobile, dialog/panel on desktop)
- **Camera / images**: `CaptureFrame`, `ImageViewer`, `CropRotateEditor`, `PhotoStrip`, `Image`
- **Mobile app designs**: wrap the screen in `PhoneFrame`, navigate with
  `BottomNav` (supports a raised `centerAction`), float actions with `Fab`
- **Iconic / signature (for standout, modern layouts)**: `BentoGrid`+`BentoCard`
  (asymmetric bento layout), `SpotlightCard` (cursor-glow card), `TiltCard`
  (3D hover), `ShineBorder` (animated gradient border), `Marquee` (infinite
  ticker), `AuroraBackground` (animated mesh backdrop), `GradientMesh`
  (decorative blob layer), `Alert appearance="banner" tone="primary"` (announcement bar), `Dock` (magnifying app dock),
  `SegmentedControl` (sliding pill), `ShimmerButton`, `CommandPalette`,
  `AnimatedCounter`, `Stat variant="hero"` (hero metric), `Timeline`,
  `Meter shape="ring" appearance="glow"` (gradient progress ring). These carry motion/effects but degrade to a meaningful static
  state and respect `prefers-reduced-motion` — safe to use anywhere.

## 5. Truth lives in

`styles.css` → imports `tokens/*.css` (per-theme variable definitions — read
`tokens/deploylens.css` etc. for exact values) and the compiled component CSS.
Per-component API: `components/<group>/<Name>/<Name>.d.ts` + `.prompt.md`.

## 6. Idiomatic example

```jsx
<DsThemeProvider applyTo="self" defaultTheme="fisly" defaultMode="light">
  <AppShell
    logo={<span className="font-semibold">Fisly</span>}
    nav={<a className="text-sm text-muted-foreground hover:text-foreground">Panel</a>}
    actions={<Button size="sm">Fiş Tara</Button>}
  >
    <PageHeader title="Panel" description="Bu ayki harcama özetin" />
    <Grid cols={{ base: 1, sm: 2, lg: 4 }} gap="md">
      <Stat label="Toplam Gider" value="₺12.480"
        delta={{ value: "%8,2", trend: "down" }} />
    </Grid>
  </AppShell>
</DsThemeProvider>
```
