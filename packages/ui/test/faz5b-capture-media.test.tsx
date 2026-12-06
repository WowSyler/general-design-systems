import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  CaptureFrame,
  CropRotateEditor,
  DsLocaleProvider,
  Image,
  ImageViewer,
  LightboxViewer,
  PhotoStrip,
  type CropRotateValue,
  type PhotoStripItem,
} from "../src";

describe("CaptureFrame", () => {
  it("durumu ve uyarıları tek bir role=status bölgesinden duyurur", () => {
    const { rerender } = render(
      <CaptureFrame variant="face" status="aligning">
        <div data-testid="onizleme" />
      </CaptureFrame>,
    );
    expect(screen.getByTestId("onizleme")).toBeInTheDocument();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Yüzünüzü ovalin içinde ortalayın");
    expect(screen.getAllByRole("status")).toHaveLength(1);

    rerender(
      <CaptureFrame variant="face" status="ready" warnings={["tooDark", "Özel uyarı"]}>
        <div />
      </CaptureFrame>,
    );
    expect(status).toHaveTextContent("Harika, sabit durun. Ortam çok karanlık. Özel uyarı");
    expect(status).toHaveAttribute("aria-live", "polite");

    rerender(<CaptureFrame variant="face" status="error" />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "assertive");
  });

  it("varyantlar: kılavuz şekli, belge oranı ön ayarı ve grup adı", () => {
    const { container, rerender } = render(<CaptureFrame variant="face" />);
    expect(screen.getByRole("group", { name: "Kamera çekimi: Yüz taraması" })).toBeInTheDocument();
    const guide = () => container.querySelector<HTMLElement>("[data-guide]")!;
    expect(guide().style.borderRadius).toBe("50%");

    rerender(<CaptureFrame variant="document" documentAspect="card" />);
    expect(guide().dataset.guide).toBe("document");
    expect(Number(guide().style.aspectRatio)).toBeCloseTo(85.6 / 53.98, 3);
    expect(screen.getByRole("status")).toHaveTextContent("Belgeyi çerçeveye yerleştirin");

    rerender(<CaptureFrame variant="document" documentAspect={0.5} />);
    expect(Number(guide().style.aspectRatio)).toBe(0.5);

    rerender(<CaptureFrame variant="product" />);
    expect(guide().dataset.guide).toBe("product");
    expect(Number(guide().style.aspectRatio)).toBe(1);
  });

  it("tarama ışını yalnızca capturing iken (varsayılan) ve hareketi azaltta gizlenir", () => {
    const { container, rerender } = render(<CaptureFrame status="ready" />);
    expect(container.querySelector("[data-scan-beam]")).toBeNull();
    rerender(<CaptureFrame status="capturing" />);
    const beam = container.querySelector("[data-scan-beam]")!;
    expect(beam).not.toBeNull();
    expect(beam.className).toContain("motion-reduce:hidden");
    rerender(<CaptureFrame status="capturing" scanBeam={false} />);
    expect(container.querySelector("[data-scan-beam]")).toBeNull();
  });

  it("CameraControls'ü kullanır: deklanşör çağrılır, capturing iken devre dışı", async () => {
    const onCapture = vi.fn();
    const onFlashToggle = vi.fn();
    const { rerender } = render(
      <CaptureFrame status="ready" onCapture={onCapture} flash="off" onFlashToggle={onFlashToggle} />,
    );
    expect(screen.getByRole("toolbar", { name: "Kamera kontrolleri" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Fotoğraf çek" }));
    expect(onCapture).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Flaş: kapalı" }));
    expect(onFlashToggle).toHaveBeenCalled();

    rerender(<CaptureFrame status="capturing" onCapture={onCapture} />);
    expect(screen.getByRole("button", { name: "Fotoğraf çek" })).toBeDisabled();
    rerender(<CaptureFrame status="aligning" onCapture={onCapture} requireReady />);
    expect(screen.getByRole("button", { name: "Fotoğraf çek" })).toBeDisabled();
    // Yalnızca deklanşör kapanır; galeri / çevir etkin kalır.
    expect(screen.getByRole("button", { name: "Kamerayı çevir" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Galeriyi aç" })).toBeEnabled();
    rerender(<CaptureFrame status="ready" onCapture={onCapture} controls={false} />);
    expect(screen.queryByRole("toolbar")).toBeNull();
  });

  it("DsLocaleProvider ile İngilizce", () => {
    render(
      <DsLocaleProvider locale="en">
        <CaptureFrame variant="document" status="aligning" warnings={["blurry"]} onCapture={() => {}} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Align all four corners of the document. Image is blurry, hold steady",
    );
    expect(screen.getByRole("button", { name: "Take photo" })).toBeInTheDocument();
  });
});

describe("Image", () => {
  it("yüklenirken iskelet, hatada yedek ikon + erişilebilir ad", () => {
    const onStatusChange = vi.fn();
    const { container } = render(
      <Image src="/yok.jpg" alt="Ürün" aspectRatio="square" onStatusChange={onStatusChange} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.status).toBe("loading");
    expect(root.style.aspectRatio).toBe("1");
    expect(root.querySelector('[class*="animate-shimmer"]')).not.toBeNull();

    fireEvent.error(container.querySelector("img")!);
    expect(root.dataset.status).toBe("error");
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("img", { name: "Ürün — Görsel yüklenemedi" })).toBeInTheDocument();
    expect(onStatusChange).toHaveBeenLastCalledWith("error");
  });

  it("yüklenince görünür olur; src yoksa doğrudan yedek; özel fallback", () => {
    const { container, rerender } = render(<Image src="/a.jpg" alt="A" />);
    fireEvent.load(container.querySelector("img")!);
    expect((container.firstElementChild as HTMLElement).dataset.status).toBe("loaded");
    expect(container.querySelector("img")!.className).toContain("opacity-100");

    rerender(<Image alt="B" fallback={<span>yedek</span>} />);
    expect(screen.getByText("yedek")).toBeInTheDocument();
  });
});

describe("ImageViewer", () => {
  it("düğme ve klavyeyle yakınlaştırır, duyurur, 0 ile sıfırlar", async () => {
    const onZoomChange = vi.fn();
    render(<ImageViewer src="/a.jpg" alt="Fiş" onZoomChange={onZoomChange} />);
    const viewer = screen.getByRole("group", { name: "Görsel görüntüleyici: Fiş" });
    expect(screen.getByRole("status")).toHaveTextContent("Yakınlaştırma %100");
    expect(screen.getByRole("button", { name: "Uzaklaştır" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Yakınlaştır" }));
    expect(onZoomChange).toHaveBeenLastCalledWith(1.5);
    expect(screen.getByRole("status")).toHaveTextContent("Yakınlaştırma %150");

    viewer.focus();
    await userEvent.keyboard("+");
    expect(onZoomChange).toHaveBeenLastCalledWith(2);
    expect(viewer).toHaveAttribute("data-zoomed", "true");
    await userEvent.keyboard("0");
    expect(onZoomChange).toHaveBeenLastCalledWith(1);
  });

  it("tekerlek yakınlaştırır; maxZoom aşılmaz", () => {
    render(<ImageViewer src="/a.jpg" alt="A" defaultZoom={3.9} maxZoom={4} />);
    const viewer = screen.getByRole("group", { name: "Görsel görüntüleyici: A" });
    fireEvent.wheel(viewer, { deltaY: -100 });
    expect(screen.getByRole("status")).toHaveTextContent("%400");
  });

  it("LightboxViewer viewer modunda ana görseli ImageViewer ile gösterir", () => {
    render(
      <LightboxViewer images={[{ src: "/a.jpg", alt: "Elbise" }]} defaultOpen viewer showTriggerGrid={false} />,
    );
    expect(screen.getByRole("group", { name: "Görsel görüntüleyici: Elbise" })).toBeInTheDocument();
  });
});

describe("CropRotateEditor", () => {
  it("90° döndürme kırpmayı döndürülmüş çerçeveye dönüştürür", async () => {
    const onValueChange = vi.fn();
    render(
      <CropRotateEditor
        src="/fis.jpg"
        alt="Fiş"
        defaultValue={{ crop: { x: 0.1, y: 0.2, width: 0.3, height: 0.4 }, rotation: 0 }}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Sağa döndür" }));
    // CW: (x, y, w, h) → (1 − y − h, x, h, w)
    expect(onValueChange).toHaveBeenLastCalledWith({
      crop: { x: 0.4, y: 0.1, width: 0.4, height: 0.3 },
      rotation: 90,
    });
    await userEvent.click(screen.getByRole("button", { name: "Sola döndür" }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      crop: { x: 0.1, y: 0.2, width: 0.3, height: 0.4 },
      rotation: 0,
    });
    await userEvent.click(screen.getByRole("button", { name: "Sola döndür" }));
    expect(onValueChange.mock.lastCall?.[0].rotation).toBe(270);
  });

  it("klavye: kutuda ok tuşu taşır (Shift ×10), tutamaçta boyutlandırır; sınırlar korunur", async () => {
    let last: CropRotateValue | undefined;
    render(
      <CropRotateEditor
        src="/a.jpg"
        alt="A"
        defaultValue={{ crop: { x: 0.2, y: 0.2, width: 0.5, height: 0.5 }, rotation: 0 }}
        onValueChange={(v) => (last = v)}
      />,
    );
    const box = screen.getByRole("group", { name: "Kırpma alanı" });
    box.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(last?.crop).toEqual({ x: 0.21, y: 0.2, width: 0.5, height: 0.5 });
    await userEvent.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(last?.crop.y).toBeCloseTo(0.3);
    await userEvent.keyboard("{Shift>}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{/Shift}");
    expect(last?.crop.x).toBe(0.5); // 1 − width

    const handle = screen.getByRole("button", { name: "Sağ alt köşe" });
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(last?.crop.width).toBeCloseTo(0.49);
    expect(last?.crop.x).toBe(0.5);
    expect(screen.getByRole("status")).toHaveTextContent("Kırpma: konum %50, %30; boyut %49 × %50; döndürme 0°");
  });

  it("oran ön ayarı kırpmayı kilitler; sıfırla varsayılana döner", async () => {
    let last: CropRotateValue | undefined;
    render(
      <CropRotateEditor src="/a.jpg" alt="A" imageAspectRatio={2} onValueChange={(v) => (last = v)} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "1:1" }));
    // 2:1 görselde kare kırpma: normalize genişlik 0.5, yükseklik 1.
    expect(last?.crop).toEqual({ x: 0.25, y: 0, width: 0.5, height: 1 });
    expect(screen.getByRole("button", { name: "1:1" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Sıfırla" }));
    expect(last).toEqual({ crop: { x: 0, y: 0, width: 1, height: 1 }, rotation: 0 });
  });
});

describe("PhotoStrip", () => {
  const items: PhotoStripItem[] = [
    { id: "a", src: "/a.jpg", alt: "Ön" },
    { id: "b", src: "/b.jpg", alt: "Arka" },
    { id: "c", src: "/c.jpg", alt: "Etiket" },
  ];

  it("öne / arkaya taşır, duyurur ve odağı taşınan öğede tutar", async () => {
    const onValueChange = vi.fn();
    render(<PhotoStrip defaultValue={items} onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: "1. fotoğrafı öne taşı" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "2. fotoğrafı öne taşı" }));
    expect(onValueChange.mock.lastCall?.[0].map((i: PhotoStripItem) => i.id)).toEqual(["b", "a", "c"]);
    expect(screen.getByRole("status")).toHaveTextContent("2. fotoğraf 1. sıraya taşındı");
    // Odak taşınan öğede (artık 1. sırada; "öne" devre dışı → "arkaya").
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "1. fotoğrafı arkaya taşı" }));
    expect(screen.getByText("Kapak").closest("li")).toHaveAttribute("data-photo-id", "b");

    await userEvent.click(screen.getByRole("button", { name: "2. fotoğrafı arkaya taşı" }));
    expect(onValueChange.mock.lastCall?.[0].map((i: PhotoStripItem) => i.id)).toEqual(["b", "c", "a"]);
  });

  it("kaldırır, onRemove çağırır ve duyurur", async () => {
    const onRemove = vi.fn();
    render(<PhotoStrip defaultValue={items} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("button", { name: "2. fotoğrafı kaldır" }));
    expect(onRemove).toHaveBeenCalledWith(items[1], 1);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("status")).toHaveTextContent("2. fotoğraf kaldırıldı");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "2. fotoğrafı kaldır" }));
  });

  it("max dolunca ekle kutusu gizlenir; sayaç gösterilir", async () => {
    const onAdd = vi.fn();
    const { rerender } = render(<PhotoStrip value={items.slice(0, 2)} max={3} onAdd={onAdd} />);
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Fotoğraf ekle" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    rerender(<PhotoStrip value={items} max={3} onAdd={onAdd} />);
    expect(screen.queryByRole("button", { name: "Fotoğraf ekle" })).toBeNull();
    expect(screen.getByText("En fazla 3 fotoğraf eklenebilir")).toBeInTheDocument();
  });

  it("kontrollü kullanım: ebeveyn güncellemedikçe sıra değişmez", async () => {
    const onValueChange = vi.fn();
    render(<PhotoStrip value={items} onValueChange={onValueChange} />);
    await act(async () => {
      await userEvent.click(screen.getByRole("button", { name: "1. fotoğrafı arkaya taşı" }));
    });
    expect(onValueChange).toHaveBeenCalled();
    expect(screen.getByText("Kapak").closest("li")).toHaveAttribute("data-photo-id", "a");
  });
});
