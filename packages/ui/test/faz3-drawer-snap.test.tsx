/**
 * Faz 3 — Drawer snap noktaları vaul Root'a iletilir; sheet kavrama kolu
 * klavyeyle snap değiştirir.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

const rootProps: Array<Record<string, unknown>> = [];

vi.mock("vaul", async () => {
  const actual = await vi.importActual<typeof import("vaul")>("vaul");
  const Root = (props: Record<string, unknown>) => {
    rootProps.push(props);
    return React.createElement(actual.Drawer.Root as React.ElementType, props);
  };
  return { ...actual, Drawer: { ...actual.Drawer, Root } };
});

import { Drawer, DrawerContent, DrawerTitle } from "../src";

describe("Drawer snapPoints", () => {
  it("snapPoints / fadeFromIndex / activeSnapPoint vaul Root'a iletilir", () => {
    rootProps.length = 0;
    const setActive = vi.fn();
    render(
      <Drawer snapPoints={[0.3, 0.6, 1]} fadeFromIndex={1} activeSnapPoint={0.6} setActiveSnapPoint={setActive}>
        <span>içerik</span>
      </Drawer>,
    );
    const last = rootProps[rootProps.length - 1]!;
    expect(last.snapPoints).toEqual([0.3, 0.6, 1]);
    expect(last.fadeFromIndex).toBe(1);
    expect(last.activeSnapPoint).toBe(0.6);
    expect(typeof last.setActiveSnapPoint).toBe("function");
  });

  it("kontrolsüz: defaultActiveSnapPoint başlangıç değeri olur", () => {
    rootProps.length = 0;
    render(
      <Drawer snapPoints={[0.3, 0.6]} defaultActiveSnapPoint={0.6}>
        <span>içerik</span>
      </Drawer>,
    );
    expect(rootProps[rootProps.length - 1]!.activeSnapPoint).toBe(0.6);
  });

  it("snapPoints yoksa snap prop'ları iletilmez", () => {
    rootProps.length = 0;
    render(
      <Drawer>
        <span>içerik</span>
      </Drawer>,
    );
    expect(rootProps[rootProps.length - 1]!.activeSnapPoint).toBeUndefined();
  });

  it("sheet kavrama kolu ↑ ile bir sonraki snap'e geçer", async () => {
    const setActive = vi.fn();
    render(
      <Drawer open snapPoints={[0.3, 0.6, 0.9]} activeSnapPoint={0.3} setActiveSnapPoint={setActive}>
        <DrawerContent variant="sheet">
          <DrawerTitle>Başlık</DrawerTitle>
        </DrawerContent>
      </Drawer>,
    );
    const handle = await screen.findByRole("button", { name: "Paneli sürükleyerek boyutlandır" });
    handle.focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(setActive).toHaveBeenCalledWith(0.6);
    await userEvent.keyboard("{Home}");
    expect(setActive).toHaveBeenLastCalledWith(0.9);
  });
});
