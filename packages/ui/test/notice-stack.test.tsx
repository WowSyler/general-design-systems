import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NoticeStackProvider, useNotice, type NoticeConfig } from "../src";

function Notice({ notice }: { notice: NoticeConfig | null }) {
  useNotice(notice);
  return null;
}

const cookie: NoticeConfig = {
  id: "cookie",
  priority: 10,
  render: ({ dismiss }) => (
    <div>
      <p>Cookie notice</p>
      <button onClick={dismiss}>Accept cookies</button>
    </div>
  ),
};
const adblock: NoticeConfig = {
  id: "adblock",
  priority: 5,
  render: ({ dismiss }) => (
    <div>
      <p>Adblock notice</p>
      <button onClick={dismiss}>Close adblock</button>
    </div>
  ),
};

describe("NoticeStack", () => {
  it("yalnızca en yüksek öncelikli bildirimi gösterir", () => {
    render(
      <NoticeStackProvider>
        <Notice notice={adblock} />
        <Notice notice={cookie} />
      </NoticeStackProvider>
    );
    expect(screen.getByText("Cookie notice")).toBeInTheDocument();
    expect(screen.queryByText("Adblock notice")).toBeNull();
  });

  it("dismiss sonrası sıradaki gösterilir", async () => {
    const user = userEvent.setup();
    render(
      <NoticeStackProvider>
        <Notice notice={adblock} />
        <Notice notice={cookie} />
      </NoticeStackProvider>
    );
    await user.click(screen.getByRole("button", { name: "Accept cookies" }));
    expect(screen.queryByText("Cookie notice")).toBeNull();
    expect(screen.getByText("Adblock notice")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close adblock" }));
    expect(screen.queryByText("Adblock notice")).toBeNull();
  });

  it("useNotice(null) hiçbir şey göstermez", () => {
    render(
      <NoticeStackProvider>
        <Notice notice={null} />
      </NoticeStackProvider>
    );
    expect(screen.queryByRole("region")).toBeNull();
    expect(document.body.textContent).toBe("");
  });

  it("unmount kaydı siler", () => {
    function App({ show }: { show: boolean }) {
      return (
        <NoticeStackProvider>
          {show ? <Notice notice={cookie} /> : null}
          <Notice notice={adblock} />
        </NoticeStackProvider>
      );
    }
    const { rerender } = render(<App show />);
    expect(screen.getByText("Cookie notice")).toBeInTheDocument();
    rerender(<App show={false} />);
    expect(screen.queryByText("Cookie notice")).toBeNull();
    expect(screen.getByText("Adblock notice")).toBeInTheDocument();
  });

  it("null'a dönünce kayıt silinir", () => {
    const { rerender } = render(
      <NoticeStackProvider>
        <Notice notice={cookie} />
      </NoticeStackProvider>
    );
    expect(screen.getByText("Cookie notice")).toBeInTheDocument();
    rerender(
      <NoticeStackProvider>
        <Notice notice={null} />
      </NoticeStackProvider>
    );
    expect(screen.queryByText("Cookie notice")).toBeNull();
  });

  it("bildirim yokken kap render edilmez; varken region + varsayılan label", () => {
    const { rerender } = render(
      <NoticeStackProvider>
        <Notice notice={null} />
      </NoticeStackProvider>
    );
    expect(screen.queryByRole("region")).toBeNull();
    rerender(
      <NoticeStackProvider>
        <Notice notice={cookie} />
      </NoticeStackProvider>
    );
    expect(screen.getByRole("region", { name: "Bildirimler" })).toBeInTheDocument();
  });

  it("label ve position uygulanır", () => {
    render(
      <NoticeStackProvider label="Notices" position="bottom-end">
        <Notice notice={cookie} />
      </NoticeStackProvider>
    );
    const region = screen.getByRole("region", { name: "Notices" });
    expect(region.className).toContain("sm:right-4");
  });

  it("SSR'da hata vermez ve bildirim render etmez", () => {
    const html = renderToString(
      <NoticeStackProvider>
        <Notice notice={cookie} />
        <p>page</p>
      </NoticeStackProvider>
    );
    expect(html).toContain("page");
    expect(html).not.toContain("Cookie notice");
  });

  it("axe ihlali yok", async () => {
    const { container } = render(
      <NoticeStackProvider>
        <Notice notice={cookie} />
      </NoticeStackProvider>
    );
    await act(async () => {});
    // "region" kurali sayfa-duzeyi landmark bekler; izole bilesen testinde anlamsiz.
    const res = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(container).toBeTruthy();
    expect(res.violations).toEqual([]);
  });

  it("render değişince görünen bildirim güncellenir", () => {
    const make = (text: string): NoticeConfig => ({
      id: "n",
      priority: 1,
      render: () => <p>{text}</p>,
    });
    const App = ({ text }: { text: string }) => (
      <NoticeStackProvider>
        <Notice notice={make(text)} />
      </NoticeStackProvider>
    );
    const { rerender } = render(<App text="Merhaba" />);
    expect(screen.getByText("Merhaba")).toBeInTheDocument();
    rerender(<App text="Hello" />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
    expect(screen.queryByText("Merhaba")).toBeNull();
  });

  it("priority değişince kapatılmış bildirim geri gelmez", async () => {
    const user = userEvent.setup();
    const App = ({ p }: { p: number }) => (
      <NoticeStackProvider>
        <Notice notice={{ ...cookie, priority: p }} />
        <Notice notice={adblock} />
      </NoticeStackProvider>
    );
    const { rerender } = render(<App p={10} />);
    await user.click(screen.getByRole("button", { name: "Accept cookies" }));
    rerender(<App p={20} />);
    expect(screen.queryByText("Cookie notice")).toBeNull();
    expect(screen.getByText("Adblock notice")).toBeInTheDocument();
  });

  it("priority artınca görünen bildirim değişir", () => {
    const App = ({ p }: { p: number }) => (
      <NoticeStackProvider>
        <Notice notice={{ ...cookie, priority: p }} />
        <Notice notice={adblock} />
      </NoticeStackProvider>
    );
    const { rerender } = render(<App p={1} />);
    expect(screen.getByText("Adblock notice")).toBeInTheDocument();
    rerender(<App p={99} />);
    expect(screen.getByText("Cookie notice")).toBeInTheDocument();
  });

  it("odaklı bildirim kapanınca odak bölgeye taşınır", async () => {
    const user = userEvent.setup();
    render(
      <NoticeStackProvider>
        <Notice notice={cookie} />
        <Notice notice={adblock} />
      </NoticeStackProvider>
    );
    await user.click(screen.getByRole("button", { name: "Accept cookies" }));
    expect(screen.getByRole("region")).toHaveFocus();
  });
});
