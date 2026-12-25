/**
 * Etkileşim smoke testleri (Faz 6a) — kök barrel'daki değer taşıyan
 * (`value` / `defaultValue` / `onValueChange`) ve açılır-kapanır
 * (`open` / `defaultOpen` / `onOpenChange`) bileşenler için sözleşme kontrolü.
 *
 * Her değer bileşeni için:
 *  1. Kontrolsüz: `defaultValue` ile render olur (çökme yok).
 *  2. Kontrollü: `value` ile render olur; `interact` tanımlıysa temel bir etkileşim
 *     `onValueChange`'i tetikler ve (varsa) `check` ebeveyn güncellemedikçe gösterilen
 *     değerin değişmediğini doğrular.
 * Her overlay için: `defaultOpen` içeriği gösterir, `open={false}` göstermez,
 * kontrollü `open` + Escape `onOpenChange(false)` çağırır ve içerik açık kalır.
 *
 * Meta test: `src/components` altında `onValueChange?:` / `onOpenChange?:` bildiren her
 * dosya ya bu tablolarda ya da gerekçeli SKIP listesinde olmalı — yeni bileşen eklenince
 * sınıflandırılana kadar test düşer.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import * as UI from "../src";

/* eslint-disable @typescript-eslint/no-explicit-any */
type P = Record<string, any>;

interface ValueCase {
  /** Kök barrel'daki export adı. */
  name: string;
  /** Kaynak dosya (components/ altına göre) — meta test eşleşmesi için. */
  file: string;
  el: (p: P) => React.ReactElement;
  defaultValue: unknown;
  value: unknown;
  /** onValueChange'i tetiklemesi beklenen ucuz etkileşim. */
  interact?: () => Promise<void> | void;
  /** Kontrollü değerin ekranda korunduğunu doğrular (etkileşimden önce ve sonra). */
  check?: () => void;
}

const user = () => userEvent.setup();
const opts = [
  { value: "a", label: "Alfa" },
  { value: "b", label: "Beta" },
];
const D1 = new Date(2026, 0, 15);
const D2 = new Date(2026, 0, 20);

const checkedRadio = (name: string) => () =>
  expect(screen.getByRole("radio", { name })).toHaveAttribute("aria-checked", "true");

