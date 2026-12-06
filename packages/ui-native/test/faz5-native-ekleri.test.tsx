import * as React from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { Text } from "react-native";
import { describe, expect, it, vi } from "vitest";

import { BulkActionBar } from "../src/components/BulkActionBar";
import { CompareSlider } from "../src/components/CompareSlider";
import { Fab } from "../src/components/Fab";
import { HapticsProvider } from "../src/components/Haptics";
import { Tag } from "../src/components/Tag";
import { DsLocaleProvider } from "../src/i18n/DsLocaleProvider";
import { renderWithTheme } from "./utils";

describe("Fab", () => {
  it("varsayılan ad sözlükten; basınca haptik + onPress", () => {
    const onPress = vi.fn();
    const selection = vi.fn();
    renderWithTheme(
      <HapticsProvider adapter={{ selection }}>
        <Fab onPress={onPress} />
      </HapticsProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Yeni ekle" }));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(selection).toHaveBeenCalledTimes(1);
  });

  it("extended: etiket görünür ve erişilebilir ad olur", () => {
    renderWithTheme(<Fab label="Fiş tara" tone="success" size="lg" position="bottom-right" />);
    const button = screen.getByRole("button", { name: "Fiş tara" });
    expect(button).toHaveTextContent("Fiş tara");
  });

  it("visible=false → ekran okuyucudan gizlenir ve basılamaz", () => {
    const onPress = vi.fn();
    const { rerender } = renderWithTheme(<Fab onPress={onPress} testID="fab" />);
    rerender(<Fab onPress={onPress} testID="fab" visible={false} />);
    expect(screen.getByTestId("fab")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("button", { name: "Yeni ekle" })).toBeNull();
  });

  it("hız menüsü: aç/kapa (aria-expanded), perde, eylem seçince kapanır", () => {
    const onOpenChange = vi.fn();
    const share = vi.fn();
    renderWithTheme(
      <Fab
        testID="fab"
        onOpenChange={onOpenChange}
        actions={[
          { label: "Fotoğraf", onPress: share },
          { label: "Belge", icon: <Text>D</Text>, onPress: vi.fn() },
        ]}
      />,
    );
    const main = screen.getByRole("button", { name: "İşlemler" });
    expect(main).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(main);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(main).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("fab-scrim")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Fotoğraf" }));
    expect(share).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole("button", { name: "Belge" })).toBeNull();

    fireEvent.click(main);
    const scrim = screen.getByTestId("fab-scrim");
    // Perde odaklanamaz (Pressable değil); responder ile dokunmayı yakalar.
    expect(scrim).not.toHaveAttribute("tabindex");
    fireEvent.mouseDown(scrim, { button: 0 });
    fireEvent.mouseUp(scrim, { button: 0 });
    expect(screen.queryByTestId("fab-scrim")).toBeNull();
  });

  it("İngilizce sözlük", () => {
    renderWithTheme(
      <DsLocaleProvider locale="en">
        <Fab />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Add new" })).toBeInTheDocument();
  });
});

describe("BulkActionBar", () => {
  const actions = [
    { id: "archive", label: "Arşivle", icon: <Text>A</Text>, onPress: vi.fn() },
    { id: "share", label: "Paylaş", icon: <Text>P</Text>, onPress: vi.fn() },
    { id: "move", label: "Taşı", onPress: vi.fn() },
    { id: "delete", label: "Sil", tone: "destructive" as const, onPress: vi.fn() },
  ];

  it("count 0 iken render edilmez; sayı canlı bölgede", () => {
    const { rerender } = renderWithTheme(<BulkActionBar count={0} />);
    expect(screen.queryByRole("region")).toBeNull();
    rerender(<BulkActionBar count={3} />);
    expect(screen.getByRole("region", { name: "Toplu işlem çubuğu" })).toBeInTheDocument();
    const live = screen.getByText("3 öğe seçildi");
    expect(live).toHaveAttribute("aria-live", "polite");
  });

  it("temizle düğmesi ve eylemler; ikonlu eylem ikon-düğme (ad erişilebilir)", () => {
    const onClear = vi.fn();
    const two = actions.slice(0, 2);
    renderWithTheme(<BulkActionBar count={2} actions={two} onClearSelection={onClear} />);
    fireEvent.click(screen.getByRole("button", { name: "Arşivle" }));
    expect(two[0]!.onPress).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Seçimi temizle" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Diğer işlemler" })).toBeNull();
  });

  it("3'ten fazla eylem → ilk 2 satırda, kalanı ActionSheet'te", () => {
    renderWithTheme(<BulkActionBar count={5} actions={actions} />);
    expect(screen.getByRole("button", { name: "Paylaş" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sil" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Diğer işlemler" }));
    fireEvent.click(screen.getByRole("button", { name: "Sil" }));
    expect(actions[3]!.onPress).toHaveBeenCalledTimes(1);
  });

  it("İngilizce çoğul ve countLabel", () => {
    const { rerender } = renderWithTheme(
      <DsLocaleProvider locale="en">
        <BulkActionBar count={1} />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("1 item selected")).toBeInTheDocument();
    rerender(
      <DsLocaleProvider locale="en">
        <BulkActionBar count={4} countLabel={(n) => `${n}/10`} />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("4/10")).toBeInTheDocument();
    rerender(
      <DsLocaleProvider locale="en">
        <BulkActionBar count={4} />
      </DsLocaleProvider>,
    );
    expect(screen.getByText("4 items selected")).toBeInTheDocument();
  });
});

