/**
 * CommandEmpty metni listbox'ın içinde durmaz: listbox yalnız option/group taşıyabilir
 * (axe `aria-required-children`). Kullanım aynı: CommandEmpty yine CommandList'in çocuğu yazılır.
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { describe, expect, it } from "vitest";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../src";

function Palette({ emptyRef }: { emptyRef?: React.Ref<HTMLDivElement> }) {
  return (
    <Command label="Araçlar">
      <CommandInput aria-label="Ara" />
      <CommandList label="Sonuçlar">
        <CommandEmpty ref={emptyRef} data-testid="empty" className="p-4">
          Sonuç yok
        </CommandEmpty>
        <CommandGroup heading="Metin">
          <CommandItem>Sırala</CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

describe("CommandEmpty", () => {
  it("sonuç yokken metin listbox'ın dışında, axe temiz", async () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<Palette emptyRef={ref} />);
    expect(screen.queryByText("Sonuç yok")).toBeNull();

    await userEvent.type(screen.getByRole("combobox"), "zzz");
    const empty = screen.getByText("Sonuç yok");
    expect(screen.getByRole("listbox")).not.toContainElement(empty);
    expect(empty).toBe(ref.current);
    expect(empty).toHaveAttribute("data-testid", "empty");
    expect(empty).toHaveClass("p-4");
    const { violations } = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    expect(violations.map((v) => v.id)).toEqual([]);
  });

  it("sonuç gelince kaybolur", async () => {
    render(<Palette />);
    const input = screen.getByRole("combobox");
    await userEvent.type(input, "zzz");
    expect(screen.getByText("Sonuç yok")).toBeInTheDocument();
    await userEvent.clear(input);
    expect(screen.queryByText("Sonuç yok")).toBeNull();
    expect(screen.getByRole("option", { name: "Sırala" })).toBeInTheDocument();
  });

  it("CommandList dışında yerinde çizilir", async () => {
    render(
      <Command label="Araçlar">
        <CommandInput aria-label="Ara" />
        <div data-testid="own">
          <CommandEmpty>Sonuç yok</CommandEmpty>
        </div>
        <CommandList>
          <CommandItem>Sırala</CommandItem>
        </CommandList>
      </Command>,
    );
    await userEvent.type(screen.getByRole("combobox"), "zzz");
    expect(screen.getByTestId("own")).toContainElement(screen.getByText("Sonuç yok"));
  });
});
