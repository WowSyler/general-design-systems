import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { DiffViewer, DsLocaleProvider, type DiffViewerLine } from "../src";

const lines: DiffViewerLine[] = [
  { type: "context", oldLineNumber: 1, newLineNumber: 1, content: "a" },
  { type: "remove", oldLineNumber: 2, content: "b" },
  { type: "add", newLineNumber: 2, content: "c" },
  { type: "add", newLineNumber: 3, content: "d" },
];

describe("DiffViewer labels", () => {
  it("uses custom labels for summary and sr-only prefixes", () => {
    const { container } = render(
      <DiffViewer
        lines={lines}
        labels={{ added: "added", summary: "{additions} added, {deletions} removed" }}
      />
    );
    expect(screen.getByRole("group")).toHaveAttribute("aria-label", "2 added, 1 removed");
    const sr = Array.from(container.querySelectorAll(".sr-only")).map((e) => e.textContent);
    expect(sr).toContain("added: ");
    // Unspecified keys keep the default text.
    expect(sr).toContain("silindi: ");
  });

  it("localizes the view badge", () => {
    const { rerender } = render(
      <DiffViewer lines={lines} labels={{ unified: "unified", split: "split" }} />
    );
    expect(screen.getByText("unified")).toBeInTheDocument();
    rerender(<DiffViewer lines={lines} view="split" labels={{ unified: "unified", split: "split" }} />);
    expect(screen.getByText("split")).toBeInTheDocument();
  });

  it("renders no file name span when fileName is missing", () => {
    const { container } = render(<DiffViewer lines={lines} />);
    expect(container.querySelector("span.font-medium.text-foreground")).toBeNull();
    expect(screen.getByRole("group").getAttribute("aria-label")).toBe(
      "2 satır eklendi, 1 satır silindi"
    );
  });

  it("falls back to the tr dictionary (useDsMessages) when labels are not given", () => {
    const { container } = render(<DiffViewer fileName="x.ts" lines={lines} />);
    expect(screen.getByText("x.ts")).toBeInTheDocument();
    expect(screen.getByText("birleşik")).toBeInTheDocument();
    expect(screen.getByRole("group")).toHaveAttribute(
      "aria-label",
      "x.ts: 2 satır eklendi, 1 satır silindi"
    );
    const sr = Array.from(container.querySelectorAll(".sr-only")).map((e) => e.textContent);
    expect(sr).toEqual(expect.arrayContaining(["eklendi: ", "silindi: ", "değişmedi: "]));
  });

  it("split: her satır, unified görünümdeki gibi ekran okuyucu öneki taşır", () => {
    const { container } = render(
      <DiffViewer lines={lines} view="split" labels={{ added: "added", removed: "removed", unchanged: "unchanged" }} />
    );
    const [left, right] = Array.from(screen.getByRole("group").children).map((column) =>
      Array.from(column.children).map((row) => row.querySelector(".sr-only")?.textContent ?? null)
    );
    // Eşi olmayan taraf boş hücredir ve önek taşımaz.
    expect(left).toEqual(["unchanged: ", "removed: ", null]);
    expect(right).toEqual(["unchanged: ", "added: ", "added: "]);
    expect(container.querySelectorAll(".whitespace-pre")[1]?.textContent).toBe("b");
  });

  it("split: önekler sözlükten gelir (tr, en)", () => {
    const prefixes = (c: HTMLElement) => Array.from(c.querySelectorAll(".sr-only")).map((e) => e.textContent);
    expect(prefixes(render(<DiffViewer lines={lines} view="split" />).container)).toEqual(
      expect.arrayContaining(["silindi: ", "eklendi: "])
    );
    expect(
      prefixes(
        render(
          <DsLocaleProvider locale="en">
            <DiffViewer lines={lines} view="split" />
          </DsLocaleProvider>
        ).container
      )
    ).toEqual(expect.arrayContaining(["removed: ", "added: "]));
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <DiffViewer lines={lines} labels={{ summary: "{additions} added, {deletions} removed" }} />
    );
    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