const VALUE_CASES: ValueCase[] = [
  // ── Radix primitive'leri ──────────────────────────────────────────────
  {
    name: "Tabs",
    file: "ui/tabs.tsx",
    el: (p) => (
      <UI.Tabs {...p}>
        <UI.TabsList>
          <UI.TabsTrigger value="a">Alfa</UI.TabsTrigger>
          <UI.TabsTrigger value="b">Beta</UI.TabsTrigger>
        </UI.TabsList>
        <UI.TabsContent value="a">A içerik</UI.TabsContent>
        <UI.TabsContent value="b">B içerik</UI.TabsContent>
      </UI.Tabs>
    ),
    defaultValue: "a",
    value: "a",
    interact: () => {
      const tab = screen.getByRole("tab", { name: "Beta" });
      fireEvent.mouseDown(tab, { button: 0 });
    },
    check: () => expect(screen.getByRole("tab", { name: "Alfa" })).toHaveAttribute("aria-selected", "true"),
  },
  {
    name: "RadioGroup",
    file: "ui/radio-group.tsx",
    el: (p) => (
      <UI.RadioGroup {...p}>
        <UI.RadioGroupItem value="a" aria-label="Alfa" />
        <UI.RadioGroupItem value="b" aria-label="Beta" />
      </UI.RadioGroup>
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: "Beta" })),
    check: checkedRadio("Alfa"),
  },
  {
    name: "ToggleGroup",
    file: "ui/toggle-group.tsx",
    el: (p) => (
      <UI.ToggleGroup type="single" {...p}>
        <UI.ToggleGroupItem value="a">Alfa</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="b">Beta</UI.ToggleGroupItem>
      </UI.ToggleGroup>
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: "Beta" })),
    check: checkedRadio("Alfa"),
  },
  {
    name: "Accordion",
    file: "ui/accordion.tsx",
    el: (p) => (
      <UI.Accordion type="single" collapsible {...p}>
        <UI.AccordionItem value="a">
          <UI.AccordionTrigger>Alfa</UI.AccordionTrigger>
          <UI.AccordionContent>A içerik</UI.AccordionContent>
        </UI.AccordionItem>
        <UI.AccordionItem value="b">
          <UI.AccordionTrigger>Beta</UI.AccordionTrigger>
          <UI.AccordionContent>B içerik</UI.AccordionContent>
        </UI.AccordionItem>
      </UI.Accordion>
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("button", { name: "Beta" })),
    check: () => expect(screen.getByRole("button", { name: "Alfa" })).toHaveAttribute("aria-expanded", "true"),
  },
  {
    name: "Slider",
    file: "ui/slider.tsx",
    el: (p) => <UI.Slider aria-label="Değer" min={0} max={10} {...p} />,
    defaultValue: [3],
    value: [3],
    interact: () => {
      screen.getByRole("slider").focus();
      fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowRight" });
    },
    check: () => expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "3"),
  },
  {
    name: "Select",
    file: "ui/select.tsx",
    el: (p) => (
      <UI.Select {...p}>
        <UI.SelectTrigger aria-label="Seçim">
          <UI.SelectValue />
        </UI.SelectTrigger>
        <UI.SelectContent>
          <UI.SelectItem value="a">Alfa</UI.SelectItem>
          <UI.SelectItem value="b">Beta</UI.SelectItem>
        </UI.SelectContent>
      </UI.Select>
    ),
    defaultValue: "a",
    value: "a",
    check: () => expect(screen.getByRole("combobox")).toHaveTextContent("Alfa"),
  },
  // ── Seçim / form bileşenleri ──────────────────────────────────────────
  {
    name: "SegmentedControl",
    file: "iconic/segmented-control.tsx",
    el: (p) => <UI.SegmentedControl options={opts} {...p} />,
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: "Beta" })),
    check: checkedRadio("Alfa"),
  },
  {
    name: "PeriodSwitcher",
    file: "composite/period-switcher.tsx",
    el: (p) => <UI.PeriodSwitcher options={opts} {...p} />,
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: "Beta" })),
    check: checkedRadio("Alfa"),
  },
  {
    name: "ChoiceCardGroup",
    file: "composite/choice-card.tsx",
    el: (p) => (
      <UI.ChoiceCardGroup
        options={[
          { value: "a", title: "Alfa" },
          { value: "b", title: "Beta" },
        ]}
        {...p}
      />
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: /Beta/ })),
    check: () => expect(screen.getByRole("radio", { name: /Alfa/ })).toHaveAttribute("aria-checked", "true"),
  },
  {
    name: "ToggleCardGroup",
    file: "ui-extras/toggle-card.tsx",
    el: (p) => (
      <UI.ToggleCardGroup aria-label="Kartlar" {...p}>
        <UI.ToggleCard value="a" title="Alfa" />
        <UI.ToggleCard value="b" title="Beta" />
      </UI.ToggleCardGroup>
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: /Beta/ })),
    check: () => expect(screen.getByRole("radio", { name: /Alfa/ })).toHaveAttribute("aria-checked", "true"),
  },
  {
    name: "PlanOptionGroup",
    file: "composite/paywall.tsx",
    el: (p) => (
      <UI.PlanOptionGroup
        options={[
          { value: "a", name: "Aylık", price: "₺10" },
          { value: "b", name: "Yıllık", price: "₺100" },
        ]}
        {...p}
      />
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: /Yıllık/ })),
    check: () => expect(screen.getByRole("radio", { name: /Aylık/ })).toHaveAttribute("aria-checked", "true"),
  },
  {
    name: "Paywall",
    file: "composite/paywall.tsx",
    el: (p) => (
      <UI.Paywall
        title="Pro"
        plans={[
          { value: "a", name: "Aylık", price: "₺10" },
          { value: "b", name: "Yıllık", price: "₺100" },
        ]}
        {...p}
      />
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: /Yıllık/ })),
    check: () => expect(screen.getByRole("radio", { name: /Aylık/ })).toHaveAttribute("aria-checked", "true"),
  },
  {
    name: "QuantityStepper",
    file: "commerce/quantity-stepper.tsx",
    el: (p) => <UI.QuantityStepper min={0} max={10} {...p} />,
    defaultValue: 2,
    value: 2,
    interact: () => user().click(screen.getByRole("button", { name: "Artır" })),
    check: () => expect(screen.getByText("2")).toBeInTheDocument(),
  },
  {
    name: "FavoriteButton",
    file: "commerce/favorite-button.tsx",
    el: (p) => <UI.FavoriteButton {...p} />,
    defaultValue: false,
    value: false,
    interact: () => user().click(screen.getByRole("button")),
    check: () => expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false"),
  },
  {
    name: "ColorSwatches",
    file: "ui-extras/color-swatches.tsx",
    el: (p) => (
      <UI.ColorSwatches
        colors={[
          { value: "#000000", label: "Siyah" },
          { value: "#ffffff", label: "Beyaz" },
        ]}
        {...p}
      />
    ),
    defaultValue: ["#000000"],
    value: ["#000000"],
  },
  {
    name: "TimeSlotGrid",
    file: "composite/time-slot-grid.tsx",
    el: (p) => (
      <UI.TimeSlotGrid
        slots={[
          { id: "a", label: "09:00" },
          { id: "b", label: "10:00" },
        ]}
        {...p}
      />
    ),
    defaultValue: "a",
    value: "a",
  },
  {
    name: "NavTabs",
    file: "composite/nav-tabs.tsx",
    el: (p) => (
      <UI.NavTabs {...p}>
        <UI.NavTabsList aria-label="Sekmeler">
          <UI.NavTabsTab value="a">Alfa</UI.NavTabsTab>
          <UI.NavTabsTab value="b">Beta</UI.NavTabsTab>
        </UI.NavTabsList>
        <UI.NavTabsPanel value="a">A içerik</UI.NavTabsPanel>
        <UI.NavTabsPanel value="b">B içerik</UI.NavTabsPanel>
      </UI.NavTabs>
    ),
    defaultValue: "a",
    value: "a",
  },
  {
    name: "AdaptiveNavigation",
    file: "composite/adaptive-navigation.tsx",
    el: (p) => (
      <UI.AdaptiveNavigation
        items={[
          { id: "a", icon: <span />, label: "Alfa" },
          { id: "b", icon: <span />, label: "Beta" },
        ]}
        {...p}
      />
    ),
    defaultValue: "a",
    value: "a",
  },
  {
    name: "ReactionBar",
    file: "composite/reaction-bar.tsx",
    el: (p) => (
      <UI.ReactionBar
        reactions={[
          { id: "a", label: "Beğen", emoji: "👍" },
          { id: "b", label: "Sev", emoji: "❤️" },
        ]}
        {...p}
      />
    ),
    defaultValue: [],
    value: [],
  },
  {
    name: "RoutineChecklist",
    file: "composite/routine-checklist.tsx",
    el: (p) => (
      <UI.RoutineChecklist
        steps={[
          { id: "a", name: "Temizle" },
          { id: "b", name: "Nemlendir" },
        ]}
        {...p}
      />
    ),
    defaultValue: ["a"],
    value: ["a"],
  },
  {
    name: "CategoryPicker",
    file: "composite/category-picker.tsx",
    el: (p) => <UI.CategoryPicker options={opts} {...p} />,
    defaultValue: "a",
    value: "a",
  },
  {
    name: "NumericKeypad",
    file: "composite/numeric-keypad.tsx",
    el: (p) => <UI.NumericKeypad {...p} />,
    defaultValue: "1",
    value: "1",
    interact: () => user().click(screen.getByRole("button", { name: "5" })),
  },
  {
    name: "OtpVerification",
    file: "composite/otp-verification.tsx",
    el: (p) => <UI.OtpVerification destination="ornek@site.com" {...p} />,
    defaultValue: "",
    value: "",
  },
  {
    name: "FilterPanel",
    file: "composite/filter-panel.tsx",
    el: (p) => (
      <UI.FilterPanel
        sections={[{ id: "renk", title: "Renk", type: "checkbox", options: opts }]}
        {...p}
      />
    ),
    defaultValue: { renk: ["a"] },
    value: { renk: ["a"] },
    interact: () => user().click(screen.getByRole("checkbox", { name: /Beta/ })),
    check: () => expect(screen.getByRole("checkbox", { name: /Alfa/ })).toBeChecked(),
  },
  {
    name: "AccountSwitcher",
    file: "composite/account-switcher.tsx",
    el: (p) => (
      <UI.AccountSwitcher
        accounts={[
          { id: "a", name: "Alfa" },
          { id: "b", name: "Beta" },
        ]}
        {...p}
      />
    ),
    defaultValue: "a",
    value: "a",
  },
  {
    name: "EnvSwitcher",
    file: "composite/env-switcher.tsx",
    el: (p) => (
      <UI.EnvSwitcher
        environments={[
          { id: "a", name: "Prod" },
          { id: "b", name: "Staging" },
        ]}
        {...p}
      />
    ),
    defaultValue: "a",
    value: "a",
  },
  {
    name: "SavedFilterMenu",
    file: "composite/saved-filter-menu.tsx",
    el: (p) => <UI.SavedFilterMenu presets={[{ id: "a", name: "Varsayılan" }]} {...p} />,
    defaultValue: "a",
    value: "a",
  },
  {
    name: "MessageComposer",
    file: "composite/message-composer.tsx",
    el: (p) => <UI.MessageComposer {...p} />,
    defaultValue: "merhaba",
    value: "merhaba",
    interact: () => user().type(screen.getByRole("textbox"), "x"),
    check: () => expect(screen.getByRole("textbox")).toHaveValue("merhaba"),
  },
  {
    name: "InlineEdit",
    file: "ui-extras/inline-edit.tsx",
    el: (p) => <UI.InlineEdit aria-label="Ad" {...p} />,
    defaultValue: "Ada",
    value: "Ada",
    check: () => expect(screen.getByText("Ada")).toBeInTheDocument(),
  },
  {
    name: "NumberField",
    file: "ui-extras/number-field.tsx",
    el: (p) => <UI.NumberField aria-label="Sayı" {...p} />,
    defaultValue: 5,
    value: 5,
  },
  {
    name: "SliderRange",
    file: "ui-extras/slider-range.tsx",
    el: (p) => <UI.SliderRange min={0} max={100} {...p} />,
    defaultValue: [10, 90],
    value: [10, 90],
  },
  {
    name: "TagInput",
    file: "ui-extras/tag-input.tsx",
    el: (p) => <UI.TagInput aria-label="Etiketler" {...p} />,
    defaultValue: ["alfa"],
    value: ["alfa"],
    interact: () => user().type(screen.getByRole("textbox"), "beta{Enter}"),
    check: () => expect(screen.queryByText("beta")).not.toBeInTheDocument(),
  },
  {
    name: "LocalizedField",
    file: "ui-extras/localized-field.tsx",
    el: (p) => <UI.LocalizedField locales={["tr", "en"]} {...p} />,
    defaultValue: { tr: "Merhaba" },
    value: { tr: "Merhaba" },
  },
  {
    name: "TimePicker",
    file: "ui-extras/time-picker.tsx",
    el: (p) => <UI.TimePicker {...p} />,
    defaultValue: "09:30",
    value: "09:30",
  },
  // ── Popover/menü tetikleyicili seçiciler (render smoke) ───────────────
  { name: "Combobox", file: "ui-extras/combobox.tsx", el: (p) => <UI.Combobox options={opts} {...p} />, defaultValue: "a", value: "a" },
  { name: "MultiSelect", file: "ui-extras/multi-select.tsx", el: (p) => <UI.MultiSelect options={opts} {...p} />, defaultValue: ["a"], value: ["a"] },
  { name: "SortDropdown", file: "ui-extras/sort-dropdown.tsx", el: (p) => <UI.SortDropdown options={opts} {...p} />, defaultValue: "a", value: "a" },
  { name: "DatePicker", file: "ui-extras/date-picker.tsx", el: (p) => <UI.DatePicker {...p} />, defaultValue: D1, value: D1 },
  {
    name: "DateRangePicker",
    file: "ui-extras/date-range-picker.tsx",
    el: (p) => <UI.DateRangePicker {...p} />,
    defaultValue: { from: D1, to: D2 },
    value: { from: D1, to: D2 },
  },
  {
    name: "MonthYearPicker",
    file: "ui-extras/month-year-picker.tsx",
    el: (p) => <UI.MonthYearPicker {...p} />,
    defaultValue: { month: 0, year: 2026 },
    value: { month: 0, year: 2026 },
  },
  { name: "LanguageSelector", file: "ui-extras/language-selector.tsx", el: (p) => <UI.LanguageSelector {...p} />, defaultValue: "tr", value: "tr" },
  { name: "TimezoneSelect", file: "ui-extras/timezone-select.tsx", el: (p) => <UI.TimezoneSelect {...p} />, defaultValue: "Europe/Istanbul", value: "Europe/Istanbul" },
  { name: "CurrencySelector", file: "ui-extras/currency-selector.tsx", el: (p) => <UI.CurrencySelector {...p} />, defaultValue: "TRY", value: "TRY" },
  { name: "ColorPicker", file: "ui-extras/color-picker.tsx", el: (p) => <UI.ColorPicker {...p} />, defaultValue: "#112233", value: "#112233" },
  {
    name: "PhoneInput",
    file: "ui-extras/phone-input.tsx",
    el: (p) => <UI.PhoneInput {...p} />,
    defaultValue: { country: "TR", number: "5551112233" },
    value: { country: "TR", number: "5551112233" },
  },
  // ── Alan (domain) / zengin bileşenler ─────────────────────────────────
  { name: "MakeOfferPanel", file: "commerce/make-offer-panel.tsx", el: (p) => <UI.MakeOfferPanel listPrice={1000} {...p} />, defaultValue: 900, value: 900 },
  {
    name: "VariantSizeSelector",
    file: "commerce/variant-size-selector.tsx",
    el: (p) => <UI.VariantSizeSelector sizes={[{ value: "S" }, { value: "M" }]} {...p} />,
    defaultValue: { size: "S" },
    value: { size: "S" },
  },
  {
    name: "CropRotateEditor",
    file: "composite/crop-rotate-editor.tsx",
    el: (p) => <UI.CropRotateEditor src="data:image/png;base64," alt="Görsel" {...p} />,
    defaultValue: { crop: { x: 0, y: 0, width: 1, height: 1 }, rotation: 0 },
    value: { crop: { x: 0, y: 0, width: 1, height: 1 }, rotation: 0 },
  },
  {
    name: "ImageAnnotator",
    file: "composite/image-annotator.tsx",
    el: (p) => <UI.ImageAnnotator src="data:image/png;base64," alt="Görsel" imageAspectRatio={1} {...p} />,
    defaultValue: [{ id: "a", type: "point", x: 0.5, y: 0.5, label: "Kusur", tone: "primary" }],
    value: [{ id: "a", type: "point", x: 0.5, y: 0.5, label: "Kusur", tone: "primary" }],
    interact: () => {
      fireEvent.keyDown(screen.getByRole("button", { name: "Kusur, Nokta" }), { key: "ArrowRight" });
    },
  },
  {
    name: "PhotoStrip",
    file: "composite/photo-strip.tsx",
    el: (p) => <UI.PhotoStrip {...p} />,
    defaultValue: [{ id: "a", alt: "Foto", src: "data:image/png;base64," }],
    value: [{ id: "a", alt: "Foto", src: "data:image/png;base64," }],
  },
  {
    name: "SortableList",
    file: "composite/sortable-list.tsx",
    el: (p) => (
      <UI.SortableList
        items={[
          { id: "a", label: "Alfa" },
          { id: "b", label: "Beta" },
        ]}
        {...p}
      />
    ),
    defaultValue: ["a", "b"],
    value: ["a", "b"],
  },
  {
    name: "Kanban",
    file: "composite/kanban.tsx",
    el: (p) => (
      <UI.Kanban
        columns={[
          { id: "todo", title: "Yapılacak" },
          { id: "done", title: "Bitti" },
        ]}
        cards={[{ id: "c1", label: "Kart" }]}
        {...p}
      />
    ),
    defaultValue: { todo: ["c1"], done: [] },
    value: { todo: ["c1"], done: [] },
  },
  { name: "MonthCalendar", file: "composite/month-calendar.tsx", el: (p) => <UI.MonthCalendar {...p} />, defaultValue: D1, value: D1 },
  {
    name: "WeeklyHoursEditor",
    file: "composite/weekly-hours-editor.tsx",
    el: (p) => <UI.WeeklyHoursEditor {...p} />,
    defaultValue: UI.DEFAULT_WEEKLY_HOURS,
    value: UI.DEFAULT_WEEKLY_HOURS,
  },
  { name: "DateExceptionList", file: "composite/date-exception-list.tsx", el: (p) => <UI.DateExceptionList {...p} />, defaultValue: [], value: [] },
  // ── Menü/gezinme kökleri ─────────────────────────────────────────────
  {
    name: "Command",
    file: "ui/command.tsx",
    el: (p) => (
      <UI.Command {...p}>
        <UI.CommandInput placeholder="Ara" />
        <UI.CommandList>
          <UI.CommandItem value="a">Alfa</UI.CommandItem>
          <UI.CommandItem value="b">Beta</UI.CommandItem>
        </UI.CommandList>
      </UI.Command>
    ),
    defaultValue: "a",
    value: "a",
  },
  {
    name: "ToolbarToggleGroup",
    file: "ui/toolbar.tsx",
    el: (p) => (
      <UI.Toolbar aria-label="Araçlar">
        <UI.ToolbarToggleGroup type="single" {...p}>
          <UI.ToolbarToggleItem value="a">Alfa</UI.ToolbarToggleItem>
          <UI.ToolbarToggleItem value="b">Beta</UI.ToolbarToggleItem>
        </UI.ToolbarToggleGroup>
      </UI.Toolbar>
    ),
    defaultValue: "a",
    value: "a",
    interact: () => user().click(screen.getByRole("radio", { name: "Beta" })),
    check: checkedRadio("Alfa"),
  },
  // ── 0.2–0.3 (origin/main) ───────────────────────────────────────────
  {
    name: "OptionForm",
    file: "composite/option-form.tsx",
    el: (p) => (
      <UI.OptionForm
        idPrefix="smoke"
        fields={[
          {
            name: "mode",
            type: "enum",
            label: "Mod",
            choices: [
              { value: "a", label: "Alfa" },
              { value: "b", label: "Beta" },
            ],
          },
        ]}
        {...p}
      />
    ),
    defaultValue: { mode: "a" },
    value: { mode: "a" },
    interact: () => user().click(screen.getByRole("radio", { name: "Beta" })),
    check: checkedRadio("Alfa"),
  },
  // ── 0.11.0 ────────────────────────────────────────────────────────────
  {
    name: "BillingPeriodToggle",
    file: "marketing/billing-period-toggle.tsx",
    el: (p) => <UI.BillingPeriodToggle monthlyLabel="Alfa" yearlyLabel="Beta" {...p} />,
    defaultValue: "monthly",
    value: "monthly",
    interact: () => user().click(screen.getByRole("radio", { name: "Beta" })),
    check: checkedRadio("Alfa"),
  },
  {
    name: "TwoFactorSetup",
    file: "composite/two-factor-setup.tsx",
    el: (p) => <UI.TwoFactorSetup otpauthUri="otpauth://totp/a?secret=JBSWY3DP" secret="JBSWY3DP" onVerify={vi.fn()} {...p} />,
    defaultValue: "12",
    value: "12",
    interact: () => user().type(screen.getByRole("textbox"), "3"),
    check: () => expect(screen.getByRole("textbox")).toHaveValue("12"),
  },
];

