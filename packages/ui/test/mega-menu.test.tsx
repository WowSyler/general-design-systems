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

  it("footer render fonksiyonu close ile menüyü kapatabilir", async () => {
    const user = userEvent.setup();
    setup({
      footer: ({ close }) => (
        <button type="button" onClick={close}>
          Close menu
        </button>
      ),
    });
    const trigger = screen.getByRole("button", { name: /tools/i });
    await user.click(trigger);
    await user.click(await screen.findByRole("button", { name: /close menu/i }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });

  it("footer link() yardımcısı renderLink kullanır, tıklanınca kapatır ve ok tuşlarıyla erişilir", async () => {
    const user = userEvent.setup();
    setup({
      renderLink: ({ href, className, children, onClick, ...rest }) => (
        <a
          href={href}
          className={className}
          data-custom="yes"
          onClick={(e) => {
            e.preventDefault();
            onClick?.();
          }}
          {...rest}
        >
          {children}
        </a>
      ),
      footer: ({ link }) => link({ href: "/all", children: "All tools" }),
    });
    const trigger = screen.getByRole("button", { name: /tools/i });
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    const upper = await screen.findByRole("link", { name: /uppercase/i });
    await waitFor(() => expect(upper).toHaveFocus());
    const footerLink = screen.getByRole("link", { name: /all tools/i });
    expect(footerLink).toHaveAttribute("data-custom", "yes");
    expect(footerLink).toHaveAttribute("data-mega-link");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(footerLink).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("link", { name: /json format/i })).toHaveFocus();
    await user.click(footerLink);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });

  it("footer içinde data-mega-link ile işaretlenen bağlantı ok tuşlarına katılır", async () => {
    const user = userEvent.setup();
    setup({ footer: <a href="/all" data-mega-link="">All tools</a> });
    screen.getByRole("button", { name: /tools/i }).focus();
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(screen.getByRole("link", { name: /uppercase/i })).toHaveFocus());
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("link", { name: /all tools/i })).toHaveFocus();
  });

  it("kaba işaretçide tetikleyici ve bağlantılar 44px hedef sınıfı taşır", async () => {
    const user = userEvent.setup();
    setup();
    const trigger = screen.getByRole("button", { name: /tools/i });
    expect(trigger.className).toContain("pointer-coarse:min-h-11");
    expect(trigger.className).not.toMatch(/(^|\s)min-h-11(\s|$)/);
    await user.click(trigger);
    const link = await screen.findByRole("link", { name: /uppercase/i });
    expect(link.className).toContain("pointer-coarse:min-h-11");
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

describe("MegaMenu — panel adı ve genişliği", () => {
  const openPanel = async (trigger: HTMLElement) => {
    await userEvent.setup().click(trigger);
    return screen.findByRole("dialog");
  };

  it("panel, tetikleyicinin DOM'daki id'sinden adlandırılır (hidrasyon sunucunun id'sini bırakmış olsa da)", async () => {
    const ref = React.createRef<HTMLButtonElement>();
    setup({ ref });
    const trigger = screen.getByRole("button", { name: /tools/i });
    expect(ref.current).toBe(trigger);
    // React hidrasyonda öznitelikleri düzeltmez: useId ayrışınca DOM'da sunucunun id'si kalır.
    trigger.id = "sunucu-id";
    const panel = await openPanel(trigger);
    expect(panel).toHaveAttribute("aria-labelledby", "sunucu-id");
    expect(panel).toHaveAccessibleName("Tools");
  });

  it("fonksiyon ref yeniden render'da bırakılıp yeniden bağlanmaz", async () => {
    const ref = vi.fn();
    const { rerender } = setup({ ref });
    rerender(<MegaMenu ref={ref} label="Tools" sections={sections} columns={4} />);
    expect(ref.mock.calls).toEqual([[screen.getByRole("button", { name: /tools/i })]]);
  });

  it("klavyeyle açılınca da tetikleyiciden adlandırılır", async () => {
    setup();
    const trigger = screen.getByRole("button", { name: /tools/i });
    trigger.id = "sunucu-id";
    trigger.focus();
    await userEvent.setup().keyboard("{ArrowDown}");
    expect(await screen.findByRole("dialog")).toHaveAccessibleName("Tools");
  });

  it("aria-label verilirse paneli o adlandırır, tetikleyicinin adı değişmez", async () => {
    setup({ "aria-label": "Araç listesi" });
    const trigger = screen.getByRole("button", { name: "Tools" });
    const panel = await openPanel(trigger);
    expect(panel).toHaveAccessibleName("Araç listesi");
    expect(panel).not.toHaveAttribute("aria-labelledby");
  });

  it.each([2, 3, 4] as const)("columns=%s: panel görünüm alanından iki yanda 1rem dar kalır", async (columns) => {
    // lg'de 4 sütun 68rem (1088px) ister; 1024 px ekranda taşıyordu.
    setup({ columns });
    const panel = await openPanel(screen.getByRole("button", { name: /tools/i }));
    expect(panel).toHaveClass("max-w-[calc(100vw-2rem)]");
  });
});
