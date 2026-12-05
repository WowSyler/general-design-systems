import * as React from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CaptureFrame } from "../src/components/CaptureFrame";
import { CropRotateEditor, type CropRotateValue } from "../src/components/CropRotateEditor";
import { Image } from "../src/components/Image";
import { ImageViewer } from "../src/components/ImageViewer";
import { PhotoStrip, type PhotoStripItem } from "../src/components/PhotoStrip";
import { DsLocaleProvider } from "../src/i18n/DsLocaleProvider";
import {
  moveRect,
  resizeRect,
  rotateRectCcw,
  rotateRectCw,
  scaleRect,
} from "../src/internal/cropGeometry";
import { renderWithTheme } from "./utils";

const SRC = { uri: "https://example.test/a.jpg" };

describe("CaptureFrame (RN)", () => {
  it("yönlendirme + uyarıları tek role=status bölgesinden duyurur", () => {
    const { rerender } = renderWithTheme(
      <CaptureFrame variant="face" status="aligning" warnings={["tooDark", "Özel"]} />,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-label", "Yüzünüzü ovalin içinde ortalayın. Ortam çok karanlık. Özel");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getAllByRole("status")).toHaveLength(1);

    rerender(<CaptureFrame variant="face" status="error" />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "assertive");
    expect(screen.getByRole("status")).toHaveAttribute("aria-label", "Yüz algılanamadı, tekrar deneyin");
  });

  it("varyantlar: grup adı ve belge metni; İngilizce sözlük", () => {
    const { rerender } = renderWithTheme(<CaptureFrame variant="document" documentAspect="receipt" />);
    expect(screen.getByRole("group", { name: "Kamera çekimi: Belge çekimi" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveAttribute("aria-label", "Belgeyi çerçeveye yerleştirin");
    rerender(
      <DsLocaleProvider locale="en">
        <CaptureFrame variant="product" status="ready" />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("group", { name: "Camera capture: Product photo" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveAttribute("aria-label", "Ready to capture");
  });

  it("kontroller: deklanşör, flaş, çevir; capturing iken deklanşör kapalı", () => {
    const onCapture = vi.fn();
    const onFlashToggle = vi.fn();
    const onFlipCamera = vi.fn();
    const { rerender } = renderWithTheme(
      <CaptureFrame status="ready" onCapture={onCapture} flash="auto" onFlashToggle={onFlashToggle} onFlipCamera={onFlipCamera} />,
    );
    expect(screen.getByRole("toolbar", { name: "Kamera kontrolleri" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fotoğraf çek" }));
    fireEvent.click(screen.getByRole("button", { name: "Flaş: otomatik" }));
    fireEvent.click(screen.getByRole("button", { name: "Kamerayı çevir" }));
    expect(onCapture).toHaveBeenCalledTimes(1);
    expect(onFlashToggle).toHaveBeenCalledTimes(1);
    expect(onFlipCamera).toHaveBeenCalledTimes(1);

    rerender(<CaptureFrame status="capturing" onCapture={onCapture} />);
    expect(screen.getByRole("button", { name: "Fotoğraf çek" })).toHaveAttribute("aria-disabled", "true");
    rerender(<CaptureFrame status="ready" onCapture={onCapture} controls={false} />);
    expect(screen.queryByRole("toolbar")).toBeNull();
  });
});

describe("Image (RN)", () => {
  const RealImage = window.Image;
  afterEach(() => {
    window.Image = RealImage;
  });

  it("yükleme hatasında yedeğe düşer ve erişilebilir adı korur", async () => {
    // jsdom görsel yüklemez: rn-web ImageLoader'ın kullandığı window.Image'i hata verecek şekilde taklit et.
    class FailingImage {
      onerror: ((e: unknown) => void) | null = null;
      onload: ((e: unknown) => void) | null = null;
      set src(_v: string) {
        setTimeout(() => this.onerror?.({ type: "error" }), 0);
      }
    }
    window.Image = FailingImage as unknown as typeof window.Image;
    const onStatusChange = vi.fn();
    renderWithTheme(<Image source={{ uri: "https://example.test/hata.jpg" }} alt="Ürün" testID="g" onStatusChange={onStatusChange} />);
    expect(screen.queryByTestId("g-fallback")).toBeNull();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(screen.getByTestId("g-fallback")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ürün — Görsel yüklenemedi" })).toBeInTheDocument();
    expect(onStatusChange).toHaveBeenLastCalledWith("error");
  });

  it("kaynak yoksa doğrudan yedek; özel fallback", () => {
    renderWithTheme(<Image alt="Boş" testID="g" fallback={<React.Fragment>yedek</React.Fragment>} />);
    expect(screen.getByTestId("g-fallback")).toHaveTextContent("yedek");
  });
});

describe("ImageViewer (RN)", () => {
  it("düğmelerle yakınlaştırır, duyurur ve sıfırlar", () => {
    const onZoomChange = vi.fn();
    renderWithTheme(<ImageViewer source={SRC} alt="Fiş" onZoomChange={onZoomChange} />);
    expect(screen.getByRole("status")).toHaveTextContent("Yakınlaştırma %100");
    fireEvent.click(screen.getByRole("button", { name: "Yakınlaştır" }));
    expect(onZoomChange).toHaveBeenLastCalledWith(1.5);
    expect(screen.getByRole("status")).toHaveTextContent("Yakınlaştırma %150");
    fireEvent.click(screen.getByRole("button", { name: "Sıfırla" }));
    expect(onZoomChange).toHaveBeenLastCalledWith(1);
  });

  it("kontrollü zoom maxZoom ile sınırlanır", () => {
    renderWithTheme(<ImageViewer source={SRC} alt="A" zoom={9} maxZoom={3} />);
    expect(screen.getByRole("status")).toHaveTextContent("%300");
    expect(screen.getByRole("button", { name: "Yakınlaştır" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("kırpma geometrisi", () => {
  const c = { x: 0.1, y: 0.2, width: 0.3, height: 0.4 };
  it("90° döndürme ve geri dönüş", () => {
    const cw = rotateRectCw(c);
    expect(cw.x).toBeCloseTo(0.4);
    expect(cw.y).toBeCloseTo(0.1);
    expect(cw.width).toBeCloseTo(0.4);
    expect(cw.height).toBeCloseTo(0.3);
    const back = rotateRectCcw(cw);
    expect(back.x).toBeCloseTo(c.x);
    expect(back.y).toBeCloseTo(c.y);
  });
  it("taşıma sınırda durur; boyutlandırma oran kilidini korur; ölçek merkezden", () => {
    expect(moveRect(c, 5, 5)).toEqual({ ...c, x: 0.7, y: 0.6 });
    const r = resizeRect(c, "bottomRight", 0.2, 0, 1, 0.05);
    expect(r.width / r.height).toBeCloseTo(1);
    const s = scaleRect({ x: 0.25, y: 0.25, width: 0.5, height: 0.5 }, 0.1, null, 0.05);
    expect(s.x + s.width / 2).toBeCloseTo(0.5);
    expect(s.width).toBeCloseTo(0.6);
  });
});

describe("CropRotateEditor (RN)", () => {
  it("sağa / sola döndürme kırpmayı dönüştürür", () => {
    const onValueChange = vi.fn();
    renderWithTheme(
      <CropRotateEditor
        source={SRC}
        alt="Fiş"
        defaultValue={{ crop: { x: 0.1, y: 0.2, width: 0.3, height: 0.4 }, rotation: 0 }}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sağa döndür" }));
    expect(onValueChange).toHaveBeenLastCalledWith({ crop: { x: 0.4, y: 0.1, width: 0.4, height: 0.3 }, rotation: 90 });
    fireEvent.click(screen.getByRole("button", { name: "Sola döndür" }));
    fireEvent.click(screen.getByRole("button", { name: "Sola döndür" }));
    expect(onValueChange.mock.lastCall?.[0].rotation).toBe(270);
  });

  it("klavye (web) ile taşır; oran ön ayarı ve sıfırla", () => {
    let last: CropRotateValue | undefined;
    renderWithTheme(
      <CropRotateEditor
        source={SRC}
        alt="A"
        imageAspectRatio={2}
        defaultValue={{ crop: { x: 0.2, y: 0.2, width: 0.5, height: 0.5 }, rotation: 0 }}
        onValueChange={(v) => (last = v)}
        testID="kirp"
      />,
    );
    const box = screen.getByTestId("kirp-crop");
    fireEvent.keyDown(box, { key: "ArrowRight" });
    expect(last?.crop.x).toBeCloseTo(0.21);
    fireEvent.keyDown(box, { key: "ArrowDown", shiftKey: true });
    expect(last?.crop.y).toBeCloseTo(0.3);
    expect(screen.getByRole("status")).toHaveTextContent("Kırpma: konum %21, %30; boyut %50 × %50; döndürme 0°");

    fireEvent.click(screen.getByRole("button", { name: "1:1" }));
    expect(last?.crop).toEqual({ x: 0.25, y: 0, width: 0.5, height: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Sıfırla" }));
    expect(last).toEqual({ crop: { x: 0, y: 0, width: 1, height: 1 }, rotation: 0 });
  });
});

describe("PhotoStrip (RN)", () => {
  const items: PhotoStripItem[] = [
    { id: "a", source: SRC, alt: "Ön" },
    { id: "b", source: SRC, alt: "Arka" },
    { id: "c", source: SRC, alt: "Etiket" },
  ];

  it("öne / arkaya taşır ve duyurur", () => {
    const onValueChange = vi.fn();
    renderWithTheme(<PhotoStrip defaultValue={items} onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: "1. fotoğrafı öne taşı" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "2. fotoğrafı öne taşı" }));
    expect(onValueChange.mock.lastCall?.[0].map((i: PhotoStripItem) => i.id)).toEqual(["b", "a", "c"]);
    expect(screen.getByRole("status")).toHaveTextContent("2. fotoğraf 1. sıraya taşındı");
    fireEvent.click(screen.getByRole("button", { name: "3. fotoğrafı öne taşı" }));
    expect(onValueChange.mock.lastCall?.[0].map((i: PhotoStripItem) => i.id)).toEqual(["b", "c", "a"]);
  });

  it("kaldırır ve onRemove çağırır", () => {
    const onRemove = vi.fn();
    renderWithTheme(<PhotoStrip defaultValue={items} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("button", { name: "2. fotoğrafı kaldır" }));
    expect(onRemove).toHaveBeenCalledWith(items[1], 1);
    expect(screen.queryByRole("button", { name: "3. fotoğrafı kaldır" })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("2. fotoğraf kaldırıldı");
  });

  it("max dolunca ekle kutusu gizlenir", () => {
    const onAdd = vi.fn();
    const { rerender } = renderWithTheme(<PhotoStrip value={items.slice(0, 2)} max={3} onAdd={onAdd} />);
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fotoğraf ekle" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    rerender(<PhotoStrip value={items} max={3} onAdd={onAdd} />);
    expect(screen.queryByRole("button", { name: "Fotoğraf ekle" })).toBeNull();
    expect(screen.getByText("En fazla 3 fotoğraf eklenebilir")).toBeInTheDocument();
  });
});
