import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  DsLocaleProvider,
  ImageAnnotator,
  getAnnotationBounds,
  type ImageAnnotation,
} from "../src";

const SRC = "data:image/png;base64,";

const sample: ImageAnnotation[] = [
  { id: "r1", type: "rect", x: 0.1, y: 0.1, width: 0.3, height: 0.2, label: "Başlık kayması", tone: "destructive" },
  { id: "p1", type: "point", x: 0.5, y: 0.5, label: "Leke", tone: "warning" },
  {
    id: "f1",
    type: "path",
    points: [
      { x: 0.6, y: 0.6 },
      { x: 0.7, y: 0.65 },
      { x: 0.8, y: 0.7 },
    ],
    label: "Kenar",
    tone: "info",
  },
];

/** jsdom'da katman 0×0 ölçülür; çizim/taşıma testleri için 200×100 kutu. */
function mockLayer(container: HTMLElement) {
  const layer = container.querySelector<HTMLElement>("[data-annotator-layer]")!;
  layer.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0, toJSON() {} }) as DOMRect;
  return layer;
}

function Controlled(props: { initial?: ImageAnnotation[]; onChange?: (v: ImageAnnotation[]) => void } & Partial<React.ComponentProps<typeof ImageAnnotator>>) {
  const { initial = sample, onChange, ...rest } = props;
  const [value, setValue] = React.useState<ImageAnnotation[]>(initial);
  return (
    <ImageAnnotator
      src={SRC}
      alt="Ekran görüntüsü"
      imageAspectRatio={2}
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
      {...rest}
    />
  );
}

