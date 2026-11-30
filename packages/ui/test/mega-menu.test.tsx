import { render, screen, waitFor, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { MegaMenu, type MegaMenuSection } from "../src";

const sections: MegaMenuSection[] = [
  {
    id: "text",
    title: "Text",
    items: [
      { id: "upper", label: "Uppercase", href: "/upper", description: "Make caps" },
      { id: "lower", label: "Lowercase", href: "/lower" },
    ],
  },
  {
    id: "dev",
    title: "Developer",
    items: [
      { id: "json", label: "JSON format", href: "/json" },
      { id: "b64", label: "Base64", href: "/b64" },
    ],
  },
];

function setup(props: Partial<React.ComponentProps<typeof MegaMenu>> = {}) {
  return render(<MegaMenu label="Tools" sections={sections} {...props} />);
}

describe("MegaMenu", () => {
  it("tıklayınca açılır ve aria-expanded true olur", async () => {
    const user = userEvent.setup();
    setup();
    const trigger = screen.getByRole("button", { name: /tools/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls");
    expect(await screen.findByRole("link", { name: /uppercase/i })).toBeInTheDocument();
    const id = trigger.getAttribute("aria-controls")!;
    expect(document.getElementById(id)).not.toBeNull();
  });

  it("Esc kapatır ve odağı tetikleyiciye döndürür", async () => {
    const user = userEvent.setup();
    setup();
    const trigger = screen.getByRole("button", { name: /tools/i });
    await user.click(trigger);
    await screen.findByRole("link", { name: /uppercase/i });
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(trigger).toHaveFocus();
  });

  it("ArrowDown ile açılınca ilk bağlantı odaklanır", async () => {
    const user = userEvent.setup();
    setup();
    screen.getByRole("button", { name: /tools/i }).focus();
    await user.keyboard("{ArrowDown}");
    const first = await screen.findByRole("link", { name: /uppercase/i });
    await waitFor(() => expect(first).toHaveFocus());
  });

  it("Enter ile açılır", async () => {
    const user = userEvent.setup();
    setup();
    screen.getByRole("button", { name: /tools/i }).focus();
    await user.keyboard("{Enter}");
    const first = await screen.findByRole("link", { name: /uppercase/i });
    await waitFor(() => expect(first).toHaveFocus());
  });

  it("ArrowDown/ArrowUp bölüm içinde, ArrowRight/ArrowLeft bölümler arasında gezer", async () => {
    const user = userEvent.setup();
    setup();
    screen.getByRole("button", { name: /tools/i }).focus();
    await user.keyboard("{ArrowDown}");
    const upper = await screen.findByRole("link", { name: /uppercase/i });
    await waitFor(() => expect(upper).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("link", { name: /lowercase/i })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(upper).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("link", { name: /json format/i })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(upper).toHaveFocus();
  });

  it("renderLink verildiğinde çıktısı kullanılır", async () => {
    const user = userEvent.setup();
    setup({
      renderLink: ({ href, className, children, onClick }) => (
        <a href={href} className={className} onClick={onClick} data-custom="yes">
          {children}
        </a>
      ),
    });
    await user.click(screen.getByRole("button", { name: /tools/i }));
    const link = await screen.findByRole("link", { name: /uppercase/i });
    expect(link).toHaveAttribute("data-custom", "yes");
  });

  it("bağlantı tıklanınca kapanır", async () => {
    const user = userEvent.setup();
    setup({
      renderLink: ({ href, className, children, onClick }) => (
        <a
          href={href}
          className={className}
          onClick={(e) => {
            e.preventDefault();
            onClick?.();
          }}
        >
          {children}
        </a>
      ),
    });
    const trigger = screen.getByRole("button", { name: /tools/i });
    await user.click(trigger);
    await user.click(await screen.findByRole("link", { name: /uppercase/i }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });

  it("ince işaretçide 150 ms hover gecikmesiyle açılır", async () => {
    vi.useFakeTimers();
    try {
      setup();
      const trigger = screen.getByRole("button", { name: /tools/i });
      fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      act(() => {
        vi.advanceTimersByTime(60);
      });
      expect(trigger).toHaveAttribute("aria-expanded", "true");
    } finally {
      vi.useRealTimers();
    }
  });

  it("hover ile açılıp kapanınca odak tetikleyiciye taşınmaz", async () => {
    setup();
    const trigger = screen.getByRole("button", { name: /tools/i });
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    fireEvent.pointerLeave(trigger, { pointerType: "mouse" });
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(trigger).not.toHaveFocus();
  });

  it("hover ile açıkken tetikleyicide ArrowDown ilk bağlantıya odaklar", async () => {
    const user = userEvent.setup();
    setup();
    const trigger = screen.getByRole("button", { name: /tools/i });
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    const first = await screen.findByRole("link", { name: /uppercase/i });
    await waitFor(() => expect(first).toHaveFocus());
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("footer render edilir", async () => {
    const user = userEvent.setup();
    setup({ footer: <a href="/all">All tools</a> });
    await user.click(screen.getByRole("button", { name: /tools/i }));
    expect(await screen.findByRole("link", { name: /all tools/i })).toBeInTheDocument();
  });

  it("axe ihlali yok (kapalı ve açık)", async () => {
    const user = userEvent.setup();
    const { container } = setup();
    const closed = await axe.run(container);
    expect(closed.violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: /tools/i }));
    await screen.findByRole("link", { name: /uppercase/i });
    const open = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(open.violations).toEqual([]);
  });
});