/**
 * Sözleşmeye tam uymayan (defaultValue ya da onValueChange eksik) ya da jsdom'da
 * anlamlı etkileşimi olmayan değer bileşenleri — gerekçeli.
 */
const VALUE_SKIP: Record<string, string> = {
  "commerce/rating-input.tsx": "Sözleşme açığı: value zorunlu, defaultValue yok (yalnızca kontrollü) — ayrı testlerde kapsanıyor",
  "commerce/condition-selector.tsx": "Sözleşme açığı: defaultValue yok (yalnızca kontrollü)",
  "composite/notification-preferences.tsx": "Sözleşme açığı: value zorunlu, defaultValue yok (yalnızca kontrollü)",
  "ui-extras/range-calendar.tsx": "Sözleşme açığı: defaultValue yok (yalnızca kontrollü)",
  "composite/location-picker.tsx": "Yalnızca onValueChange (seçim olayı); value/defaultValue yok",
  "composite/data-table.tsx": "Kök barrel dışı (alt giriş); data-table-state-view.test kapsıyor",
  "composite/scheduler.tsx": "Kök barrel dışı (alt giriş); faz5d1-scheduling.test kapsıyor",
  "composite/image-viewer.tsx": "Kök barrel dışı (alt giriş); faz5b-capture-media.test kapsıyor",
  "composite/virtual-list.tsx": "Kök barrel dışı (alt giriş); faz5e2-navigation-virtual.test kapsıyor",
  "ui/tree-view.tsx": "Kök barrel dışı (alt giriş)",
  "ui/drawer.tsx": "onValueChange yalnızca snap noktası içindir; open/onOpenChange OPEN_CASES'te",
  "composite/action-sheet.tsx": "Seçim olayı (onValueChange) değer tutmaz; open/onOpenChange OPEN_CASES'te",
  "composite/confirm-sheet.tsx": "Değer tutmaz; open/onOpenChange OPEN_CASES'te",
  "composite/filter-sheet.tsx": "Taslak değer sheet içinde; open/onOpenChange OPEN_CASES'te",
  "composite/keyboard-shortcuts-help.tsx": "Arama değeri dialog içinde; open/onOpenChange OPEN_CASES'te",
  "composite/text-workspace.tsx":
    "Düzenlenebilir mod bilinçli kontrolsüz (<textarea defaultValue>, hidrasyon öncesi metni korur); value yalnız readOnly çıktı — text-workspace.test kapsıyor",
};

