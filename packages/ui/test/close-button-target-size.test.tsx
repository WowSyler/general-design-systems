import { act, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogRoot,
  ResponsiveDialogTitle,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "../src";
import { setViewport } from "./setup";

/** WCAG 2.2 SC 2.5.8: en az 24x24 CSS px; kaba işaretçide DS kuralı 44x44. */
function expectTargetSize(btn: HTMLElement) {
  const tokens = btn.className.split(/\s+/);
  expect(tokens).toContain("size-6");
  expect(tokens).toContain("pointer-coarse:size-11");
  expect(tokens).toEqual(expect.arrayContaining(["inline-flex", "items-center", "justify-center"]));
  expect(tokens).toContain("focus-visible:ring-2");
  expect(tokens).toContain("focus-visible:ring-ring");
  // Görsel ikon aynı boyutta kalır (16px).
  const icon = btn.querySelector("svg")!;
  expect(icon.getAttribute("class")).toContain("size-4");
}

describe("Close button target size", () => {
  it("SheetContent close button is 24px (44px coarse)", () => {
    render(
      <Sheet open>
        <SheetContent>
          <SheetTitle>T</SheetTitle>
          <SheetDescription>D</SheetDescription>
        </SheetContent>
      </Sheet>,
    );
    expectTargetSize(screen.getByRole("button", { name: "Kapat" }));
  });

  it("DialogContent close button is 24px (44px coarse)", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>T</DialogTitle>
          <DialogDescription>D</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expectTargetSize(screen.getByRole("button", { name: "Kapat" }));
  });
});

describe("ResponsiveDialogContent closeLabel", () => {
  const ui = (closeLabel?: string) => (
    <ResponsiveDialogRoot open>
      <ResponsiveDialogContent closeLabel={closeLabel}>
        <ResponsiveDialogTitle>T</ResponsiveDialogTitle>
        <ResponsiveDialogDescription>D</ResponsiveDialogDescription>
      </ResponsiveDialogContent>
    </ResponsiveDialogRoot>
  );

  it("passes closeLabel through to DialogContent on desktop", () => {
    act(() => setViewport(1024));
    render(ui("Schließen"));
    expectTargetSize(screen.getByRole("button", { name: "Schließen" }));
    expect(screen.queryByRole("button", { name: "Kapat" })).toBeNull();
  });

  it("does not leak closeLabel to the DOM on the mobile Drawer branch", () => {
    act(() => setViewport(500));
    render(ui("Schließen"));
    const dialog = screen.getByRole("dialog");
    expect(dialog).not.toHaveAttribute("closelabel");
    expect(dialog).not.toHaveAttribute("closeLabel");
    expect(dialog.outerHTML).not.toContain("Schließen");
    act(() => setViewport(1024));
  });
});
