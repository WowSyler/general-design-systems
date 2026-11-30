import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { describe, expect, it } from "vitest";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  LanguageSelector,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  UserAccountMenu,
  type LanguageSelectorOption,
} from "../src";

/** Deneysel olduğu için axe'ta varsayılan kapalı; açıkça etkinleştirilir. */
const mismatchRule = {
  runOnly: { type: "rule" as const, values: ["label-content-name-mismatch", "button-name"] },
  rules: { "label-content-name-mismatch": { enabled: true } },
};

/**
 * WCAG 2.5.3 (Label in Name): erişilebilir ad, görünen metni içermeli.
 * axe'ın label-content-name-mismatch kuralı jsdom'da kısa kodları ("DE") ve
 * e-postaları "insan dili değil" sayıp atladığı için ayrıca elle doğrulanır.
 * Görünen metin: aria-hidden alt ağaçları hariç metin düğümleri, boşlukla.
 */
function visibleText(el: Element): string {
  const parts: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      parts.push(node.textContent ?? "");
      return;
    }
    if (node instanceof Element && node.getAttribute("aria-hidden") === "true") return;
    node.childNodes.forEach(walk);
  };
  walk(el);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function expectLabelInName(el: Element) {
  const name = (el.getAttribute("aria-label") ?? visibleText(el)).toLowerCase();
  const visible = visibleText(el).toLowerCase();
  expect(visible).not.toBe("");
  expect(name).toContain(visible);
}

const languages: LanguageSelectorOption[] = [
  { value: "en", flag: "🇬🇧", name: "English", nativeName: "English", code: "EN" },
  { value: "de", flag: "🇩🇪", name: "German", nativeName: "Deutsch", code: "DE" },
];

describe("LanguageSelector etiketleri", () => {
  it("varsayılan tetik etiketi görünen kodu içerir (compact, axe)", async () => {
    const { container } = render(
      <LanguageSelector languages={languages} value="de" label="Language" />,
    );
    const trigger = screen.getByRole("button");
    expect(trigger.getAttribute("aria-label")).toContain("DE");
    expectLabelInName(trigger);
    const res = await axe.run(container, mismatchRule);
    expect(res.violations).toEqual([]);
  });

  it("varsayılan tetik etiketi görünen metni içerir (full, axe)", async () => {
    const { container } = render(
      <LanguageSelector languages={languages} value="de" label="Language" variant="full" />,
    );
    expectLabelInName(screen.getByRole("button"));
    const res = await axe.run(container, mismatchRule);
    expect(res.violations).toEqual([]);
  });

  it("varsayılan etikette Türkçe sabit yoktur; label kullanılır", () => {
    render(<LanguageSelector languages={languages} value="de" label="Language" />);
    const name = screen.getByRole("button").getAttribute("aria-label") ?? "";
    expect(name).not.toMatch(/^Dil:/);
    expect(name).toContain("Language");
  });

  it("triggerAriaLabel string kabul eder", () => {
    render(<LanguageSelector languages={languages} value="de" triggerAriaLabel="Sprache: DE" />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-label", "Sprache: DE");
  });

  it("triggerAriaLabel fonksiyonu seçili dille çağrılır", () => {
    render(
      <LanguageSelector
        languages={languages}
        value="de"
        triggerAriaLabel={(lang) => `Current: ${lang.name} (${lang.code})`}
      />,
    );
    expect(screen.getByRole("button")).toHaveAttribute("aria-label", "Current: German (DE)");
  });
});

describe("UserAccountMenu etiketleri", () => {
  const user = { name: "Ada Lovelace", email: "ada@example.com" };

  it("triggerAriaLabel full varyantta da uygulanır", () => {
    render(<UserAccountMenu user={user} variant="full" triggerAriaLabel="Ada Lovelace ada@example.com, account" />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-label", "Ada Lovelace ada@example.com, account");
  });

  it("triggerAriaLabel tetik etiketini değiştirir (compact, axe)", async () => {
    const { container } = render(
      <UserAccountMenu user={user} variant="compact" triggerAriaLabel="Account menu" />,
    );
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveAttribute("aria-label", "Account menu");
    // Avatar baş harfleri ("AL") görünen ad sayılmamalı: tetikte aria-hidden.
    expect(visibleText(trigger)).toBe("");
    const res = await axe.run(container, mismatchRule);
    expect(res.violations).toEqual([]);
  });

  it("full varyantta varsayılan ad axe uyumsuzluğu üretmez", async () => {
    const { container } = render(<UserAccountMenu user={user} variant="full" />);
    expectLabelInName(screen.getByRole("button"));
    const res = await axe.run(container, mismatchRule);
    expect(res.violations).toEqual([]);
  });

  it("çıkış satırında varsayılan olarak kısayol gösterilmez", async () => {
    const u = userEvent.setup();
    render(<UserAccountMenu user={user} variant="compact" actions={[]} signOutLabel="Sign out" />);
    await u.click(screen.getByRole("button"));
    const item = await screen.findByRole("menuitem", { name: /sign out/i });
    expect(item.querySelector("kbd")).toBeNull();
  });

  it("signOutShortcut verilirse kbd olarak gösterilir", async () => {
    const u = userEvent.setup();
    render(
      <UserAccountMenu
        user={user}
        variant="compact"
        actions={[]}
        signOutLabel="Sign out"
        signOutShortcut={["Ctrl", "Q"]}
      />,
    );
    await u.click(screen.getByRole("button"));
    const item = await screen.findByRole("menuitem", { name: /sign out/i });
    expect(Array.from(item.querySelectorAll("kbd")).map((k) => k.textContent)).toEqual(["Ctrl", "Q"]);
  });

  it("varsayılan eylem etiketleri prop ile değiştirilebilir", async () => {
    const u = userEvent.setup();
    render(
      <UserAccountMenu
        user={user}
        variant="compact"
        profileLabel="Profile"
        settingsLabel="Settings"
        themeLabel="Theme"
        shortcutsLabel="Keyboard shortcuts"
      />,
    );
    await u.click(screen.getByRole("button"));
    const menu = await screen.findByRole("menu");
    for (const name of ["Profile", "Settings", "Theme", "Keyboard shortcuts"]) {
      expect(within(menu).getByRole("menuitem", { name: new RegExp(name) })).toBeInTheDocument();
    }
  });
});

describe("Sheet / Dialog closeLabel", () => {
  it("SheetContent varsayılan olarak 'Close' gösterir", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>T</SheetTitle>
          <SheetDescription>D</SheetDescription>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("SheetContent closeLabel uygular ve DOM'a sızdırmaz", () => {
    render(
      <Sheet open>
        <SheetContent closeLabel="Schließen">
          <SheetTitle>T</SheetTitle>
          <SheetDescription>D</SheetDescription>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    expect(screen.getByRole("dialog")).not.toHaveAttribute("closelabel");
    expect(screen.getByRole("dialog")).not.toHaveAttribute("closeLabel");
  });

  it("DialogContent closeLabel uygular", () => {
    render(
      <Dialog open>
        <DialogContent closeLabel="Kapat">
          <DialogTitle>T</DialogTitle>
          <DialogDescription>D</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("button", { name: "Kapat" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });
});
