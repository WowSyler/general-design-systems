import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable, FormWizard, StateView, Steps, type DataTableColumn } from "../src";
import { setViewport } from "./setup";

type Row = { id: string; ad: string; puan: number };
const data: Row[] = [
  { id: "1", ad: "Ceren", puan: 70 },
  { id: "2", ad: "Ali", puan: 90 },
  { id: "3", ad: "Burak", puan: 80 },
];
const columns: DataTableColumn<Row>[] = [
  { key: "ad", header: "Ad", accessor: (r) => r.ad, sortable: true },
  { key: "puan", header: "Puan", sortable: true, sortAccessor: (r) => r.puan },
];
const bodyRows = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((r) => within(r).getAllByRole("cell").map((c) => c.textContent).join("|"));

describe.each(["simple", "advanced"] as const)("DataTable variant=%s", (variant) => {
  it("başlığa tıklayınca artan/azalan/yok döngüsüyle sıralar ve aria-sort günceller", async () => {
    const onSortChange = vi.fn();
    render(
      <DataTable variant={variant} columns={columns} data={data} rowKey={(r) => r.id} onSortChange={onSortChange} />,
    );
    const header = screen.getByRole("columnheader", { name: /Puan/ });
    expect(header).toHaveAttribute("aria-sort", "none");
    await userEvent.click(within(header).getByRole("button"));
    expect(onSortChange).toHaveBeenLastCalledWith({ key: "puan", direction: "asc" });
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(bodyRows().map((n) => n.split("|").at(-1))).toEqual(["70", "80", "90"]);
    await userEvent.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(bodyRows().map((n) => n.split("|").at(-1))).toEqual(["90", "80", "70"]);
    await userEvent.click(within(header).getByRole("button"));
    expect(onSortChange).toHaveBeenLastCalledWith(null);
    expect(bodyRows().map((n) => n.split("|")[0])).toEqual(["Ceren", "Ali", "Burak"]);
  });

  it("seçilebilir satırlar: tekil seçim, tümünü seç ve bulk action çubuğu", async () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        variant={variant}
        columns={columns}
        data={data}
        rowKey={(r) => r.id}
        selectable
        onSelectionChange={onSelectionChange}
        bulkActions={[{ id: "sil", label: "Sil" }]}
      />,
    );
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(4);
    await userEvent.click(boxes[2]!);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["2"]);
    await userEvent.click(boxes[0]!);
    expect(onSelectionChange.mock.lastCall?.[0]).toEqual(expect.arrayContaining(["1", "2", "3"]));
    expect(screen.getByRole("button", { name: /Sil/ })).toBeInTheDocument();
  });

  it("controlled selectedKeys değişmeden kalır", async () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        variant={variant}
        columns={columns}
        data={data}
        rowKey={(r) => r.id}
        selectable
        selectedKeys={["1"]}
        onSelectionChange={onSelectionChange}
      />,
    );
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes[1]).toHaveAttribute("data-state", "checked");
    await userEvent.click(boxes[2]!);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["1", "2"]);
    expect(boxes[2]).toHaveAttribute("data-state", "unchecked");
  });

  it("boş ve yükleniyor durumları", () => {
    const { rerender } = render(
      <DataTable variant={variant} columns={columns} data={[]} rowKey={(r) => r.id} emptyState="Kayıt yok" />,
    );
    expect(screen.getByText("Kayıt yok")).toBeInTheDocument();
    rerender(<DataTable variant={variant} columns={columns} data={[]} rowKey={(r) => r.id} />);
    expect(screen.getByText("Kayıt bulunamadı")).toBeInTheDocument();
    rerender(<DataTable variant={variant} columns={columns} data={data} rowKey={(r) => r.id} loading loadingRows={2} />);
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.queryByText("Ceren")).not.toBeInTheDocument();
  });
});

