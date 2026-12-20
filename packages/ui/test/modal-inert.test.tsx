/**
 * Açık modalın arkasındaki sayfa `aria-hidden`'a ek olarak `inert` taşır (axe `aria-hidden-focus`);
 * kapanınca ikisi de kalkar. Odak tuzağı, Escape ve odağın tetikleyiciye dönüşü değişmez.
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { describe, expect, it } from "vitest";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  CopyButton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "../src";

const inertElements = () => Array.from(document.querySelectorAll("[inert]"));
const page = () => screen.getByTestId("page");

/** Sayfa (tetikleyiciyle) + canlı bölge; modal bunların dışına, body'ye çizilir. */
function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main data-testid="page">
        <a href="/x">Bağlantı</a>
        {children}
      </main>
      <div aria-live="polite" data-testid="live">
        Kaydedildi
      </div>
    </>
  );
}

const modals = {
  Dialog: (
    <Dialog>
      <DialogTrigger>Aç</DialogTrigger>
      <DialogContent>
        <DialogTitle>Başlık</DialogTitle>
        <DialogDescription>Açıklama</DialogDescription>
        <button>İçeride</button>
      </DialogContent>
    </Dialog>
  ),
  AlertDialog: (
    <AlertDialog>
      <AlertDialogTrigger>Aç</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Başlık</AlertDialogTitle>
        <AlertDialogDescription>Açıklama</AlertDialogDescription>
        <AlertDialogCancel>İçeride</AlertDialogCancel>
      </AlertDialogContent>
    </AlertDialog>
  ),
  Sheet: (
    <Sheet>
      <SheetTrigger>Aç</SheetTrigger>
      <SheetContent>
        <SheetTitle>Başlık</SheetTitle>
        <SheetDescription>Açıklama</SheetDescription>
        <button>İçeride</button>
      </SheetContent>
    </Sheet>
  ),
  Drawer: (
    <Drawer>
      <DrawerTrigger>Aç</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Başlık</DrawerTitle>
        <DrawerDescription>Açıklama</DrawerDescription>
        <button>İçeride</button>
      </DrawerContent>
    </Drawer>
  ),
  DropdownMenu: (
    <DropdownMenu>
      <DropdownMenuTrigger>Aç</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>İçeride</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

describe("modal açıkken arkadaki sayfa inert", () => {
  it.each(Object.keys(modals) as (keyof typeof modals)[])("%s: açılınca inert, Escape'te kalkar, odak tetikleyiciye döner", async (name) => {
    const user = userEvent.setup();
    render(<Page>{modals[name]}</Page>);
    expect(inertElements()).toEqual([]);
    const trigger = screen.getByRole("button", { name: "Aç" });
    await user.click(trigger);
    const inside = await screen.findByText("İçeride");

    await waitFor(() => expect(page().closest("[inert]")).not.toBeNull());
    // Modalın kendisi ve canlı bölge (toast) etkin kalır.
    expect(inside.closest("[inert]")).toBeNull();
    expect(screen.getByTestId("live").closest("[inert]")).toBeNull();
    // inert, Radix'in aria-hidden işaretleriyle sınırlıdır.
    for (const el of inertElements()) expect(el).toHaveAttribute("aria-hidden", "true");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(inertElements()).toEqual([]));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("modal olmayan Dialog ve DropdownMenu sayfayı etkilemez", async () => {
    const user = userEvent.setup();
    render(
      <Page>
        <Dialog modal={false}>
          <DialogTrigger>Diyalog</DialogTrigger>
          <DialogContent>
            <DialogTitle>Başlık</DialogTitle>
            <DialogDescription>Açıklama</DialogDescription>
          </DialogContent>
        </Dialog>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger>Menü</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Öğe</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Page>,
    );
    await user.click(screen.getByRole("button", { name: "Diyalog" }));
    await screen.findByRole("dialog");
    await act(async () => {});
    expect(inertElements()).toEqual([]);
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Menü" }));
    await screen.findByRole("menu");
    await act(async () => {});
    expect(inertElements()).toEqual([]);
  });

  it("iç içe: diyalogdaki menü diyaloğu da inert yapar; menü kapanınca diyalog etkin, sayfa inert kalır", async () => {
    const user = userEvent.setup();
    render(
      <Page>
        <Dialog>
          <DialogTrigger>Aç</DialogTrigger>
          <DialogContent>
            <DialogTitle>Başlık</DialogTitle>
            <DialogDescription>Açıklama</DialogDescription>
            <DropdownMenu>
              <DropdownMenuTrigger>Menü</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Öğe</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </DialogContent>
        </Dialog>
      </Page>,
    );
    await user.click(screen.getByRole("button", { name: "Aç" }));
    const dialog = await screen.findByRole("dialog");
    const menuTrigger = screen.getByText("Menü");
    await user.click(menuTrigger);
    await screen.findByText("Öğe");
    await waitFor(() => expect(dialog.closest("[inert]")).not.toBeNull());

    await user.keyboard("{Escape}");
    await waitFor(() => expect(dialog.closest("[inert]")).toBeNull());
    expect(page().closest("[inert]")).not.toBeNull();
    await waitFor(() => expect(menuTrigger).toHaveFocus());

    await user.keyboard("{Escape}");
    await waitFor(() => expect(inertElements()).toEqual([]));
  });

  it("axe tüm sayfada aria-hidden-focus bulmaz (inert olmadan bulurdu)", async () => {
    const user = userEvent.setup();
    render(<Page>{modals.Dialog}</Page>);
    await user.click(screen.getByRole("button", { name: "Aç" }));
    await waitFor(() => expect(inertElements().length).toBeGreaterThan(0));
    const violations = async () =>
      (await axe.run(document.body, { runOnly: ["aria-hidden-focus"] })).violations.map((v) => v.id);
    expect(await violations()).toEqual([]);
    for (const el of inertElements()) el.removeAttribute("inert");
    expect(await violations()).toEqual(["aria-hidden-focus"]);
  });

  it("çıkış animasyonu sürerken sayfa yeniden etkindir", async () => {
    render(<Page>{modals.Dialog}</Page>);
    await userEvent.setup().click(screen.getByRole("button", { name: "Aç" }));
    await waitFor(() => expect(inertElements().length).toBeGreaterThan(0));
    // Radix, animasyon bitene kadar içeriği data-state="closed" ile DOM'da tutar.
    screen.getByRole("dialog").setAttribute("data-state", "closed");
    await waitFor(() => expect(inertElements()).toEqual([]));
  });

  it("uygulamanın kendi koyduğu inert kapanınca silinmez", async () => {
    const user = userEvent.setup();
    const own = document.createElement("aside");
    own.setAttribute("inert", "");
    own.innerHTML = "<button>Pasif</button>";
    document.body.appendChild(own);
    try {
      render(<Page>{modals.Dialog}</Page>);
      await user.click(screen.getByRole("button", { name: "Aç" }));
      await waitFor(() => expect(page().closest("[inert]")).not.toBeNull());
      await user.keyboard("{Escape}");
      await waitFor(() => expect(page().closest("[inert]")).toBeNull());
      expect(own).toHaveAttribute("inert");
    } finally {
      own.remove();
    }
  });

  it("içinde canlı bölge olan düğme (CopyButton) de inert: Radix yalnız içeriğini gizler, düğme adsız kalırdı", async () => {
    const user = userEvent.setup();
    render(
      <Page>
        <CopyButton value="x" label="Kopyala" />
        {modals.Dialog}
      </Page>,
    );
    const copy = screen.getByRole("button", { name: "Kopyala" });
    await user.click(screen.getByRole("button", { name: "Aç" }));
    await waitFor(() => expect(copy.closest("[inert]")).not.toBeNull());
    await user.keyboard("{Escape}");
    await waitFor(() => expect(inertElements()).toEqual([]));
  });

  it("açıkken DOM'dan kaldırılan modal sayfayı inert bırakmaz", async () => {
    const view = (open: boolean) => (
      <Page>
        {open ? (
          <Dialog open>
            <DialogContent>
              <DialogTitle>Başlık</DialogTitle>
              <DialogDescription>Açıklama</DialogDescription>
            </DialogContent>
          </Dialog>
        ) : null}
      </Page>
    );
    const { rerender } = render(view(true));
    await waitFor(() => expect(inertElements().length).toBeGreaterThan(0));
    rerender(view(false));
    await waitFor(() => expect(inertElements()).toEqual([]));
  });

  it("content ref'i (nesne ve fonksiyon) düğümü alır ve bırakır", async () => {
    const object = React.createRef<HTMLDivElement>();
    const seen: (HTMLElement | null)[] = [];
    const callback = (node: HTMLDivElement | null) => void seen.push(node);
    const { unmount } = render(
      <>
        <Dialog open>
          <DialogContent ref={object}>
            <DialogTitle>Başlık</DialogTitle>
            <DialogDescription>Açıklama</DialogDescription>
          </DialogContent>
        </Dialog>
        <DropdownMenu open>
          <DropdownMenuTrigger>Menü</DropdownMenuTrigger>
          <DropdownMenuContent ref={callback}>
            <DropdownMenuItem>Öğe</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </>,
    );
    expect(object.current).toHaveAttribute("role", "dialog");
    expect(seen.at(-1)).toHaveAttribute("role", "menu");
    unmount();
    expect(object.current).toBeNull();
    expect(seen.at(-1)).toBeNull();
  });
});