describe.each(VALUE_CASES)("değer sözleşmesi: $name", (c) => {
  it("kontrolsüz: defaultValue ile render olur", async () => {
    const onValueChange = vi.fn();
    const { container } = render(c.el({ defaultValue: c.defaultValue, onValueChange }));
    expect(container.firstChild).not.toBeNull();
    if (c.interact) {
      await c.interact();
      expect(onValueChange).toHaveBeenCalled();
    }
  });

  it("kontrollü: value yansır, etkileşim onValueChange çağırır ve değer korunur", async () => {
    const onValueChange = vi.fn();
    const { container } = render(c.el({ value: c.value, onValueChange }));
    expect(container.firstChild).not.toBeNull();
    c.check?.();
    if (c.interact) {
      await c.interact();
      expect(onValueChange).toHaveBeenCalled();
      c.check?.();
    }
  });
});

// ── Açılır-kapanır bileşenler ───────────────────────────────────────────

interface OpenCase {
  name: string;
  file: string;
  el: (p: P) => React.ReactElement;
  /** Açıkken görünen içerik. */
  content: () => HTMLElement | null;
  /** Escape ile kapanma isteği beklenmiyorsa false. */
  escape?: boolean;
}

const dialogContent = () => screen.queryByRole("dialog");
const OPEN_CASES: OpenCase[] = [
  {
    name: "Dialog",
    file: "ui/dialog.tsx",
    el: (p) => (
      <UI.Dialog {...p}>
        <UI.DialogContent>
          <UI.DialogTitle>Başlık</UI.DialogTitle>
          <UI.DialogDescription>Açıklama</UI.DialogDescription>
        </UI.DialogContent>
      </UI.Dialog>
    ),
    content: dialogContent,
  },
  {
    name: "AlertDialog",
    file: "ui/alert-dialog.tsx",
    el: (p) => (
      <UI.AlertDialog {...p}>
        <UI.AlertDialogContent>
          <UI.AlertDialogTitle>Başlık</UI.AlertDialogTitle>
          <UI.AlertDialogDescription>Açıklama</UI.AlertDialogDescription>
          <UI.AlertDialogCancel>Vazgeç</UI.AlertDialogCancel>
        </UI.AlertDialogContent>
      </UI.AlertDialog>
    ),
    content: () => screen.queryByRole("alertdialog"),
  },
  {
    name: "Sheet",
    file: "ui/sheet.tsx",
    el: (p) => (
      <UI.Sheet {...p}>
        <UI.SheetContent>
          <UI.SheetTitle>Başlık</UI.SheetTitle>
          <UI.SheetDescription>Açıklama</UI.SheetDescription>
        </UI.SheetContent>
      </UI.Sheet>
    ),
    content: dialogContent,
  },
  {
    name: "Drawer",
    file: "ui/drawer.tsx",
    el: (p) => (
      <UI.Drawer {...p}>
        <UI.DrawerContent>
          <UI.DrawerTitle>Başlık</UI.DrawerTitle>
          <UI.DrawerDescription>Açıklama</UI.DrawerDescription>
        </UI.DrawerContent>
      </UI.Drawer>
    ),
    content: dialogContent,
  },
  {
    name: "Popover",
    file: "ui/popover.tsx",
    el: (p) => (
      <UI.Popover {...p}>
        <UI.PopoverTrigger>Aç</UI.PopoverTrigger>
        <UI.PopoverContent>Popover içerik</UI.PopoverContent>
      </UI.Popover>
    ),
    content: () => screen.queryByText("Popover içerik"),
  },
  {
    name: "DropdownMenu",
    file: "ui/dropdown-menu.tsx",
    el: (p) => (
      <UI.DropdownMenu {...p}>
        <UI.DropdownMenuTrigger>Aç</UI.DropdownMenuTrigger>
        <UI.DropdownMenuContent>
          <UI.DropdownMenuItem>Öğe</UI.DropdownMenuItem>
        </UI.DropdownMenuContent>
      </UI.DropdownMenu>
    ),
    content: () => screen.queryByRole("menu"),
  },
  {
    name: "Collapsible",
    file: "ui/collapsible.tsx",
    el: (p) => (
      <UI.Collapsible {...p}>
        <UI.CollapsibleTrigger>Aç</UI.CollapsibleTrigger>
        <UI.CollapsibleContent>Gizli içerik</UI.CollapsibleContent>
      </UI.Collapsible>
    ),
    content: () => screen.queryByText("Gizli içerik"),
    escape: false,
  },
  {
    name: "PipelineStep",
    file: "composite/pipeline-step.tsx",
    el: (p) => (
      <UI.PipelineStep index={1} title="Büyük harf" status="ok" {...p}>
        Adım ayarları
      </UI.PipelineStep>
    ),
    content: () => screen.queryByText("Adım ayarları"),
    // Açılır bölge (disclosure): Escape ile kapanmaz
    escape: false,
  },
  {
    name: "ResponsiveDialog",
    file: "composite/responsive-dialog.tsx",
    el: (p) => (
      <UI.ResponsiveDialog title="Başlık" description="Açıklama" {...p}>
        İçerik
      </UI.ResponsiveDialog>
    ),
    content: dialogContent,
  },
  {
    name: "ActionSheet",
    file: "composite/action-sheet.tsx",
    el: (p) => <UI.ActionSheet actions={[{ key: "a", label: "Paylaş" }]} {...p} />,
    content: dialogContent,
  },
  {
    name: "ConfirmSheet",
    file: "composite/confirm-sheet.tsx",
    el: (p) => <UI.ConfirmSheet {...p} />,
    content: () => screen.queryByRole("alertdialog") ?? screen.queryByRole("dialog"),
  },
  {
    name: "CookiePreferencesDialog",
    file: "composite/cookie-preferences-dialog.tsx",
    el: (p) => <UI.CookiePreferencesDialog categories={[{ id: "a", title: "Analitik" }]} onSave={vi.fn()} {...p} />,
    content: dialogContent,
  },
  {
    name: "DestructiveConfirmDialog",
    file: "composite/destructive-confirm-dialog.tsx",
    el: (p) => <UI.DestructiveConfirmDialog title="Silinsin mi?" confirmText="acme" onConfirm={vi.fn()} {...p} />,
    content: () => screen.queryByRole("alertdialog"),
  },
  {
    name: "FilterSheet",
    file: "composite/filter-sheet.tsx",
    el: (p) => <UI.FilterSheet {...p}>Filtreler</UI.FilterSheet>,
    content: dialogContent,
  },
  {
    name: "CartDrawer",
    file: "composite/cart-drawer.tsx",
    el: (p) => <UI.CartDrawer items={[{ id: "1", title: "Ürün", price: 10, quantity: 1 }]} {...p} />,
    content: dialogContent,
  },
  {
    name: "WelcomeModal",
    file: "composite/welcome-modal.tsx",
    el: (p) => <UI.WelcomeModal title="Hoş geldin" primaryAction={{ label: "Başla" }} {...p} />,
    content: dialogContent,
  },
  {
    name: "KeyboardShortcutsHelp",
    file: "composite/keyboard-shortcuts-help.tsx",
    el: (p) => (
      <UI.KeyboardShortcutsHelp groups={[{ group: "Genel", items: [{ keys: ["?"], label: "Yardım" }] }]} {...p} />
    ),
    content: dialogContent,
  },
  {
    name: "LightboxViewer",
    file: "composite/lightbox-viewer.tsx",
    el: (p) => <UI.LightboxViewer images={[{ src: "data:image/png;base64,", alt: "Foto" }]} {...p} />,
    content: dialogContent,
  },
  {
    name: "ResponsiveMenu",
    file: "composite/responsive-menu.tsx",
    el: (p) => <UI.ResponsiveMenu items={[{ key: "a", label: "Düzenle" }]} {...p} />,
    content: () => screen.queryByRole("menu") ?? screen.queryByRole("dialog"),
  },
];

