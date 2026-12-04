import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  ChoiceCardGroup,
  QuantityStepper,
  SegmentedControl,
  useControllableState,
} from "../src";

describe("useControllableState", () => {
  it("kontrolsüz: defaultValue ile başlar, iç durumu günceller ve callback çağırır", () => {
    const onValueChange = vi.fn();
    const { result } = renderHook(() =>
      useControllableState({ defaultValue: 1, onValueChange }),
    );
    expect(result.current[0]).toBe(1);
    act(() => result.current[1](2));
    expect(result.current[0]).toBe(2);
    expect(onValueChange).toHaveBeenCalledWith(2);
    act(() => result.current[1]((prev) => prev + 1));
    expect(result.current[0]).toBe(3);
    expect(onValueChange).toHaveBeenLastCalledWith(3);
  });

  it("kontrollü: value'yu yansıtır, iç durum tutmaz ama callback çağırır", () => {
    const onValueChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ value }: { value: number }) =>
        useControllableState({ value, defaultValue: 0, onValueChange }),
      { initialProps: { value: 5 } },
    );
    expect(result.current[0]).toBe(5);
    act(() => result.current[1](6));
    expect(onValueChange).toHaveBeenCalledWith(6);
    // Ebeveyn value'yu güncellemedikçe değer değişmez.
    expect(result.current[0]).toBe(5);
    rerender({ value: 6 });
    expect(result.current[0]).toBe(6);
  });

  it("değer değişmediğinde callback çağırmaz", () => {
    const onValueChange = vi.fn();
    const { result } = renderHook(() =>
      useControllableState({ defaultValue: "a", onValueChange }),
    );
    act(() => result.current[1]("a"));
    expect(onValueChange).not.toHaveBeenCalled();

    const controlled = renderHook(() =>
      useControllableState({ value: "x", defaultValue: "a", onValueChange }),
    );
    act(() => controlled.result.current[1]("x"));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("SegmentedControl", () => {
  const options = [
    { value: "ay", label: "Ay" },
    { value: "ceyrek", label: "Çeyrek" },
    { value: "yil", label: "Yıl" },
  ];

  it("kontrolsüz defaultValue ile çalışır ve tıklamada seçimi günceller", async () => {
    const onValueChange = vi.fn();
    render(
      <SegmentedControl options={options} defaultValue="ceyrek" onValueChange={onValueChange} />,
    );
    expect(screen.getByRole("radiogroup", { name: "Segmentli seçim" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Çeyrek" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("radio", { name: "Yıl" }));
    expect(screen.getByRole("radio", { name: "Yıl" })).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenCalledWith("yil");
  });

  it("ok tuşlarıyla seçimi taşır", async () => {
    render(<SegmentedControl options={options} defaultValue="ay" aria-label="Dönem" />);
    const ay = screen.getByRole("radio", { name: "Ay" });
    ay.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Çeyrek" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Çeyrek" })).toHaveFocus();
  });
});

describe("QuantityStepper", () => {
  it("kontrolsüz defaultValue ile artar/azalır", async () => {
    const onValueChange = vi.fn();
    render(<QuantityStepper defaultValue={2} max={3} onValueChange={onValueChange} />);
    expect(screen.getByText("2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Artır" }));
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole("button", { name: "Artır" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Azalt" }));
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("defaultValue verilmezse min ile başlar", () => {
    render(<QuantityStepper min={1} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Azalt" })).toBeDisabled();
  });
});

describe("ChoiceCardGroup klavye (radio group deseni)", () => {
  const options = [
    { value: "a", title: "Akne" },
    { value: "b", title: "Bariyer", disabled: true },
    { value: "c", title: "Cilt tonu" },
    { value: "d", title: "Derinlik" },
  ];

  it("roving tabindex: yalnızca seçili (yoksa ilk) öğe tab ile odaklanır", () => {
    const { rerender } = render(<ChoiceCardGroup options={options} label="Hedef" />);
    const radios = screen.getAllByRole("radio");
    expect(radios.map((r) => r.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1"]);
    rerender(<ChoiceCardGroup options={options} label="Hedef" value="c" />);
    expect(screen.getAllByRole("radio").map((r) => r.getAttribute("tabindex"))).toEqual([
      "-1",
      "-1",
      "0",
      "-1",
    ]);
  });

  it("ok tuşları devre dışıyı atlayarak taşır ve seçer; Home/End uçlara gider", async () => {
    const onValueChange = vi.fn();
    render(
      <ChoiceCardGroup
        options={options}
        label="Hedef"
        defaultValue="a"
        onValueChange={onValueChange}
      />,
    );
    const radio = (name: string) => screen.getByRole("radio", { name: new RegExp(name) });
    radio("Akne").focus();

    await userEvent.keyboard("{ArrowRight}");
    expect(radio("Cilt tonu")).toHaveFocus();
    expect(radio("Cilt tonu")).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("c");

    await userEvent.keyboard("{ArrowDown}");
    expect(radio("Derinlik")).toHaveAttribute("aria-checked", "true");

    // Sondan başa döner.
    await userEvent.keyboard("{ArrowRight}");
    expect(radio("Akne")).toHaveAttribute("aria-checked", "true");

    await userEvent.keyboard("{End}");
    expect(radio("Derinlik")).toHaveFocus();
    await userEvent.keyboard("{Home}");
    expect(radio("Akne")).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}");
    expect(radio("Derinlik")).toHaveAttribute("aria-checked", "true");
  });

  it("RTL'de Sol/Sağ ok tuşları yer değiştirir", async () => {
    // jsdom `direction` kalıtımını hesaplamaz; computed style'ı RTL olarak taklit et.
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
      const style = real(el, pseudo);
      return new Proxy(style, {
        get: (target, prop) =>
          prop === "direction" ? "rtl" : Reflect.get(target, prop, target),
      });
    });
    render(<ChoiceCardGroup options={options} label="Hedef" defaultValue="a" />);
    const radio = (name: string) => screen.getByRole("radio", { name: new RegExp(name) });
    radio("Akne").focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(radio("Cilt tonu")).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{ArrowRight}");
    expect(radio("Akne")).toHaveAttribute("aria-checked", "true");
  });
});