describe("DataTable — sayfalama, kolon görünürlüğü, kart yerleşimi", () => {
  afterEach(() => {
    act(() => setViewport(1024));
  });

  it("pageSize ile sayfalar ve onPageChange çağırır", async () => {
    const onPageChange = vi.fn();
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} pageSize={2} onPageChange={onPageChange} />);
    expect(bodyRows()).toHaveLength(2);
    expect(screen.getByText("Sayfa 1 / 2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Sonraki/ }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(bodyRows().map((n) => n.split("|")[0])).toEqual(["Burak"]);
  });

  it("columnVisibility=false olan kolonu gizler", () => {
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} columnVisibility={{ puan: false }} />);
    expect(screen.queryByRole("columnheader", { name: /Puan/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")).toHaveLength(1);
  });

  it('mobileLayout="cards" mobilde kart, masaüstünde tablo render eder', async () => {
    act(() => setViewport(500));
    const onRowClick = vi.fn();
    const { unmount } = render(
      <DataTable
        columns={columns}
        data={data}
        rowKey={(r) => r.id}
        mobileLayout="cards"
        primaryColumn="ad"
        onRowClick={onRowClick}
      />,
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    const cards = screen.getAllByRole("button");
    expect(cards).toHaveLength(3);
    expect(within(cards[0]!).getByText("Ceren")).toBeInTheDocument();
    expect(within(cards[0]!).getByText("Puan")).toBeInTheDocument();
    await userEvent.click(cards[1]!);
    expect(onRowClick).toHaveBeenCalledWith(data[1]);
    unmount();

    act(() => setViewport(1024));
    render(<DataTable columns={columns} data={data} rowKey={(r) => r.id} mobileLayout="cards" />);
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("ref kök öğeye iletilir ve className birleşir", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<DataTable ref={ref} className="ozel" columns={columns} data={data} rowKey={(r) => r.id} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveClass("ozel");
  });
});

describe("StateView", () => {
  it("inline + neutral: boş durum (rol yok, kesikli çerçeve)", () => {
    const { container } = render(<StateView title="Henüz kayıt yok" actions={<button>Ekle</button>} />);
    const root = container.firstElementChild!;
    expect(root).toHaveClass("border-dashed");
    expect(root).not.toHaveAttribute("role");
    expect(screen.getByText("Henüz kayıt yok")).toBeInTheDocument();
  });

  it('preset="empty" varsayılan başlık ve ikon getirir', () => {
    const { container } = render(<StateView preset="empty" />);
    expect(screen.getByText("Kayıt bulunamadı")).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("inline + tone: sonuç ekranı, destructive için role=alert", () => {
    const { rerender } = render(<StateView tone="success" title="Ödeme alındı" />);
    expect(screen.getByRole("status")).toHaveTextContent("Başarılı");
    rerender(<StateView tone="destructive" title="Ödeme başarısız" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Hata");
  });

  it.each([
    ["404", "Hata 404", "Sayfa bulunamadı", "status"],
    ["500", "Hata 500", "Beklenmeyen bir sorun oluştu", "alert"],
    ["offline", "Bağlantı yok", "İnternet bağlantısı kesildi", "status"],
    ["maintenance", "Bakım modu", "Kısa bir bakım yapıyoruz", "status"],
    ["forbidden", "Hata 403", "Bu sayfaya erişim izniniz yok", "alert"],
  ] as const)("preset=%s tam sayfa ekranı", (preset, code, title, role) => {
    render(<StateView preset={preset} />);
    expect(screen.getByRole(role)).toBeInTheDocument();
    expect(screen.getByText(code)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
  });

  it("page preset varsayılan aksiyonları: 500 → Tekrar Dene (onRetry) + Ana Sayfa", async () => {
    const onRetry = vi.fn();
    render(<StateView preset="500" onRetry={onRetry} homeHref="/panel" />);
    await userEvent.click(screen.getByRole("button", { name: /Tekrar Dene/ }));
    expect(onRetry).toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /Ana Sayfaya Dön/ })).toHaveAttribute("href", "/panel");
  });

  it("preset metinleri ve kod ezilebilir; code=null rozeti gizler", () => {
    render(<StateView preset="404" title="Özel başlık" code={null} actions={<span>aksiyon</span>} />);
    expect(screen.getByRole("heading", { name: "Özel başlık" })).toBeInTheDocument();
    expect(screen.queryByText("Hata 404")).not.toBeInTheDocument();
    expect(screen.getByText("aksiyon")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Steps", () => {
  const steps = [{ label: "Bir" }, { label: "İki", optional: true }, { label: "Üç" }];

  it("aktif adımı aria-current=step ile işaretler", () => {
    render(<Steps steps={steps} current={1} variant="emphasis" />);
    const items = screen.getAllByRole("listitem");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("İsteğe bağlı")).toBeInTheDocument();
  });

  it("emphasis yatayda dar ekran düzeni default ile aynı (0.7.5): kelime kırılır, açıklama <sm gizli", () => {
    render(<Steps steps={[{ label: "Bir", description: "Uzun açıklama" }, { label: "İki" }]} current={0} variant="emphasis" />);
    const desc = screen.getByText("Uzun açıklama");
    expect(desc.className).toMatch(/\bhidden\b/);
    expect(desc.className).toMatch(/sm:block/);
    expect(desc.parentElement!.className).toContain("[overflow-wrap:anywhere]");
  });

  it("FormWizard ortak Steps göstergesini kullanır", () => {
    render(
      <FormWizard
        steps={[
          { title: "Hizmet", content: <p>a</p> },
          { title: "Onay", content: <p>b</p> },
        ]}
      />,
    );
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")[0]).toHaveAttribute("aria-current", "step");
  });
});
