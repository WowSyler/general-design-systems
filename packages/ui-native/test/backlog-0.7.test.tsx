/**
 * 0.7 — Dolap native istekleri (docs/backlog-0.6.md "Sonraki sürüm adayları"). Hepsi isteğe bağlı;
 * tek görsel düzeltme: pasif (`disabled`) Chip artık soluk.
 *
 *  Chip: `trailing` (ayrı, basılabilir son öğe), `size="sm"`, disabled soluklaştırma,
 *        `role="radio"` + `announceSelected` (native'de accessibilityState.selected).
 *  Screen / KeyboardAwareScreen: `scrollRef`, `scrollViewProps.style`, `contentProps`,
 *        `edges` ile güvenli alan kenarlarını kapatma (scroll={false} kipinde yalnız açıkça verilince).
 */
import * as React from "react";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Platform, Pressable, ScrollView, Text } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import { Chip, KeyboardAwareScreen, Screen } from "../src/index";
import { selectedState } from "../src/internal/a11y";
import { renderWithTheme } from "./utils";

const INSETS = { top: 30, bottom: 20, left: 0, right: 0 };

function WithInsets({ children }: { children: React.ReactNode }) {
  return <SafeAreaInsetsContext.Provider value={INSETS}>{children}</SafeAreaInsetsContext.Provider>;
}

/** Yüzey (hap) öğesi: metnin bir üst kabı. */
const surfaceOf = (text: string) => screen.getByText(text).parentElement!;