describe("CompareSlider", () => {
  it("adjustable: değer 0–1, aria değerleri ve etiket sözlükten", () => {
    renderWithTheme(<CompareSlider before={<Text>Ö</Text>} after={<Text>S</Text>} defaultValue={0.3} />);
    const slider = screen.getByRole("slider", { name: "Önce / Sonra karşılaştırması" });
    expect(slider).toHaveAttribute("aria-valuenow", "30");
    expect(slider).toHaveAttribute("aria-valuetext", "Önce %30");
  });

  it("klavye (web): ok tuşları, Home/End; RTL'de yön ters", () => {
    const onValueChange = vi.fn();
    const { unmount } = renderWithTheme(
      <CompareSlider beforeLabel="Ocak" afterLabel="Mart" onValueChange={onValueChange} step={0.25} />,
    );
    const slider = screen.getByRole("slider", { name: "Ocak / Mart karşılaştırması" });
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenLastCalledWith(0.75);
    fireEvent.keyDown(slider, { key: "Home" });
    expect(onValueChange).toHaveBeenLastCalledWith(0);
    fireEvent.keyDown(slider, { key: "End" });
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    unmount();

    const onRtl = vi.fn();
    renderWithTheme(<CompareSlider onValueChange={onRtl} />, { direction: "rtl" });
    fireEvent.keyDown(screen.getByRole("slider"), { key: "ArrowLeft" });
    expect(onRtl).toHaveBeenLastCalledWith(0.6);
  });

  it("kontrollü değer sınırlanır; görsel kaynaklarla render olur", () => {
    renderWithTheme(
      <CompareSlider value={1.4} beforeSource={{ uri: "https://ornek.test/once.jpg" }} afterSource={{ uri: "https://ornek.test/sonra.jpg" }} showLabels={false} />,
    );
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.queryByText("Önce")).toBeNull();
  });
});

describe("Tag dokunma hedefi (aç/kapa + kaldır)", () => {
  it("✕ etiketin üstüne binmez; aç/kapa katmanı ✕ bölgesinde biter", () => {
    renderWithTheme(<Tag label="İş" onPress={vi.fn()} onRemove={vi.fn()} testID="tag" />);
    const toggle = screen.getByRole("button", { name: "İş" });
    const remove = screen.getByRole("button", { name: "İş etiketini kaldır" });
    // ✕: yalnızca aralık kadar içe (−gap), fazlası dışa (bitiş) taşar.
    expect(remove.style.marginInlineStart || remove.style.marginLeft).toBe("-4px");
    // Aç/kapa: ✕ bölgesinin başında biter (kenarlık + ✕ bölgesi + aralık).
    const end = toggle.style.insetInlineEnd || toggle.style.right;
    expect(end).toBe("35px");
    expect(toggle.style.top).toBe("0px");
    expect(toggle.style.bottom).toBe("0px");
  });

  it("aç/kapa ve kaldır ayrı ayrı tetiklenir", () => {
    const onPress = vi.fn();
    const onRemove = vi.fn();
    renderWithTheme(<Tag label="A" size="sm" selected onPress={onPress} onRemove={onRemove} />);
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: "A" }));
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "A etiketini kaldır" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