describe("ImageAnnotator", () => {
  it("işaretleri görselde ve erişilebilir listede gösterir", () => {
    render(<ImageAnnotator src={SRC} alt="Ekran" imageAspectRatio={2} defaultValue={sample} />);
    expect(screen.getByRole("group", { name: "Görsel işaretleyici" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Başlık kayması, Dikdörtgen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Leke, Nokta" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kenar, Serbest çizim" })).toBeInTheDocument();
    const list = screen.getByRole("region", { name: /İşaretler/ });
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "Dikdörtgen çiz" })).toBeInTheDocument();
  });

  it("boş listede boş durum metni gösterir", () => {
    render(<ImageAnnotator src={SRC} alt="Ekran" imageAspectRatio={1} />);
    expect(screen.getByText("Henüz işaret yok.")).toBeInTheDocument();
  });

  it("Tab işaretler arasında gezinir; odak seçimdir", async () => {
    const user = userEvent.setup();
    const onSelectedIdChange = vi.fn();
    render(
      <ImageAnnotator
        src={SRC}
        alt="Ekran"
        imageAspectRatio={2}
        defaultValue={sample}
        readOnly
        onSelectedIdChange={onSelectedIdChange}
      />,
    );
    const rect = screen.getByRole("button", { name: "Başlık kayması, Dikdörtgen" });
    act(() => rect.focus());
    expect(onSelectedIdChange).toHaveBeenLastCalledWith("r1");
    expect(rect).toHaveAttribute("aria-pressed", "true");
    await user.tab();
    expect(screen.getByRole("button", { name: "Leke, Nokta" })).toHaveFocus();
    expect(onSelectedIdChange).toHaveBeenLastCalledWith("p1");
    await user.tab();
    expect(screen.getByRole("button", { name: "Kenar, Serbest çizim" })).toHaveFocus();
  });

  it("ok tuşları 0.01, Shift ile 0.1 taşır; görselin dışına çıkmaz", () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const rect = screen.getByRole("button", { name: "Başlık kayması, Dikdörtgen" });
    fireEvent.keyDown(rect, { key: "ArrowRight" });
    let r = onChange.mock.lastCall![0][0];
    expect(r).toMatchObject({ x: 0.11, y: 0.1, width: 0.3, height: 0.2 });
    fireEvent.keyDown(rect, { key: "ArrowDown", shiftKey: true });
    r = onChange.mock.lastCall![0][0];
    expect(r).toMatchObject({ x: 0.11, y: 0.2 });
    for (let i = 0; i < 20; i++) fireEvent.keyDown(rect, { key: "ArrowLeft", shiftKey: true });
    r = onChange.mock.lastCall![0][0];
    expect(r.x).toBe(0);
    // yol: tüm noktalar birlikte kayar
    const path = screen.getByRole("button", { name: "Kenar, Serbest çizim" });
    fireEvent.keyDown(path, { key: "ArrowUp" });
    const f = onChange.mock.lastCall![0][2];
    expect(f.points.map((p: { y: number }) => p.y)).toEqual([0.59, 0.64, 0.69]);
  });

  it("Delete siler, odak komşu işarete geçer ve duyurulur", () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const point = screen.getByRole("button", { name: "Leke, Nokta" });
    act(() => point.focus());
    fireEvent.keyDown(point, { key: "Delete" });
    expect(onChange.mock.lastCall![0].map((a: ImageAnnotation) => a.id)).toEqual(["r1", "f1"]);
    expect(screen.queryByRole("button", { name: "Leke, Nokta" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kenar, Serbest çizim" })).toHaveFocus();
    expect(screen.getAllByRole("status").some((s) => s.textContent === "Leke silindi")).toBe(true);
  });

  it("Escape seçimi kaldırır", () => {
    const onSelectedIdChange = vi.fn();
    render(<Controlled onSelectedIdChange={onSelectedIdChange} />);
    const rect = screen.getByRole("button", { name: "Başlık kayması, Dikdörtgen" });
    act(() => rect.focus());
    fireEvent.keyDown(rect, { key: "Escape" });
    expect(onSelectedIdChange).toHaveBeenLastCalledWith(null);
  });

  it("köşe tutamacında ok tuşları boyutlandırır (karşı köşe sabit)", () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} defaultSelectedId="r1" />);
    const handle = screen.getByRole("button", { name: "Sağ alt köşe: Başlık kayması" });
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(onChange.mock.lastCall![0][0]).toMatchObject({ x: 0.1, y: 0.1, width: 0.31, height: 0.2 });
    const tl = screen.getByRole("button", { name: "Sol üst köşe: Başlık kayması" });
    fireEvent.keyDown(tl, { key: "ArrowUp" });
    expect(onChange.mock.lastCall![0][0]).toMatchObject({ x: 0.1, y: 0.09, width: 0.31, height: 0.21 });
  });

  it("salt okunur: taşıma/silme yok, araç çubuğu ve tutamaç yok", () => {
    const onValueChange = vi.fn();
    render(
      <ImageAnnotator
        src={SRC}
        alt="Ekran"
        imageAspectRatio={2}
        defaultValue={sample}
        defaultSelectedId="r1"
        readOnly
        onValueChange={onValueChange}
      />,
    );
    const rect = screen.getByRole("button", { name: "Başlık kayması, Dikdörtgen" });
    fireEvent.keyDown(rect, { key: "ArrowRight" });
    fireEvent.keyDown(rect, { key: "Delete" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Dikdörtgen çiz" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Sağ alt köşe/ })).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Etiket")).not.toBeInTheDocument();
  });

  it("dikdörtgen aracıyla sürükleyerek çizer; normalize koordinat, varsayılan etiket/ton, araç select'e döner", () => {
    const onChange = vi.fn();
    const onToolChange = vi.fn();
    const { container } = render(
      <Controlled initial={[]} onChange={onChange} onToolChange={onToolChange} defaultTone="info" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Dikdörtgen çiz" }));
    expect(onToolChange).toHaveBeenLastCalledWith("rect");
    mockLayer(container);
    const surface = container.querySelector<HTMLElement>("[data-draw-surface]")!;
    fireEvent.pointerDown(surface, { button: 0, pointerId: 1, clientX: 20, clientY: 10 });
    fireEvent.pointerMove(surface, { pointerId: 1, clientX: 120, clientY: 60 });
    fireEvent.pointerUp(surface, { pointerId: 1, clientX: 120, clientY: 60 });
    const [created] = onChange.mock.lastCall![0];
    expect(created).toMatchObject({ type: "rect", x: 0.1, y: 0.1, width: 0.5, height: 0.5, label: "İşaret 1", tone: "info" });
    expect(onToolChange).toHaveBeenLastCalledWith("select");
    expect(screen.getByRole("button", { name: "İşaret 1, Dikdörtgen" })).toHaveAttribute("aria-pressed", "true");
  });

  it("çok küçük sürükleme işaret oluşturmaz; nokta aracı tek tıkla ekler; createId kullanılır", () => {
    const onChange = vi.fn();
    const { container } = render(
      <Controlled initial={[]} onChange={onChange} defaultTool="ellipse" stickyTool createId={() => "yeni"} />,
    );
    mockLayer(container);
    const surface = container.querySelector<HTMLElement>("[data-draw-surface]")!;
    fireEvent.pointerDown(surface, { button: 0, pointerId: 1, clientX: 20, clientY: 10 });
    fireEvent.pointerUp(surface, { pointerId: 1, clientX: 20.5, clientY: 10 });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Nokta ekle" }));
    const surface2 = container.querySelector<HTMLElement>("[data-draw-surface]")!;
    fireEvent.pointerDown(surface2, { button: 0, pointerId: 2, clientX: 50, clientY: 25 });
    expect(onChange.mock.lastCall![0]).toEqual([
      { type: "point", x: 0.25, y: 0.25, id: "yeni", label: "İşaret 1", tone: "primary" },
    ]);
    // stickyTool: araç seçili kalır
    expect(screen.getByRole("button", { name: "Nokta ekle" })).toHaveAttribute("aria-pressed", "true");
  });

  it("serbest çizim noktaları toplar", () => {
    const onChange = vi.fn();
    const { container } = render(<Controlled initial={[]} onChange={onChange} defaultTool="path" />);
    mockLayer(container);
    const surface = container.querySelector<HTMLElement>("[data-draw-surface]")!;
    fireEvent.pointerDown(surface, { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(surface, { pointerId: 1, clientX: 20, clientY: 10 });
    fireEvent.pointerMove(surface, { pointerId: 1, clientX: 40, clientY: 30 });
    fireEvent.pointerUp(surface, { pointerId: 1, clientX: 40, clientY: 30 });
    const [created] = onChange.mock.lastCall![0];
    expect(created.type).toBe("path");
    expect(created.points).toEqual([
      { x: 0, y: 0 },
      { x: 0.1, y: 0.1 },
      { x: 0.2, y: 0.3 },
    ]);
    expect(getAnnotationBounds(created)).toEqual({ x: 0, y: 0, width: 0.2, height: 0.3 });
  });

  it("işareti sürükleyerek taşır", () => {
    const onChange = vi.fn();
    const { container } = render(<Controlled onChange={onChange} />);
    mockLayer(container);
    const rect = screen.getByRole("button", { name: "Başlık kayması, Dikdörtgen" });
    fireEvent.pointerDown(rect, { button: 0, pointerId: 1, clientX: 40, clientY: 20 });
    fireEvent.pointerMove(rect, { pointerId: 1, clientX: 60, clientY: 30 });
    fireEvent.pointerUp(rect, { pointerId: 1, clientX: 60, clientY: 30 });
    expect(onChange.mock.lastCall![0][0]).toMatchObject({ x: 0.2, y: 0.2, width: 0.3, height: 0.2 });
  });

  it("Enter ile seçili şekli görselin ortasına ekler (klavye ile çizim)", () => {
    const onChange = vi.fn();
    render(<Controlled initial={[]} onChange={onChange} defaultTool="rect" />);
    const viewer = screen.getByRole("group", { name: "Görsel görüntüleyici: Ekran görüntüsü" });
    fireEvent.keyDown(viewer, { key: "Enter" });
    expect(onChange.mock.lastCall![0][0]).toMatchObject({ type: "rect", x: 0.4, y: 0.4, width: 0.2, height: 0.2 });
    expect(screen.getByRole("button", { name: "İşaret 1, Dikdörtgen" })).toHaveFocus();
  });

  it("listeden etiket ve ton düzenlenir, silinir", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const list = screen.getByRole("region", { name: /İşaretler/ });
    await user.click(within(list).getByRole("button", { name: /Leke/ }));
    const input = screen.getByLabelText("Etiket");
    await user.clear(input);
    await user.type(input, "Akne");
    expect(onChange.mock.lastCall![0][1].label).toBe("Akne");
    await user.click(screen.getByRole("button", { name: "Başarı" }));
    expect(onChange.mock.lastCall![0][1].tone).toBe("success");
    await user.click(within(list).getByRole("button", { name: "İşareti sil" }));
    expect(onChange.mock.lastCall![0]).toHaveLength(2);
  });

  it("kontrollü value: ebeveyn güncellemezse görünüm değişmez", () => {
    const onValueChange = vi.fn();
    render(
      <ImageAnnotator src={SRC} alt="Ekran" imageAspectRatio={2} value={sample} onValueChange={onValueChange} />,
    );
    const point = screen.getByRole("button", { name: "Leke, Nokta" });
    fireEvent.keyDown(point, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(point.style.left).toBe("50%");
  });

  it("en sözlüğü", () => {
    render(
      <DsLocaleProvider locale="en">
        <ImageAnnotator src={SRC} alt="Screenshot" imageAspectRatio={2} defaultValue={[sample[1]!]} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("group", { name: "Image annotator" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Leke, Point" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Draw freehand" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Annotations/ })).toBeInTheDocument();
  });
});
