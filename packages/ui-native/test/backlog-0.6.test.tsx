/**
 * 0.6 — docs/backlog-0.6.md native maddeleri (Dolap). Hepsi isteğe bağlı; varsayılan görünüm değişmez.
 *
 *  Banner / OfflineBanner: `icon={false}`, `role` + `aria-live` ezmesi, `variant="compact"`, `bordered={false}`.
 *  QuotaBadge: `detail` (ikinci satır), `numberOfLines`, `live`.
 *  Button: `minHeight`, `destructiveOutline`, `align="start"`, `pendingLabel`.
 *  Chip: `role="checkbox" | "radio"` → aria-checked.
 *  KeyboardAwareScreen: `behavior`, `scroll={false}` kipinde açık `padded` / `maxContentWidth`.
 */
import * as React from "react";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { themes } from "@wowsyler/ds-tokens";
import { resolveColors } from "@wowsyler/ds-tokens/native";

import { Banner, Button, Chip, KeyboardAwareScreen, OfflineBanner, QuotaBadge } from "../src/index";
import { tr } from "../src/i18n/messages";
import { renderWithTheme } from "./utils";

/** WCAG kontrast (hex). */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

describe("Banner / OfflineBanner", () => {
  it("icon={false} ton çipini gizler (varsayılan çip var)", () => {
    const r1 = renderWithTheme(<Banner testID="b" tone="warning" message="Mesaj" />);
    expect(screen.getByText("!")).toBeTruthy();
    r1.unmount();
    renderWithTheme(<OfflineBanner testID="b" icon={false} />);
    expect(screen.queryByText("!")).toBeNull();
    expect(screen.getByText(tr.offlineBanner.offlineMessage)).toBeTruthy();
  });

  it("role ve aria-live ezmesi: warning + role=alert + polite; varsayılan alert + assertive", () => {
    const r1 = renderWithTheme(<Banner testID="b" tone="warning" message="M" />);
    expect(screen.getByTestId("b").getAttribute("role")).toBe("alert");
    expect(screen.getByTestId("b").getAttribute("aria-live")).toBe("assertive");
    r1.unmount();
    const r2 = renderWithTheme(<Banner testID="b" tone="info" message="M" role="alert" aria-live="polite" />);
    expect(screen.getByRole("alert").getAttribute("aria-live")).toBe("polite");
    r2.unmount();
    renderWithTheme(<OfflineBanner testID="ob" status="offline" aria-live="polite" />);
    expect(screen.getByTestId("ob").getAttribute("aria-live")).toBe("polite");
    expect(screen.getByTestId("ob").parentElement!.getAttribute("aria-live")).toBe("polite");
  });

  it("OfflineBanner role ezmesi: neutral ton + role=alert", () => {
    renderWithTheme(<OfflineBanner status="offline" tone="neutral" role="alert" />);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("variant=compact: zeminsiz, kenarlıksız, ortalı xs soluk metin, başlıksız", () => {
    renderWithTheme(<OfflineBanner testID="ob" variant="compact" icon={false} />);
    const root = screen.getByTestId("ob");
    const style = getComputedStyle(root);
    expect(style.backgroundColor).toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
    expect(style.borderTopWidth === "" || style.borderTopWidth === "0px").toBe(true);
    expect(style.borderBottomWidth === "" || style.borderBottomWidth === "0px").toBe(true);
    expect(screen.queryByText(tr.offlineBanner.offlineTitle)).toBeNull();
    // jsdom'un getComputedStyle'ı RNW sınıf kuralını satır içi stilin önüne koyabiliyor: satır içi stil okunur.
    const text = screen.getByText(tr.offlineBanner.offlineMessage).style;
    expect(text.textAlign).toBe("center");
    expect(text.fontSize).toBe("12px");
  });

  it("compact metni (mutedForeground) zemin ve kartta ≥ 4,5:1 — 7 tema × 2 mod", () => {
    for (const theme of themes) {
      for (const mode of ["light", "dark"] as const) {
        const c = resolveColors(theme, mode);
        expect(contrast(c.mutedForeground, c.background), `${theme.name}/${mode}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(c.mutedForeground, c.card), `${theme.name}/${mode} card`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("bordered={false}: strip kenarlığı çizilmez, ton zemini kalır", () => {
    const r1 = renderWithTheme(<Banner testID="b" variant="strip" message="M" />);
    expect(getComputedStyle(screen.getByTestId("b")).borderBottomWidth).not.toMatch(/^0px$|^$/);
    r1.unmount();
    renderWithTheme(<Banner testID="b" variant="strip" bordered={false} message="M" />);
    const s = getComputedStyle(screen.getByTestId("b"));
    expect(s.borderBottomWidth === "" || s.borderBottomWidth === "0px").toBe(true);
    expect(s.backgroundColor).not.toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
  });
});

describe("QuotaBadge çok satır / canlı bölge", () => {
  it("varsayılan: tek satır, sabit yükseklik, canlı bölge yok", () => {
    renderWithTheme(<QuotaBadge testID="q" used={3} limit={5} />);
    const q = screen.getByTestId("q");
    expect(getComputedStyle(q).height).toBe("24px");
    expect(q.getAttribute("aria-live")).toBeNull();
  });

  it("detail ikinci satır; erişilebilir cümleye eklenir; sabit yükseklik yerine minHeight", () => {
    renderWithTheme(<QuotaBadge testID="q" used={3} limit={5} detail="1 Ocak'ta yenilenir" live />);
    const q = screen.getByTestId("q");
    expect(screen.getByText("1 Ocak'ta yenilenir")).toBeTruthy();
    expect(q.getAttribute("aria-label")).toBe("5 hakkın 3 tanesi kullanıldı, 1 Ocak'ta yenilenir");
    expect(getComputedStyle(q).height).not.toBe("24px");
    expect(getComputedStyle(q).minHeight).toBe("24px");
    expect(q.getAttribute("aria-live")).toBe("polite");
  });

  it("numberOfLines={0}: uzun çeviri kırpılmaz; basılabilir çipte canlı bölge kapta", () => {
    renderWithTheme(
      <QuotaBadge testID="q" used={2} limit={5} label="KI-Analysen" numberOfLines={0} live onPress={() => {}} />,
    );
    const button = screen.getByRole("button");
    expect(button.getAttribute("aria-live")).toBe("polite");
    // tek satırlık kırpma (-webkit-line-clamp: 1) yok
    expect(getComputedStyle(screen.getByText("KI-Analysen 2/5")).webkitLineClamp ?? "").not.toBe("1");
  });
});

describe("Button 0.6", () => {
  it("minHeight: yüzey ve dokunma kutusu en az bu kadar; boyut yüksekliğinin altına inmez", () => {
    const r1 = renderWithTheme(<Button testID="b" title="Devam" minHeight={48} />);
    const target = screen.getByTestId("b");
    expect(getComputedStyle(target).minHeight).toBe("48px");
    expect(getComputedStyle(target.firstElementChild as HTMLElement).height).toBe("48px");
    r1.unmount();
    renderWithTheme(<Button testID="b" title="Devam" size="lg" minHeight={48} />);
    expect(getComputedStyle(screen.getByTestId("b").firstElementChild as HTMLElement).height).toBe("52px");
  });

  it("destructiveOutline: zeminsiz, destructive kenarlık, metin ≥ 4,5:1 (7 tema × 2 mod)", () => {
    renderWithTheme(<Button testID="b" title="Hesabı sil" variant="destructiveOutline" />);
    const face = screen.getByTestId("b").firstElementChild as HTMLElement;
    expect(getComputedStyle(face).backgroundColor).toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
    expect(getComputedStyle(face).borderTopWidth).not.toBe("0px");
    for (const theme of themes) {
      for (const mode of ["light", "dark"] as const) {
        const c = resolveColors(theme, mode);
        expect(contrast(c.destructiveSubtleForeground, c.background), `${theme.name}/${mode}`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(c.destructiveSubtleForeground, c.card), `${theme.name}/${mode} card`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(c.destructive, c.background), `${theme.name}/${mode} border`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("align=start: içerik başa yaslı (varsayılan ortalı)", () => {
    const r1 = renderWithTheme(<Button testID="b" title="Ayarlar" fullWidth />);
    expect(getComputedStyle(screen.getByTestId("b").firstElementChild as HTMLElement).justifyContent).toBe("center");
    r1.unmount();
    renderWithTheme(<Button testID="b" title="Ayarlar" fullWidth align="start" />);
    expect(getComputedStyle(screen.getByTestId("b").firstElementChild as HTMLElement).justifyContent).toBe("flex-start");
  });

  it("pendingLabel: yüklenirken görünen metin ve ad; tüketici adı yine öncelikli", () => {
    const onPress = vi.fn();
    const r1 = renderWithTheme(<Button title="Kaydet" loading pendingLabel="Kaydediliyor…" onPress={onPress} />);
    const b = screen.getByRole("button", { name: "Kaydediliyor…" });
    expect(screen.getByText("Kaydediliyor…")).toBeTruthy();
    expect(b.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(b);
    expect(onPress).not.toHaveBeenCalled();
    r1.unmount();
    const r2 = renderWithTheme(<Button title="Kaydet" loading />);
    expect(screen.getByRole("button", { name: "Kaydet" })).toBeTruthy();
    expect(screen.queryByText("Kaydet")).toBeNull();
    r2.unmount();
    renderWithTheme(<Button title="Kaydet" loading pendingLabel="Kaydediliyor…" accessibilityLabel="Profili kaydet" />);
    expect(screen.getByRole("button", { name: "Profili kaydet" })).toBeTruthy();
  });
});

describe("Chip checkbox / radio rolü", () => {
  it("varsayılan: button + aria-pressed (web)", () => {
    renderWithTheme(<Chip label="Elbise" selected onPress={() => {}} />);
    const b = screen.getByRole("button", { name: "Elbise" });
    expect(b.getAttribute("aria-pressed")).toBe("true");
    expect(b.getAttribute("aria-checked")).toBeNull();
  });

  it("role=checkbox / radio: aria-checked, aria-pressed yok; aria-label önceliklidir", () => {
    const r1 = renderWithTheme(<Chip label="Elbise" role="checkbox" selected onPress={() => {}} />);
    const c = screen.getByRole("checkbox", { name: "Elbise" });
    expect(c.getAttribute("aria-checked")).toBe("true");
    expect(c.getAttribute("aria-pressed")).toBeNull();
    r1.unmount();
    renderWithTheme(<Chip label="S" aria-label="Küçük beden" role="radio" selected={false} onPress={() => {}} />);
    expect(screen.getByRole("radio", { name: "Küçük beden" }).getAttribute("aria-checked")).toBe("false");
  });
});

describe("Chip dokunma kutusu", () => {
  it("basılabilir çip en az 44×44 (kısa etiket); hap yüzey ortalı", () => {
    renderWithTheme(<Chip testID="c" label="S" onPress={() => {}} />);
    const s = getComputedStyle(screen.getByTestId("c"));
    expect(s.minWidth).toBe("44px");
    expect(s.minHeight).toBe("44px");
    expect(s.alignItems).toBe("center");
  });

  it("tüketici genişlettiyse (width / flex) hap kutuyu önceki gibi doldurur (ortalanmaz)", () => {
    renderWithTheme(<Chip testID="c" label="Elbise" style={{ width: 160 }} onPress={() => {}} />);
    expect(getComputedStyle(screen.getByTestId("c")).alignItems).not.toBe("center");
  });
});

describe("KeyboardAwareScreen 0.6", () => {
  it("scroll={false}: varsayılan çıplak (boşluk yok); padded / maxContentWidth açıkça verilince uygulanır", () => {
    const r1 = renderWithTheme(
      <KeyboardAwareScreen testID="k" scroll={false}>
        <span>İçerik</span>
      </KeyboardAwareScreen>,
    );
    expect(screen.getByText("İçerik").parentElement).toBe(screen.getByTestId("k"));
    r1.unmount();
    renderWithTheme(
      <KeyboardAwareScreen testID="k" scroll={false} padded maxContentWidth={480}>
        <span>İçerik</span>
      </KeyboardAwareScreen>,
    );
    const wrap = screen.getByText("İçerik").parentElement!;
    expect(wrap).not.toBe(screen.getByTestId("k"));
    const s = getComputedStyle(wrap);
    expect(s.maxWidth).toBe("480px");
    expect(s.paddingTop).not.toBe("0px");
  });

  it("behavior prop'u kabul edilir (none → kaçınma kapalı) ve render bozulmaz", () => {
    renderWithTheme(
      <KeyboardAwareScreen testID="k" behavior="none" footer={<span>Alt</span>}>
        <span>İçerik</span>
      </KeyboardAwareScreen>,
    );
    expect(screen.getByText("Alt")).toBeTruthy();
  });
});
