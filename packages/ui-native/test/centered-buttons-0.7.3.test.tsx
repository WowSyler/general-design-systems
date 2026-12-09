/**
 * 0.7.3 — Ortalanmış kaplardaki DS düğmeleri sola yaslanmamalı (NovaDermIQ geri bildirimi).
 * Button varsayılanı `layout="start"` (alignSelf flex-start) kabın alignItems'ını ezer; ErrorState
 * yeniden dene, LockedOverlay ve OnboardingCarousel düğmeleri `layout="auto"` kullanır.
 */
import * as React from "react";
import { screen } from "@testing-library/react";
import { Text } from "react-native";
import { describe, expect, it } from "vitest";

import { ErrorState, LockedOverlay, OnboardingCarousel } from "../src/index";
import { renderWithTheme } from "./utils";

function rnStyle(el: Element, prop: string): string {
  const kebab = prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const inline = (el as HTMLElement).style.getPropertyValue(kebab);
  if (inline !== "") return inline;
  const cls = Array.from(el.classList).find((c) => c.startsWith(`r-${prop}-`));
  if (cls === undefined) return "";
  for (const sheet of Array.from(document.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      if (rule.cssText.startsWith(`.${cls} `) || rule.cssText.startsWith(`.${cls}{`)) {
        return rule.cssText.match(new RegExp(`${kebab}:\\s*([^;}]+)`))?.[1]?.trim() ?? "";
      }
    }
  }
  return "";
}

const notStart = (name: RegExp | string) =>
  expect(rnStyle(screen.getByRole("button", { name }), "alignSelf")).not.toBe("flex-start");

describe("ortalanmış kaplarda düğme hizası (0.7.3)", () => {
  it("ErrorState yeniden dene düğmesi kabı izler (ortalı)", () => {
    renderWithTheme(<ErrorState title="Hata" description="Bir şey ters gitti" onRetry={() => {}} retryLabel="Tekrar dene" />);
    notStart("Tekrar dene");
  });

  it("ErrorState actionLayout=stretch tam genişlik kalır", () => {
    renderWithTheme(
      <ErrorState title="Hata" description="x" onRetry={() => {}} retryLabel="Tekrar dene" actionLayout="stretch" />,
    );
    expect(rnStyle(screen.getByRole("button", { name: "Tekrar dene" }), "alignSelf")).toBe("stretch");
  });

  it("LockedOverlay kilit açma düğmesi ortalı", () => {
    renderWithTheme(
      <LockedOverlay locked onUnlock={() => {}} ctaLabel="Kilidi aç">
        <Text>içerik</Text>
      </LockedOverlay>,
    );
    notStart("Kilidi aç");
  });

  it("OnboardingCarousel ileri düğmesi sağ yuvayı izler", () => {
    renderWithTheme(
      <OnboardingCarousel
        slides={[
          { title: "Bir", description: "a" },
          { title: "İki", description: "b" },
        ]}
        nextLabel="İleri"
      />,
    );
    notStart("İleri");
  });
});

describe("BudgetBar fractionDigits (0.7.5)", () => {
  it("varsayılan 0 hane; fractionDigits=2 ile ondalıklar görünür", async () => {
    const { BudgetBar } = await import("../src/index");
    const { unmount } = renderWithTheme(<BudgetBar label="Market" spent={397.5} limit={500} currency="EUR" locale="de-DE" />);
    expect(screen.getByText(/398\s?€ \/ 500\s?€/)).toBeTruthy();
    unmount();
    renderWithTheme(<BudgetBar label="Market" spent={397.5} limit={500} currency="EUR" locale="de-DE" fractionDigits={2} />);
    expect(screen.getByText(/397,50\s?€ \/ 500,00\s?€/)).toBeTruthy();
  });
});
