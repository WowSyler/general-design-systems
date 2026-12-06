/**
 * Faz 5e-1 — Text/Heading, Link, Fieldset/Legend, Inline, Truncate, InlineEdit, PasswordStrength.
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  Checkbox,
  DsLocaleProvider,
  Fieldset,
  Heading,
  Inline,
  InlineEdit,
  Input,
  LabeledField,
  Legend,
  Link,
  PasswordStrength,
  Text,
  Truncate,
  createPasswordRules,
  scorePassword,
  splitMiddle,
} from "../src";

describe("Text / Heading", () => {
  it("Text varsayılanı p + body; tone yoksa renk sınıfı eklenmez", () => {
    render(<Text data-testid="t">Merhaba</Text>);
    const el = screen.getByTestId("t");
    expect(el.tagName).toBe("P");
    expect(el.className).toContain("text-base");
    expect(el.className).not.toMatch(/text-(foreground|muted-foreground|primary)/);
  });

  it("Text as/asChild, tone, weight, align, truncate, lineClamp", () => {
    const { rerender } = render(
      <Text as="span" variant="caption" tone="muted" weight="bold" align="end" lineClamp={2} data-testid="t">
        x
      </Text>,
    );
    const el = screen.getByTestId("t");
    expect(el.tagName).toBe("SPAN");
    expect(el.className).toContain("text-xs");
    expect(el.className).toContain("text-muted-foreground");
    expect(el.className).toContain("font-bold");
    expect(el.className).not.toContain("font-normal");
    expect(el.className).toContain("text-end");
    expect(el.className).toContain("line-clamp-2");
    rerender(
      <Text asChild variant="label">
        <label data-testid="l">Etiket</label>
      </Text>,
    );
    expect(screen.getByTestId("l").tagName).toBe("LABEL");
    expect(screen.getByTestId("l").className).toContain("font-medium");
  });

  it("Heading level anlamı, size görseli belirler (bağımsız)", () => {
    render(
      <>
        <Heading level={2} size="display">
          Pazar yeri
        </Heading>
        <Heading level={1} size="h4">
          Ayarlar
        </Heading>
        <Heading level={3}>Varsayılan</Heading>
      </>,
    );
    const display = screen.getByRole("heading", { level: 2, name: "Pazar yeri" });
    expect(display.tagName).toBe("H2");
    expect(display.className).toContain("text-5xl");
    expect(display.className).toContain("font-display");
    const small = screen.getByRole("heading", { level: 1, name: "Ayarlar" });
    expect(small.className).toContain("text-xl");
    expect(small.className).not.toContain("text-4xl");
    expect(screen.getByRole("heading", { level: 3 }).className).toContain("text-2xl");
  });
});

describe("Link", () => {
  it("harici: target/rel + sr-only 'yeni sekmede açılır' + dekoratif ikon", () => {
    render(
      <Link href="https://example.com" external rel="nofollow">
        Belgeler
      </Link>,
    );
    const a = screen.getByRole("link");
    expect(a).toHaveAttribute("target", "_blank");
    expect(a.getAttribute("rel")?.split(" ")).toEqual(expect.arrayContaining(["noopener", "noreferrer", "nofollow"]));
    expect(a).toHaveAccessibleName("Belgeler (yeni sekmede açılır)");
    const svg = a.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(a.className).toContain("text-link");
    expect(a.className).toContain("focus-visible:ring-2");
  });

  it("dahili bağlantıda target/rel yok; en sözlüğü; asChild router bağlantısı", () => {
    const { rerender } = render(<Link href="/ayarlar">Ayarlar</Link>);
    const a = screen.getByRole("link");
    expect(a).not.toHaveAttribute("target");
    expect(a).not.toHaveAttribute("rel");
    rerender(
      <DsLocaleProvider locale="en">
        <Link asChild external underline="hover">
          <a href="https://example.com" data-router="1">
            Docs
          </a>
        </Link>
      </DsLocaleProvider>,
    );
    const child = screen.getByRole("link");
    expect(child).toHaveAttribute("data-router", "1");
    expect(child).toHaveAccessibleName("Docs (opens in a new tab)");
    expect(child.className).toContain("hover:underline");
  });
});

describe("Fieldset / Legend", () => {
  it("disabled tüm alt kontrollere yayılır (input, Radix Checkbox, button)", () => {
    render(
      <Fieldset legend="Teslimat" description="Adres bilgileri" disabled>
        <LabeledField label="Şehir" htmlFor="sehir">
          <Input id="sehir" />
        </LabeledField>
        <Checkbox aria-label="Fatura adresi aynı" />
        <button type="button">Ekle</button>
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: "Teslimat" });
    expect(group).toBeDisabled();
    expect(screen.getByLabelText("Şehir")).toBeDisabled();
    expect(screen.getByRole("checkbox")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Ekle" })).toBeDisabled();
    expect(group).toHaveAccessibleDescription("Adres bilgileri");
  });

  it("<Legend> çocuğu ilk sıraya alınır; error aria-invalid + açıklama", () => {
    render(
      <Fieldset error="En az bir seçenek işaretleyin">
        <Checkbox aria-label="E-posta" />
        <Legend>Bildirimler</Legend>
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: "Bildirimler" });
    expect(group.firstElementChild?.tagName).toBe("LEGEND");
    expect(group).toHaveAttribute("aria-invalid", "true");
    expect(group).toHaveAccessibleDescription("En az bir seçenek işaretleyin");
    expect(screen.getByRole("checkbox")).not.toBeDisabled();
  });
});

describe("Inline", () => {
  it("varsayılan: sarar, ortalar, Stack gap ölçeği; as ile anlamsal öğe", () => {
    render(
      <Inline as="ul" gap="xs" rowGap="md" justify="between" data-testid="i">
        <li>a</li>
      </Inline>,
    );
    const el = screen.getByTestId("i");
    expect(el.tagName).toBe("UL");
    expect(el.className).toContain("flex-wrap");
    expect(el.className).toContain("items-center");
    expect(el.className).toContain("gap-x-1");
    expect(el.className).toContain("gap-y-4");
    expect(el.className).toContain("justify-between");
  });
});

describe("Truncate", () => {
  it("splitMiddle uzantıyı kuyrukta tutar", () => {
    expect(splitMiddle("rapor-2026-ozet-final.pdf")).toEqual(["rapor-2026-ozet-f", "inal.pdf"]);
    expect(splitMiddle("a1b2c3d4e5f6", 4)).toEqual(["a1b2c3d4", "e5f6"]);
    expect(splitMiddle("ab", 8)).toEqual(["a", "b"]);
  });

  it("orta kırpma: tam metin title'da ve ekran okuyucuda bir kez", () => {
    render(
      <Truncate position="middle" data-testid="t">
        8f3c2a1e9b7d6f5a
      </Truncate>,
    );
    const el = screen.getByTestId("t");
    expect(el).toHaveAttribute("title", "8f3c2a1e9b7d6f5a");
    expect(el.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(el.querySelector(".sr-only")?.textContent).toBe("8f3c2a1e9b7d6f5a");
  });

  it("tooltip kipinde title yok, provider olmadan render olur", () => {
    render(<Truncate tooltip data-testid="t">Uzun bir dosya adı.txt</Truncate>);
    expect(screen.getByTestId("t")).not.toHaveAttribute("title");
  });
});

describe("InlineEdit", () => {
  it("Enter ile düzenler ve kaydeder; odak görüntü düğmesine döner", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<InlineEdit label="Proje adı" defaultValue="Dolap" onValueChange={onValueChange} />);
    const trigger = screen.getByRole("button", { name: /Proje adı: Dolap/ });
    trigger.focus();
    await user.keyboard("{Enter}");
    const input = await screen.findByRole("textbox", { name: "Proje adı" });
    await waitFor(() => expect(input).toHaveFocus());
    await user.clear(input);
    await user.type(input, "Randevu{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("Randevu");
    const back = screen.getByRole("button", { name: /Proje adı: Randevu/ });
    await waitFor(() => expect(back).toHaveFocus());
  });

  it("Escape iptal eder; blur kaydetmez", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<InlineEdit label="Ad" defaultValue="Fisly" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button"));
    const input = await screen.findByRole("textbox");
    await user.type(input, " ekstra");
    await user.keyboard("{Escape}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveTextContent("Fisly");
  });

  it("validate hatasında kipte kalır (aria-invalid)", async () => {
    const user = userEvent.setup();
    render(<InlineEdit label="Ad" defaultValue="x" validate={(v) => (v.trim() ? null : "Boş olamaz")} />);
    await user.click(screen.getByRole("button"));
    const input = await screen.findByRole("textbox");
    await user.clear(input);
    await user.keyboard("{Enter}");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Boş olamaz");
  });

  it("async onSave: bekleme durumu, ret olursa hata ve değer işlenmez", async () => {
    const user = userEvent.setup();
    let reject!: (e: Error) => void;
    const onSave = vi.fn(() => new Promise<void>((_, r) => (reject = r)));
    const onValueChange = vi.fn();
    render(<InlineEdit label="Ad" defaultValue="a" onSave={onSave} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button"));
    const input = await screen.findByRole("textbox");
    await user.type(input, "b{Enter}");
    expect(onSave).toHaveBeenCalledWith("ab");
    expect(input).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Kaydediliyor");
    await act(async () => reject(new Error("Sunucu hatası")));
    expect(await screen.findByRole("alert")).toHaveTextContent("Sunucu hatası");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("showActions: Tab eylem düğmelerine geçerken kaydetmez; Vazgeç iptal eder ve odağı döndürür", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<InlineEdit label="Ad" defaultValue="Dolap" showActions onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button"));
    const input = await screen.findByRole("textbox");
    await user.type(input, "X");
    await user.tab();
    expect(screen.getByRole("textbox")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kaydet" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Vazgeç" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    const display = screen.getByRole("button", { name: /Ad: Dolap/ });
    expect(display).toHaveFocus();
  });

  it("saveOnBlur=false: dışarı çıkınca iptal eder ve odağı çalmaz", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <InlineEdit label="Ad" defaultValue="Dolap" saveOnBlur={false} onValueChange={onValueChange} />
        <button type="button">Başka</button>
      </>,
    );
    await user.click(screen.getByRole("button", { name: /Ad: Dolap/ }));
    await user.type(await screen.findByRole("textbox"), "X");
    await user.click(screen.getByRole("button", { name: "Başka" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Başka" })).toHaveFocus();
  });

  it("multiline: Shift+Enter yeni satır, Enter kaydeder", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<InlineEdit label="Not" defaultValue="" multiline onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button"));
    const ta = await screen.findByRole("textbox");
    await user.type(ta, "a{Shift>}{Enter}{/Shift}b{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("a\nb");
  });
});

describe("PasswordStrength", () => {
  it("scorePassword: kurallar ve puan", () => {
    expect(scorePassword("").score).toBe(0);
    expect(scorePassword("abcdefgh").level).toBe("weak");
    expect(scorePassword("Abcdefg1").level).toBe("good");
    expect(scorePassword("Abcdefg1!").level).toBe("strong");
    // Kısa şifre en çok "weak"
    expect(scorePassword("Ab1!").score).toBe(1);
    // Türkçe büyük harf (Ş, İ) sayılır
    const r = scorePassword("şİfre", { rules: createPasswordRules(4) });
    expect(r.results.find((x) => x.id === "uppercase")?.passed).toBe(true);
    expect(r.results.find((x) => x.id === "lowercase")?.passed).toBe(true);
    // Özel puanlayıcı + özel kural
    const custom = scorePassword("parola", {
      rules: [{ id: "no-parola", test: (pw) => !/parola/i.test(pw) }],
      scorer: (_pw, res) => (res[0]!.passed ? 4 : 0),
    });
    expect(custom).toMatchObject({ score: 0, level: "veryWeak" });
  });

  it("canlı bölge seviyeyi duyurur; liste karşılandı/karşılanmadı bilgisi verir", () => {
    const onStrengthChange = vi.fn();
    const { rerender } = render(<PasswordStrength password="" onStrengthChange={onStrengthChange} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("");
    rerender(<PasswordStrength password="Abcdefg1!" onStrengthChange={onStrengthChange} />);
    expect(status).toHaveTextContent("Güçlü");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "4");
    expect(screen.getByRole("list", { name: "Şifre gereksinimleri" })).toBeInTheDocument();
    expect(screen.getByText("En az 8 karakter").parentElement).toHaveTextContent("(karşılandı)");
    expect(onStrengthChange).toHaveBeenLastCalledWith(expect.objectContaining({ level: "strong" }));
  });

  it("en sözlüğü", () => {
    render(
      <DsLocaleProvider locale="en">
        <PasswordStrength password="abc" minLength={10} />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Very weak");
    expect(screen.getByText("At least 10 characters").parentElement).toHaveTextContent("(not met)");
  });
});
