/**
 * Faz 5d-2 — TagInput, SavedFilterMenu, SortableList, Kanban, LocalizedField.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  DsLocaleProvider,
  Kanban,
  LocalizedField,
  SavedFilterMenu,
  SortableList,
  TagInput,
  arrayMove,
  dropIndexFromMidpoints,
  getMissingLocales,
  kanbanDropTarget,
  moveKanbanCard,
  resolveOrder,
  splitTags,
  tagKey,
  type KanbanValue,
} from "../src";

describe("saf yardımcılar", () => {
  it("arrayMove / dropIndexFromMidpoints / resolveOrder", () => {
    expect(arrayMove(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(arrayMove(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(dropIndexFromMidpoints([10, 30, 50], 5)).toBe(0);
    expect(dropIndexFromMidpoints([10, 30, 50], 35)).toBe(2);
    expect(resolveOrder(["c", "x", "a", "c"], ["a", "b", "c"])).toEqual(["c", "a", "b"]);
  });

  it("moveKanbanCard / kanbanDropTarget", () => {
    const board = { yeni: ["s1", "s2"], hazir: ["s3"] };
    expect(moveKanbanCard(board, "s1", "hazir", 1)).toEqual({ yeni: ["s2"], hazir: ["s3", "s1"] });
    expect(moveKanbanCard(board, "s2", "yeni", 0)).toEqual({ yeni: ["s2", "s1"], hazir: ["s3"] });
    const geo = [
      { id: "a", left: 0, right: 100, cardMidpoints: [20, 60] },
      { id: "b", left: 120, right: 220, cardMidpoints: [] },
    ];
    expect(kanbanDropTarget(geo, 50, 40)).toEqual({ columnId: "a", index: 1 });
    expect(kanbanDropTarget(geo, 300, 10)).toEqual({ columnId: "b", index: 0 });
  });

  it("splitTags / getMissingLocales", () => {
    expect(tagKey("VINTAGE")).toBe(tagKey("vintage"));
    expect(tagKey("İpek")).toBe("ipek");
    expect(splitTags("vintage, keten;\n  yazlık\t,", [",", ";"])).toEqual(["vintage", "keten", "yazlık"]);
    expect(getMissingLocales({ tr: "Çorba", en: "  " }, ["tr", "en", "ar"])).toEqual(["en", "ar"]);
  });
});

describe("TagInput", () => {
  it("Enter ve virgülle ekler, tekrarı (Türkçe büyük/küçük harf) reddeder, Backspace son etiketi siler", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TagInput aria-label="Etiketler" defaultValue={["İpek"]} onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox", { name: "Etiketler" });
    await user.type(input, "vintage{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["İpek", "vintage"]);
    await user.type(input, "keten,");
    expect(onValueChange).toHaveBeenLastCalledWith(["İpek", "vintage", "keten"]);
    expect(screen.getByRole("status")).toHaveTextContent("keten eklendi");

    await user.type(input, "VINTAGE{Enter}");
    expect(onValueChange).toHaveBeenCalledTimes(2);
    expect(screen.getByText('"VINTAGE" zaten ekli', { selector: "p" })).toBeInTheDocument();
    expect(input).toHaveValue("VINTAGE");
    expect(input).toHaveAttribute("aria-invalid", "true");
    await user.clear(input);
    await user.type(input, "ipek{Enter}");
    expect(onValueChange).toHaveBeenCalledTimes(2);

    await user.clear(input);
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["İpek", "vintage"]);
    expect(screen.getByRole("status")).toHaveTextContent("keten kaldırıldı");

    await user.click(screen.getByRole("button", { name: "İpek etiketini kaldır" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["vintage"]);
  });

  it("form: her etiket gizli alan olarak gönderilir, yazılan taslak gönderilmez", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <TagInput aria-label="Etiketler" name="etiketler" defaultValue={["vintage", "keten"]} />
      </form>,
    );
    await user.type(screen.getByRole("textbox", { name: "Etiketler" }), "yarım");
    const form = container.querySelector("form")!;
    expect(new FormData(form).getAll("etiketler")).toEqual(["vintage", "keten"]);
  });

  it("yapıştırılan metni böler; max ve validate uygular", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TagInput
        aria-label="Etiketler"
        max={3}
        validate={(tag) => (tag.length > 12 ? "Çok uzun" : true)}
        onValueChange={onValueChange}
      />,
    );
    const input = screen.getByRole("textbox", { name: "Etiketler" });
    await user.click(input);
    await user.paste("market, eczane\nfatura-ödemeleri-2026");
    expect(onValueChange).toHaveBeenLastCalledWith(["market", "eczane"]);
    expect(screen.getByText("Çok uzun", { selector: "p" })).toBeInTheDocument();
    await user.paste("akaryakıt;ulaşım");
    expect(onValueChange).toHaveBeenLastCalledWith(["market", "eczane", "akaryakıt"]);
    expect(screen.getByText("En fazla 3 etiket eklenebilir", { selector: "p" })).toBeInTheDocument();
  });

  it("öneriler: combobox deseni, oklarla gezinip Enter ile seçer; seçilenler listeden düşer", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <TagInput
        aria-label="Kategoriler"
        suggestions={["Market", "Mutfak", "Eczane"]}
        allowCustom={false}
        onValueChange={onValueChange}
      />,
    );
    const combo = screen.getByRole("combobox", { name: "Kategoriler" });
    await user.click(combo);
    await user.type(combo, "m");
    expect(combo).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Market", "Mutfak"]);
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(combo.getAttribute("aria-activedescendant")).toBe(screen.getAllByRole("option")[1]!.id);
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["Mutfak"]);
    await user.type(combo, "m");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Market"]);
    await user.keyboard("{Escape}");
    expect(combo).toHaveAttribute("aria-expanded", "false");
    await user.clear(combo);
    await user.type(combo, "Kırtasiye{Enter}");
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Geçersiz etiket", { selector: "p" })).toBeInTheDocument();
    expect(combo).toHaveValue("Kırtasiye");
  });
});

const items = [
  { id: "ceket", label: "Deri ceket" },
  { id: "elbise", label: "Keten elbise" },
  { id: "canta", label: "Hasır çanta" },
];

describe("SortableList", () => {
  it("klavye: Boşluk tutar, ok taşır, Boşluk bırakır; her adım duyurulur", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<SortableList aria-label="Vitrin sırası" items={items} onValueChange={onValueChange} />);
    const handle = screen.getByRole("button", { name: "Deri ceket öğesini taşı" });
    expect(handle).toHaveAttribute("aria-roledescription", "sıralanabilir öğe");
    expect(handle).toHaveAccessibleDescription(/Boşluk ya da Enter/);
    handle.focus();
    await user.keyboard("[Space]");
    expect(handle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Deri ceket tutuldu. Konum 1 / 3.");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("status")).toHaveTextContent("Deri ceket 2. konuma taşındı (3 öğe).");
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Deri ceket öğesini taşı" }));
    expect(onValueChange).not.toHaveBeenCalled();
    await user.keyboard("[Space]");
    expect(onValueChange).toHaveBeenCalledWith(["elbise", "canta", "ceket"]);
    expect(screen.getByRole("status")).toHaveTextContent("Deri ceket bırakıldı. Yeni konum 3 / 3.");
    const rows = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(rows).toEqual(["Keten elbise", "Hasır çanta", "Deri ceket"]);
  });

  it("Escape iptal eder; devre dışı öğe taşınamaz; İngilizce duyuru", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <DsLocaleProvider locale="en">
        <SortableList
          aria-label="Order"
          items={[...items.slice(0, 2), { ...items[2]!, disabled: true }]}
          onValueChange={onValueChange}
        />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "Move Hasır çanta" })).toBeDisabled();
    screen.getByRole("button", { name: "Move Keten elbise" }).focus();
    await user.keyboard("{Enter}{ArrowUp}");
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Keten elbise");
    await user.keyboard("{Escape}");
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Deri ceket");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Move cancelled. Keten elbise returned to position 2 of 3.");
  });

  it("kontrollü: value sırasını yansıtır", () => {
    render(<SortableList aria-label="Sıra" items={items} value={["canta", "ceket", "elbise"]} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Hasır çanta",
      "Deri ceket",
      "Keten elbise",
    ]);
  });
});

const columns = [
  { id: "yeni", title: "Yeni" },
  { id: "hazirlaniyor", title: "Hazırlanıyor", limit: 2 },
  { id: "hazir", title: "Hazır" },
];
const cards = [
  { id: "s101", label: "Masa 4 · Mercimek" },
  { id: "s102", label: "Masa 7 · Izgara köfte" },
  { id: "s103", label: "Paket · Lahmacun" },
];
const board: KanbanValue = { yeni: ["s101", "s102"], hazirlaniyor: ["s103"], hazir: [] };

describe("Kanban", () => {
  it("klavye: kartı sütunlar arasında taşır, odak korunur, duyurur", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onCardMove = vi.fn();
    render(
      <Kanban columns={columns} cards={cards} defaultValue={board} onValueChange={onValueChange} onCardMove={onCardMove} />,
    );
    expect(screen.getByRole("img", { name: "1 / 2 kart" })).toBeInTheDocument();
    screen.getByRole("button", { name: "Masa 7 · Izgara köfte kartını taşı" }).focus();
    await user.keyboard("[Space]");
    expect(screen.getByRole("status")).toHaveTextContent("Masa 7 · Izgara köfte tutuldu. Yeni sütunu, konum 2 / 2.");
    await user.keyboard("{ArrowRight}");
    const moved = screen.getByRole("button", { name: "Masa 7 · Izgara köfte kartını taşı" });
    expect(document.activeElement).toBe(moved);
    expect(screen.getByRole("status")).toHaveTextContent("Hazırlanıyor sütunu, konum 2 / 2.");
    await user.keyboard("{ArrowUp}");
    await user.keyboard("[Space]");
    expect(onValueChange).toHaveBeenCalledWith({ yeni: ["s101"], hazirlaniyor: ["s102", "s103"], hazir: [] });
    expect(onCardMove).toHaveBeenCalledWith({ cardId: "s102", from: "yeni", to: "hazirlaniyor", index: 0 });
    expect(screen.getByRole("img", { name: "2 / 2 kart" })).toBeInTheDocument();
    const column = screen.getByRole("region", { name: "Hazırlanıyor" });
    expect(column.querySelectorAll("li")).toHaveLength(2);
  });

  it("enforceLimits dolu sütuna taşımaz; Escape iptal; kart ekle yuvası", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onAddCard = vi.fn();
    render(
      <Kanban
        columns={[columns[0]!, { ...columns[1]!, limit: 1 }, columns[2]!]}
        cards={cards}
        defaultValue={board}
        enforceLimits
        onValueChange={onValueChange}
        onAddCard={onAddCard}
      />,
    );
    screen.getByRole("button", { name: "Masa 4 · Mercimek kartını taşı" }).focus();
    await user.keyboard("{Enter}{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Hazırlanıyor sütunu dolu");
    await user.keyboard("{Escape}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText("Kart yok")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Kart ekle" })[2]!);
    expect(onAddCard).toHaveBeenCalledWith("hazir");
  });

  it("RTL'de Sol ok bir sonraki sütuna taşır", async () => {
    // jsdom `direction` kalıtımını hesaplamaz; computed style'ı RTL olarak taklit et.
    const real = window.getComputedStyle.bind(window);
    const spy = vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
      const style = real(el, pseudo);
      return new Proxy(style, {
        get: (target, prop) => (prop === "direction" ? "rtl" : Reflect.get(target, prop, target)),
      });
    });
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <div dir="rtl">
        <Kanban columns={columns} cards={cards} defaultValue={board} onValueChange={onValueChange} />
      </div>,
    );
    screen.getByRole("button", { name: "Paket · Lahmacun kartını taşı" }).focus();
    await user.keyboard("[Space]{ArrowLeft}[Space]");
    expect(onValueChange).toHaveBeenCalledWith({ yeni: ["s101", "s102"], hazirlaniyor: [], hazir: ["s103"] });
    spy.mockRestore();
  });
});

describe("LocalizedField", () => {
  const locales = [
    { code: "tr", label: "Türkçe" },
    { code: "en", label: "English" },
    { code: "ar", label: "العربية" },
  ];

  it("eksik çevirileri sekme adında ve özette gösterir; zorunlu dil doğrulaması", async () => {
    const user = userEvent.setup();
    render(<LocalizedField label="Ürün adı" locales={locales} defaultValue={{ en: "Lentil soup" }} />);
    expect(screen.getByRole("tab", { name: "Türkçe , çeviri eksik" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "English" })).toBeInTheDocument();
    expect(screen.getByText("2 dilde çeviri eksik")).toBeInTheDocument();
    const input = screen.getByRole("textbox", { name: "Ürün adı" });
    expect(input).toHaveAttribute("lang", "tr");
    expect(input).not.toHaveAttribute("aria-invalid");
    await user.click(input);
    await user.tab();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Bu dil zorunlu");
    await user.type(input, "Mercimek çorbası");
    expect(screen.getByRole("tab", { name: "Türkçe" })).toBeInTheDocument();
    expect(screen.getByText("1 dilde çeviri eksik")).toBeInTheDocument();
  });

  it("form: etkin sekmeden bağımsız her dil gönderilir", () => {
    const { container } = render(
      <form>
        <LocalizedField label="Ad" name="ad" locales={locales} defaultValue={{ tr: "Künefe", en: "Kunefe" }} />
      </form>,
    );
    const data = new FormData(container.querySelector("form")!);
    expect(data.get("ad.tr")).toBe("Künefe");
    expect(data.get("ad.en")).toBe("Kunefe");
    expect(data.get("ad.ar")).toBe("");
    expect(screen.getByRole("textbox", { name: "Ad" })).toHaveAttribute("aria-required", "true");
  });

  it("Çevir: onTranslate(kaynak, hedef, metin) çağrılır, sonuç yazılır; hata iletisi", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onTranslate = vi
      .fn<(from: string, to: string, text: string) => Promise<string>>()
      .mockResolvedValueOnce("Lentil soup")
      .mockRejectedValueOnce(new Error("kota"));
    render(
      <LocalizedField
        label="Menü öğesi"
        locales={locales}
        multiline
        defaultValue={{ tr: "Mercimek çorbası" }}
        onValueChange={onValueChange}
        onTranslate={onTranslate}
      />,
    );
    expect(screen.queryByRole("button", { name: /çevir/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /English/ }));
    await user.click(screen.getByRole("button", { name: "Türkçe metninden English diline çevir" }));
    expect(onTranslate).toHaveBeenCalledWith("tr", "en", "Mercimek çorbası");
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith({ tr: "Mercimek çorbası", en: "Lentil soup" }),
    );
    expect(screen.getByRole("textbox", { name: "Menü öğesi" })).toHaveValue("Lentil soup");
    await user.click(screen.getByRole("tab", { name: /العربية/ }));
    await user.click(screen.getByRole("button", { name: /diline çevir/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Çeviri yapılamadı");
  });
});

describe("SavedFilterMenu", () => {
  const presets = [
    { id: "p1", name: "Yazlık elbiseler", description: "Beden M · 0–500 ₺", isDefault: true },
    { id: "p2", name: "Vintage çantalar" },
  ];

  it("uygular, varsayılanı değiştirir, siler", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onDefaultChange = vi.fn();
    const onDelete = vi.fn();
    render(
      <SavedFilterMenu
        presets={presets}
        onValueChange={onValueChange}
        onDefaultChange={onDefaultChange}
        onDelete={onDelete}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Kayıtlı filtreler" }));
    await user.click(screen.getByRole("button", { name: "Vintage çantalar filtresini uygula" }));
    expect(onValueChange).toHaveBeenCalledWith("p2");
    expect(screen.getByRole("button", { name: "Kayıtlı filtreler: Vintage çantalar" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Kayıtlı filtreler: Vintage çantalar" }));
    expect(screen.getByRole("button", { name: "Vintage çantalar filtresini uygula" })).toHaveAttribute("aria-pressed", "true");
    const star = screen.getByRole("button", { name: "Yazlık elbiseler varsayılan filtre" });
    expect(star).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Vintage çantalar varsayılan filtre" }));
    expect(onDefaultChange).toHaveBeenCalledWith("p2");
    await user.click(star);
    expect(onDefaultChange).toHaveBeenLastCalledWith(null);
    await user.click(screen.getByRole("button", { name: "Vintage çantalar filtresini sil" }));
    expect(onDelete).toHaveBeenCalledWith("p2");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });

  it("mevcut filtreyi kaydeder (ad doğrulaması) ve yeniden adlandırır", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onRename = vi.fn();
    render(<SavedFilterMenu presets={presets} onSave={onSave} onRename={onRename} defaultOpen />);
    await user.click(screen.getByRole("button", { name: "Mevcut filtreyi kaydet" }));
    const name = screen.getByRole("textbox", { name: "Filtre adı" });
    expect(name).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Kaydet" }));
    expect(screen.getByText("Bir ad girin")).toBeInTheDocument();
    await user.type(name, "vintage ÇANTALAR{Enter}");
    expect(screen.getByText("Bu adla kayıtlı bir filtre var")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
    await user.clear(name);
    await user.type(name, "Kışlık botlar{Enter}");
    expect(onSave).toHaveBeenCalledWith("Kışlık botlar");

    await user.click(screen.getByRole("button", { name: "Yazlık elbiseler filtresini yeniden adlandır" }));
    const rename = screen.getByRole("textbox", { name: "Filtre adı" });
    expect(rename).toHaveValue("Yazlık elbiseler");
    await user.clear(rename);
    await user.type(rename, "Yaz elbiseleri{Enter}");
    expect(onRename).toHaveBeenCalledWith("p1", "Yaz elbiseleri");
  });

  it("canSave=false kaydetmeyi pasif yapar; boş durum", async () => {
    render(<SavedFilterMenu presets={[]} onSave={() => undefined} canSave={false} defaultOpen />);
    expect(screen.getByText("Henüz kayıtlı filtre yok")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mevcut filtreyi kaydet" })).toBeDisabled();
    await act(async () => {
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    });
  });
});
