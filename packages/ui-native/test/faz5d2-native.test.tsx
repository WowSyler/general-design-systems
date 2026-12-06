import * as React from "react";
import { act, fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ContextSwitcher } from "../src/components/ContextSwitcher";
import { SavedFilterMenu } from "../src/components/SavedFilterMenu";
import { TagInput, splitTags, tagKey } from "../src/components/TagInput";
import { DsLocaleProvider } from "../src/i18n/DsLocaleProvider";
import { renderWithTheme } from "./utils";

const type = (el: HTMLElement, value: string) => {
  act(() => {
    fireEvent.change(el, { target: { value } });
  });
};

describe("TagInput (RN)", () => {
  it("yardımcılar: tagKey ı/i katlaması, splitTags", () => {
    expect(tagKey("VINTAGE")).toBe(tagKey("vintage"));
    expect(tagKey("İpek")).toBe("ipek");
    expect(splitTags("market,\neczane ; ")).toEqual(["market", "eczane"]);
  });

  it("virgül/gönder ile ekler, tekrarı reddeder, Backspace son çipi siler, çipten kaldırır", () => {
    const onValueChange = vi.fn();
    renderWithTheme(<TagInput accessibilityLabel="Etiketler" onValueChange={onValueChange} />);
    const input = screen.getByLabelText("Etiketler");
    type(input, "market,");
    expect(onValueChange).toHaveBeenLastCalledWith(["market"]);
    expect(input).toHaveValue("");
    type(input, "eczane");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenLastCalledWith(["market", "eczane"]);
    type(input, "MARKET");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(screen.getByText('"MARKET" zaten ekli')).toBeInTheDocument();
    expect(input).toHaveValue("MARKET");
    type(input, "");
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(onValueChange).toHaveBeenLastCalledWith(["market"]);
    fireEvent.click(screen.getByRole("button", { name: "market etiketini kaldır" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("yapıştırılan çok satırlı metni böler; max sınırı; öneriye dokunarak ekler", () => {
    const onValueChange = vi.fn();
    renderWithTheme(
      <TagInput
        accessibilityLabel="Kategoriler"
        max={3}
        suggestions={["Akaryakıt", "Ulaşım", "Market"]}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByLabelText("Kategoriler");
    // jsdom tek satırlı girişte satır sonlarını temizler; sekme/ayırıcı ile yapıştırma
    type(input, "fatura\tkira, aidat");
    expect(onValueChange).toHaveBeenLastCalledWith(["fatura", "kira"]);
    expect(input).toHaveValue("aidat");
    type(input, "ula");
    fireEvent.click(screen.getByRole("button", { name: '"Ulaşım" ekle' }));
    expect(onValueChange).toHaveBeenLastCalledWith(["fatura", "kira", "Ulaşım"]);
    type(input, "market");
    fireEvent.click(screen.getByRole("button", { name: '"Market" ekle' }));
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(screen.getByText("En fazla 3 etiket eklenebilir")).toBeInTheDocument();
  });
});

const contexts = [
  { id: "aile", name: "Kaya ailesi", role: "Yönetici", description: "4 üye" },
  { id: "ortak", name: "Ev arkadaşları", role: "Üye" },
  { id: "kisisel", name: "Kişisel defter" },
];

describe("ContextSwitcher (RN)", () => {
  it("tetik etkin bağlamı gösterir; listeden seçim değeri değiştirir ve sayfayı kapatır", () => {
    const onValueChange = vi.fn();
    const onAdd = vi.fn();
    renderWithTheme(<ContextSwitcher items={contexts} onValueChange={onValueChange} onAdd={onAdd} />);
    const trigger = screen.getByRole("button", { name: "Etkin: Kaya ailesi. Değiştir" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(screen.getByRole("radiogroup", { name: "Hesap değiştir" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Kaya ailesi, Yönetici, 4 üye" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "Ev arkadaşları, Üye" }));
    expect(onValueChange).toHaveBeenCalledWith("ortak");
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Etkin: Ev arkadaşları. Değiştir" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Etkin: Ev arkadaşları. Değiştir" }));
    fireEvent.click(screen.getByRole("button", { name: "Yeni ekle" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("kontrollü değer + İngilizce sözlük", () => {
    renderWithTheme(
      <DsLocaleProvider locale="en">
        <ContextSwitcher items={contexts} value="kisisel" defaultOpen />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("radio", { name: "Kişisel defter" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radiogroup", { name: "Switch account" })).toBeInTheDocument();
  });
});

describe("SavedFilterMenu (RN)", () => {
  const presets = [
    { id: "p1", name: "Bu ay market", description: "Market · Bu ay", isDefault: true },
    { id: "p2", name: "Faturalar" },
  ];

  it("uygular ve kapatır; durum erişilebilir adda", () => {
    const onValueChange = vi.fn();
    const onClose = vi.fn();
    renderWithTheme(
      <SavedFilterMenu visible onClose={onClose} presets={presets} defaultValue="p2" onValueChange={onValueChange} />,
    );
    expect(screen.getByRole("button", { name: "Bu ay market, Market · Bu ay, varsayılan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Faturalar, uygulanan" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Bu ay market/ }));
    expect(onValueChange).toHaveBeenCalledWith("p1");
    expect(onClose).toHaveBeenCalled();
  });

  it("yönet: varsayılan, yeniden adlandır (ad doğrulaması), sil; mevcut filtreyi kaydet", () => {
    const onDefaultChange = vi.fn();
    const onRename = vi.fn();
    const onDelete = vi.fn();
    const onSave = vi.fn();
    renderWithTheme(
      <SavedFilterMenu
        visible
        onClose={() => undefined}
        presets={presets}
        onDefaultChange={onDefaultChange}
        onRename={onRename}
        onDelete={onDelete}
        onSave={onSave}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Bu ay market filtresini yönet" }));
    fireEvent.click(screen.getByRole("button", { name: "Varsayılanı kaldır" }));
    expect(onDefaultChange).toHaveBeenCalledWith(null);

    fireEvent.click(screen.getByRole("button", { name: "Faturalar filtresini yönet" }));
    fireEvent.click(screen.getByRole("button", { name: "Yeniden adlandır" }));
    const field = screen.getByLabelText("Filtre adı");
    expect(field).toHaveValue("Faturalar");
    type(field, "BU AY MARKET");
    fireEvent.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(screen.getByText("Bu adla kayıtlı bir filtre var")).toBeInTheDocument();
    type(field, "Fatura ve aidat");
    fireEvent.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(onRename).toHaveBeenCalledWith("p2", "Fatura ve aidat");

    fireEvent.click(screen.getByRole("button", { name: "Faturalar filtresini yönet" }));
    fireEvent.click(screen.getByRole("button", { name: "Sil" }));
    expect(onDelete).toHaveBeenCalledWith("p2");

    fireEvent.click(screen.getByRole("button", { name: "Mevcut filtreyi kaydet" }));
    fireEvent.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(screen.getByText("Bir ad girin")).toBeInTheDocument();
    type(screen.getByLabelText("Filtre adı"), "Akaryakıt");
    fireEvent.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(onSave).toHaveBeenCalledWith("Akaryakıt");
  });

  it("boş durum", () => {
    renderWithTheme(<SavedFilterMenu visible onClose={() => undefined} presets={[]} />);
    expect(screen.getByText("Henüz kayıtlı filtre yok")).toBeInTheDocument();
  });
});
