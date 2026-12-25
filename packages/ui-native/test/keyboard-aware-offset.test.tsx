/**
 * KeyboardAwareScreen iOS payı (0.12): kabın pencere içindeki üst konumu ölçülür.
 *
 * react-native-web'in KeyboardAvoidingView'ı klavyeyi hesaba katmaz; burada RN 0.88.2 kaynağındaki hesap
 * (`_relativeKeyboardHeight`, "padding") birebir taklit edilir: kap kendi `onLayout` konumunu ÜST GÖRÜNÜME göre bilir.
 */
import { act, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import * as React from "react";
import { Keyboard, Platform, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KeyboardAwareScreen, type KeyboardAwareScreenProps } from "../src/components/KeyboardAwareScreen";
import { renderWithTheme } from "./utils";

type Layout = { x: number; y: number; width: number; height: number };
interface FakeProps {
  keyboardVerticalOffset?: number;
  behavior?: string;
  onLayout?: (e: { nativeEvent: { layout: Layout } }) => void;
  children?: React.ReactNode;
}

const kav = vi.hoisted(() => ({ current: null as null | { props: FakeProps; layout(l: Layout): void; overlap(screenY: number): number }, windowY: 0 }));

vi.mock("react-native", async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  const ReactModule = await import("react");
  class KeyboardAvoidingView extends ReactModule.Component<FakeProps> {
    frame: Layout | null = null;
    viewRef = { current: { measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => cb(0, kav.windowY, 390, 0) } };
    componentDidMount() {
      kav.current = this;
    }
    layout(layout: Layout) {
      this.frame = layout;
      this.props.onLayout?.({ nativeEvent: { layout } });
    }
    /** Klavye üst kenarı `screenY` iken kabın altına eklenen boşluk. */
    overlap(screenY: number) {
      if (!this.frame) return 0;
      return Math.max(this.frame.y + this.frame.height - (screenY - (this.props.keyboardVerticalOffset ?? 0)), 0);
    }
    render() {
      return this.props.children;
    }
  }
  return { ...original, KeyboardAvoidingView };
});

const listeners = new Map<string, () => void>();
const originalOS = Platform.OS;
const setOS = (os: string) => {
  (Platform as { OS: string }).OS = os;
};

beforeEach(() => {
  listeners.clear();
  vi.spyOn(Keyboard, "addListener").mockImplementation(((event: string, listener: () => void) => {
    listeners.set(event, listener);
    return { remove: () => listeners.delete(event) };
  }) as never);
});
afterEach(() => {
  setOS(originalOS);
  vi.restoreAllMocks();
});

function mount(props: Partial<KeyboardAwareScreenProps> = {}) {
  return renderWithTheme(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, bottom: 34, left: 0, right: 0 } }}>
      <KeyboardAwareScreen {...props}>
        <Text>Form</Text>
      </KeyboardAwareScreen>
    </SafeAreaProvider>,
  );
}
/** Ekran 844, klavye üst kenarı 508. Üst çubuk 100: kap 100–844 arasında, kendi üst görünümünde y = 0. */
const KEYBOARD_Y = 508;
function layoutUnderHeader(y = 0, windowY = 100, height = 744) {
  kav.windowY = windowY;
  act(() => kav.current!.layout({ x: 0, y, width: 390, height }));
}

describe.each([true, false])("iOS klavye payı (scroll=%s)", (scroll) => {
  beforeEach(() => setOS("ios"));

  it("üst çubuğun altındaki kapta örtüşmenin tamamı kapatılır", () => {
    mount({ scroll });
    layoutUnderHeader();
    // 844 − 508 = 336; eskiden 100 eksikti ve alttaki düğme klavyenin arkasında kalıyordu.
    expect(kav.current!.overlap(KEYBOARD_Y)).toBe(336);
    expect(screen.getByText("Form")).toBeInTheDocument();
  });

  it("kap üst görünümünde aşağıdaysa o pay iki kez sayılmaz", () => {
    mount({ scroll });
    layoutUnderHeader(40, 100);
    expect(kav.current!.props.keyboardVerticalOffset).toBe(60);
    expect(kav.current!.overlap(KEYBOARD_Y)).toBe(336);
  });

  it("döndürmede (boyut değişince) yeniden ölçer", () => {
    mount({ scroll });
    layoutUnderHeader();
    layoutUnderHeader(0, 32, 358);
    expect(kav.current!.props.keyboardVerticalOffset).toBe(32);
  });

  it("konum yerleşim olayı olmadan değiştiyse (modal açılışı) klavye açılmadan önce yeniden ölçer", () => {
    mount({ scroll });
    layoutUnderHeader(0, 0);
    expect(kav.current!.props.keyboardVerticalOffset).toBe(0);
    kav.windowY = 56;
    act(() => listeners.get("keyboardWillChangeFrame")!());
    expect(kav.current!.props.keyboardVerticalOffset).toBe(56);
  });

  it.each([0, 24])("açıkça verilen pay (%i) aynen kullanılır, ölçüm yapılmaz", (keyboardVerticalOffset) => {
    mount({ scroll, keyboardVerticalOffset });
    expect(kav.current!.props.onLayout).toBeUndefined();
    layoutUnderHeader();
    expect(kav.current!.props.keyboardVerticalOffset).toBe(keyboardVerticalOffset);
  });

  it("ölçülemeyen ya da negatif konumda pay 0 kalır", () => {
    mount({ scroll });
    layoutUnderHeader(0, Number.NaN);
    expect(kav.current!.props.keyboardVerticalOffset).toBe(0);
    layoutUnderHeader(0, -20);
    expect(kav.current!.props.keyboardVerticalOffset).toBe(0);
  });
});

describe.each(["android", "web"])("%s", (os) => {
  it.each([true, false])("ölçüm yok, pay 0 (scroll=%s)", (scroll) => {
    setOS(os);
    mount({ scroll });
    layoutUnderHeader();
    expect(kav.current!.props.onLayout).toBeUndefined();
    expect(kav.current!.props.keyboardVerticalOffset).toBe(0);
    expect(listeners.has("keyboardWillChangeFrame")).toBe(false);
  });
});

it("RN KeyboardAvoidingView'ın kök görünümü hâlâ `viewRef`'tedir (yoksa ölçüm sessizce 0'a düşer)", () => {
  const rn = dirname(createRequire(import.meta.url).resolve("react-native/package.json"));
  const source = readFileSync(join(rn, "Libraries/Components/Keyboard/KeyboardAvoidingView.js"), "utf8");
  expect(source).toContain("class KeyboardAvoidingView extends React.Component");
  expect(source).toContain("ref={this.viewRef}");
  expect(source).toContain("this.props.onLayout(event)");
});