const OPEN_SKIP: Record<string, string> = {
  "ui/tooltip.tsx": "Radix Tooltip; hover/odak zamanlayıcıları jsdom'da güvenilmez",
  "ui/hover-card.tsx": "Hover zamanlayıcıları jsdom'da güvenilmez",
  "ui/sidebar.tsx": "SidebarProvider open = genişlik durumu (overlay değil); components.test kapsıyor",
  "composite/product-tour-coachmark.tsx": "Hedef eleman ölçümü (getBoundingClientRect) gerektirir",
  "composite/long-press-menu.tsx": "Uzun basma zamanlayıcısıyla açılır; render smoke aşağıda",
  "composite/swipeable-row.tsx": "open = kaydırma ofseti (overlay değil); render smoke aşağıda",
  "composite/saved-filter-menu.tsx": "Değer sözleşmesi VALUE_CASES'te; menü açık durumu ayrı testte",
};

describe.each(OPEN_CASES)("açık/kapalı sözleşmesi: $name", (c) => {
  it("defaultOpen içeriği gösterir", () => {
    render(c.el({ defaultOpen: true }));
    expect(c.content()).not.toBeNull();
  });

  it("open={false} içeriği göstermez", () => {
    render(c.el({ open: false, onOpenChange: vi.fn() }));
    const node = c.content();
    if (node) expect(node).not.toBeVisible();
  });

  it("kontrollü open: Escape onOpenChange(false) çağırır, içerik açık kalır", () => {
    const onOpenChange = vi.fn();
    render(c.el({ open: true, onOpenChange }));
    const node = c.content();
    expect(node).not.toBeNull();
    if (c.escape === false) return;
    fireEvent.keyDown(node!, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(c.content()).not.toBeNull();
  });
});

describe("render smoke (overlay olmayan open taşıyıcılar)", () => {
  it("LongPressMenu ve SwipeableRow render olur", () => {
    render(
      <>
        <UI.LongPressMenu items={[{ key: "a", label: "Sil" }]}>
          <span>Satır</span>
        </UI.LongPressMenu>
        <UI.SwipeableRow actions={[{ key: "a", label: "Sil" }]}>
          <span>Kaydır</span>
        </UI.SwipeableRow>
      </>,
    );
    expect(screen.getByText("Satır")).toBeInTheDocument();
    expect(screen.getByText("Kaydır")).toBeInTheDocument();
  });
});

// ── Meta: yeni bileşenler sınıflandırılmadan geçemez ───────────────────
const COMPONENTS_DIR = resolve(__dirname, "../src/components");
function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = join(dir, e.name);
    if (e.isDirectory()) return walk(full);
    return e.name.endsWith(".tsx") ? [full] : [];
  });
}
const files = walk(COMPONENTS_DIR).map((f) => ({
  file: relative(COMPONENTS_DIR, f).split(sep).join("/"),
  text: readFileSync(f, "utf8"),
}));

describe("etkileşim smoke kapsamı", () => {
  it("onValueChange bildiren her bileşen test tablosunda ya da gerekçeli skip listesinde", () => {
    const covered = new Set([...VALUE_CASES.map((c) => c.file), ...Object.keys(VALUE_SKIP)]);
    const missing = files
      .filter((f) => /\bonValueChange\?\s*:/.test(f.text))
      .map((f) => f.file)
      .filter((f) => !covered.has(f));
    expect(missing).toEqual([]);
  });

  it("onOpenChange bildiren her bileşen test tablosunda ya da gerekçeli skip listesinde", () => {
    const covered = new Set([...OPEN_CASES.map((c) => c.file), ...Object.keys(OPEN_SKIP)]);
    const missing = files
      .filter((f) => /\bonOpenChange\?\s*:/.test(f.text))
      .map((f) => f.file)
      .filter((f) => !covered.has(f));
    expect(missing).toEqual([]);
  });
});