describe("Chip varsayılanı değişmedi", () => {
  it("trailing / size / disabled yokken: 32 pt hap, 14 pt metin, opaklık yok, tek basılabilir öğe", () => {
    renderWithTheme(<Chip testID="c" label="Elbise" onPress={() => {}} />);
    const s = surfaceOf("Elbise");
    expect(s.style.minHeight === "" ? getComputedStyle(s).minHeight : s.style.minHeight).toBe("32px");
    expect(screen.getByText("Elbise").style.fontSize).toBe("14px");
    expect(s.style.opacity).toBe("");
    // Kök basılabilir öğe testID'yi taşır ve yüzeyin doğrudan üstüdür.
    expect(s.parentElement).toBe(screen.getByTestId("c"));
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});

describe("Chip size", () => {
  it('size="sm": 12 pt metin, 28 pt hap; dokunma kutusu yine ≥ 44', () => {
    renderWithTheme(<Chip testID="c" size="sm" label="S" onPress={() => {}} />);
    expect(screen.getByText("S").style.fontSize).toBe("12px");
    expect(getComputedStyle(surfaceOf("S")).minHeight).toBe("28px");
    const box = getComputedStyle(screen.getByTestId("c"));
    expect(box.minHeight).toBe("44px");
    expect(box.minWidth).toBe("44px");
  });
});

describe("Chip disabled", () => {
  it("disabled: hap yüzeyi opacity.disabled (0.5) ile soluk; aria-disabled; onPress çağrılmaz", () => {
    const onPress = vi.fn();
    renderWithTheme(<Chip label="Ceket" disabled onPress={onPress} />);
    expect(surfaceOf("Ceket").style.opacity).toBe("0.5");
    const b = screen.getByRole("button", { name: "Ceket" });
    expect(b.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(b);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("Chip trailing", () => {
  function RemovableChip({ onPress, onRemove }: { onPress?: () => void; onRemove: () => void }) {
    return (
      <Chip
        testID="c"
        label="Vintage"
        onPress={onPress}
        trailing={
          <Pressable
            role="button"
            aria-label="Vintage etiketini kaldır"
            onPress={onRemove}
            testID="remove"
            style={{ minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" }}
          >
            <Text>×</Text>
          </Pressable>
        }
      />
    );
  }

  it("son öğe ana basılabilir alanın İÇİNDE değil (ayrı ad, ayrı işleyici)", () => {
    const onPress = vi.fn();
    const onRemove = vi.fn();
    renderWithTheme(<RemovableChip onPress={onPress} onRemove={onRemove} />);
    const main = screen.getByRole("button", { name: "Vintage" });
    const remove = screen.getByRole("button", { name: "Vintage etiketini kaldır" });
    expect(main.contains(remove)).toBe(false);
    fireEvent.click(remove);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
    fireEvent.click(main);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("dokunma: ana alan ve dış satır ≥ 44; hap zemini işaretçi olayı almayan arka katman", () => {
    renderWithTheme(<RemovableChip onPress={() => {}} onRemove={() => {}} />);
    const main = screen.getByRole("button", { name: "Vintage" });
    expect(getComputedStyle(main).minHeight).toBe("44px");
    expect(getComputedStyle(main).minWidth).toBe("44px");
    const row = main.parentElement!;
    expect(getComputedStyle(row).minHeight).toBe("44px");
    expect(getComputedStyle(row).flexDirection).toBe("row");
    const layer = row.firstElementChild as HTMLElement;
    expect(layer).not.toBe(main);
    expect(getComputedStyle(layer).position).toBe("absolute");
    expect(getComputedStyle(layer).pointerEvents).toBe("none");
    expect(getComputedStyle(layer.firstElementChild as HTMLElement).minHeight).toBe("32px");
  });

  it("basılamayan çip (onPress yok) + kaldırma düğmesi: tek düğme kaldırma düğmesidir", () => {
    renderWithTheme(<RemovableChip onRemove={() => {}} />);
    expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual([
      "Vintage etiketini kaldır",
    ]);
    expect(screen.getByLabelText("Vintage")).toBeTruthy();
  });

  it("trailing + disabled: satır soluk; aria-label önceliği korunur", () => {
    renderWithTheme(
      <Chip
        label="Vintage"
        aria-label="Vintage filtresi"
        disabled
        onPress={() => {}}
        trailing={<Text>×</Text>}
      />,
    );
    const main = screen.getByLabelText("Vintage filtresi");
    expect(main.parentElement!.style.opacity).toBe("0.5");
  });
});

describe("Chip announceSelected (radio)", () => {
  it("web: aria-checked korunur, radio rolünde geçersiz aria-selected eklenmez", () => {
    renderWithTheme(<Chip label="M" role="radio" selected announceSelected onPress={() => {}} />);
    const r = screen.getByRole("radio", { name: "M" });
    expect(r.getAttribute("aria-checked")).toBe("true");
    expect(r.getAttribute("aria-selected")).toBeNull();
  });

  it("native: selectedState → accessibilityState.selected (web'de boş)", () => {
    expect(selectedState(true)).toEqual({});
    const original = Platform.OS;
    try {
      (Platform as { OS: string }).OS = "ios";
      expect(selectedState(true)).toEqual({ accessibilityState: { selected: true } });
      expect(selectedState(false)).toEqual({ accessibilityState: { selected: false } });
      expect(selectedState(undefined)).toEqual({});
    } finally {
      (Platform as { OS: string }).OS = original;
    }
  });
});

describe("Screen 0.7", () => {
  it("scrollRef ScrollView örneğini verir (scrollTo çağrılabilir)", () => {
    const ref = React.createRef<React.ComponentRef<typeof ScrollView>>();
    renderWithTheme(
      <Screen scroll scrollRef={ref}>
        <Text>İçerik</Text>
      </Screen>,
    );
    expect(ref.current).not.toBeNull();
    expect(typeof ref.current!.scrollTo).toBe("function");
  });

  it("scrollViewProps.style ScrollView'a uygulanır; contentProps iç View'a gider", () => {
    const r1 = renderWithTheme(
      <Screen scroll scrollViewProps={{ style: { backgroundColor: "rgb(1, 2, 3)" }, testID: "sv" }}>
        <Text>A</Text>
      </Screen>,
    );
    expect(getComputedStyle(screen.getByTestId("sv")).backgroundColor).toBe("rgb(1, 2, 3)");
    r1.unmount();
    const onLayout = vi.fn();
    renderWithTheme(
      <Screen contentProps={{ testID: "content", onLayout }}>
        <Text>B</Text>
      </Screen>,
    );
    expect(screen.getByText("B").parentElement).toBe(screen.getByTestId("content"));
  });

  it("edges: varsayılan üst + alt güvenli alan; [\"bottom\"] üstü, [] ikisini de kapatır", () => {
    const pad = (edges?: ("top" | "bottom")[]) => {
      const r = renderWithTheme(
        <WithInsets>
          <Screen testID="s" {...(edges ? { edges } : {})}>
            <Text>X</Text>
          </Screen>
        </WithInsets>,
      );
      const s = getComputedStyle(screen.getByTestId("s"));
      const out = [s.paddingTop, s.paddingBottom];
      r.unmount();
      return out;
    };
    expect(pad()).toEqual(["30px", "20px"]);
    expect(pad(["bottom"])).toEqual(["0px", "20px"]);
    expect(pad([])).toEqual(["0px", "0px"]);
  });
});

describe("KeyboardAwareScreen 0.7", () => {
  it("scroll kipinde scrollRef ve edges Screen'e iletilir", () => {
    const ref = React.createRef<React.ComponentRef<typeof ScrollView>>();
    renderWithTheme(
      <WithInsets>
        <KeyboardAwareScreen testID="k" scrollRef={ref} edges={["bottom"]}>
          <Text>Form</Text>
        </KeyboardAwareScreen>
      </WithInsets>,
    );
    expect(typeof ref.current?.scrollTo).toBe("function");
    // KeyboardAvoidingView > Screen kökü
    const screenRoot = screen.getByTestId("k").firstElementChild as HTMLElement;
    expect(getComputedStyle(screenRoot).paddingTop).toBe("0px");
    expect(getComputedStyle(screenRoot).paddingBottom).toBe("20px");
  });

  it("scroll={false}: edges verilmezse güvenli alan yok (önceki gibi); verilince yalnız seçilen kenarlar", () => {
    const r1 = renderWithTheme(
      <WithInsets>
        <KeyboardAwareScreen testID="k" scroll={false}>
          <Text>İçerik</Text>
        </KeyboardAwareScreen>
      </WithInsets>,
    );
    let s = getComputedStyle(screen.getByTestId("k"));
    expect([s.paddingTop || "0px", s.paddingBottom || "0px"]).toEqual(["0px", "0px"]);
    expect(screen.getByText("İçerik").parentElement).toBe(screen.getByTestId("k"));
    r1.unmount();
    renderWithTheme(
      <WithInsets>
        <KeyboardAwareScreen testID="k" scroll={false} edges={["bottom"]} footer={<Text>Alt</Text>}>
          <Text>İçerik</Text>
        </KeyboardAwareScreen>
      </WithInsets>,
    );
    s = getComputedStyle(screen.getByTestId("k"));
    expect(s.paddingTop).toBe("0px");
    expect(s.paddingBottom).toBe("20px");
    expect(screen.getByText("Alt")).toBeTruthy();
  });

  it("scroll={false} + padded: contentProps iç View'a gider", () => {
    renderWithTheme(
      <KeyboardAwareScreen scroll={false} padded contentProps={{ testID: "inner" }}>
        <Text>İçerik</Text>
      </KeyboardAwareScreen>,
    );
    expect(screen.getByText("İçerik").parentElement).toBe(screen.getByTestId("inner"));
  });
});
