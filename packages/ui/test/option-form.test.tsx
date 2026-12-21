import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { DsLocaleProvider, OptionField, OptionForm, type OptionFieldSpec, type OptionFormProps } from "../src";

const labels = { more: "More options", less: "Fewer options", legend: "Options", increment: "Increase", decrement: "Decrease" };

const fields: OptionFieldSpec[] = [
  {
    name: "order",
    type: "enum",
    label: "Order",
    description: "Sort direction",
    choices: [
      { value: "asc", label: "Ascending" },
      { value: "desc", label: "Descending" },
    ],
  },
  { name: "caseSensitive", type: "boolean", label: "Case sensitive", description: "Treat A and a as different" },
  { name: "limit", type: "number", label: "Limit", description: "Max lines", min: 1, max: 10 },
  { name: "prefix", type: "string", label: "Ignore prefix", description: "Skipped before comparing", maxLength: 20, placeholder: "#" },
  {
    name: "locale",
    type: "enum",
    label: "Locale",
    choices: [
      { value: "en", label: "English" },
      { value: "tr", label: "Turkish" },
      { value: "de", label: "German" },
      { value: "fr", label: "French" },
    ],
  },
  { name: "notes", type: "string", label: "Notes", maxLength: 200, multiline: true },
  { name: "max", type: "number", label: "Max results", min: 0, max: 100, nullable: true, nullLabel: "Unlimited" },
];

const initial: Record<string, unknown> = {
  order: "asc",
  caseSensitive: false,
  limit: 5,
  prefix: "",
  locale: "en",
  notes: "",
  max: 10,
};

function Harness({
  onValueChange,
  start = initial,
  ...rest
}: Partial<OptionFormProps> & { start?: Record<string, unknown> }) {
  const [values, setValues] = React.useState(start);
  return (
    <OptionForm
      fields={fields}
      value={values}
      labels={labels}
      idPrefix="lf"
      {...rest}
      onValueChange={(next, changed) => {
        setValues(next);
        onValueChange?.(next, changed);
      }}
    />
  );
}

describe("OptionForm", () => {
  it("her tip doğru kontrolle render olur ve etiketlere bağlıdır", () => {
    render(<Harness />);
    // SegmentedControl (API sözleşmesi v2): radiogroup + radio, roving tabindex
    const order = screen.getByRole("radiogroup", { name: "Order" });
    expect(within(order).getByRole("radio", { name: "Ascending" })).toHaveAttribute("aria-checked", "true");
    expect(order).toHaveAccessibleDescription("Sort direction");
    expect(screen.getByRole("switch", { name: "Case sensitive" })).toHaveAccessibleDescription(
      "Treat A and a as different",
    );
    expect(screen.getByRole("spinbutton", { name: "Limit" })).toHaveAccessibleDescription("Max lines");
    const prefix = screen.getByRole("textbox", { name: "Ignore prefix" });
    expect(prefix.tagName).toBe("INPUT");
    expect(prefix).toHaveAttribute("maxlength", "20");
    expect(prefix).toHaveAccessibleDescription("Skipped before comparing");
    expect(screen.getByRole("combobox", { name: "Locale" })).toHaveTextContent("English");
    expect(screen.getByRole("textbox", { name: "Notes" }).tagName).toBe("TEXTAREA");
    expect(screen.getByRole("switch", { name: "Unlimited" })).toBeInTheDocument();
    // Kap: fieldset + sr-only legend
    expect(screen.getByRole("group", { name: "Options" }).tagName).toBe("FIELDSET");
    // Türkçe sabit ad kalmamalı
    expect(screen.queryByRole("radiogroup", { name: "Segmentli seçim" })).toBeNull();
    expect(order).not.toHaveAttribute("aria-label");
  });

  it("control: segmented/select zorlanabilir; auto ≤ 3 seçenekte segmented", () => {
    const three: OptionFieldSpec = {
      name: "t",
      type: "enum",
      label: "Three",
      choices: [
        { value: "a", label: "A" },
        { value: "b", label: "B" },
        { value: "c", label: "C" },
      ],
    };
    const { rerender } = render(
      <OptionForm fields={[three]} value={{ t: "a" }} onValueChange={() => {}} labels={labels} idPrefix="x" />,
    );
    expect(screen.getByRole("radiogroup", { name: "Three" })).toBeInTheDocument();
    rerender(
      <OptionForm
        fields={[{ ...three, control: "select" }]}
        value={{ t: "a" }}
        onValueChange={() => {}}
        labels={labels}
        idPrefix="x"
      />,
    );
    expect(screen.getByRole("combobox", { name: "Three" })).toBeInTheDocument();
  });

  it("değişince onValueChange({ ...value, [name]: v }, name) çağrılır", async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<Harness onValueChange={spy} />);

    await user.click(screen.getByRole("radio", { name: "Descending" }));
    expect(spy).toHaveBeenLastCalledWith({ ...initial, order: "desc" }, "order");

    await user.click(screen.getByRole("switch", { name: "Case sensitive" }));
    expect(spy).toHaveBeenLastCalledWith({ ...initial, order: "desc", caseSensitive: true }, "caseSensitive");

    await user.type(screen.getByRole("textbox", { name: "Ignore prefix" }), "#");
    expect(spy).toHaveBeenLastCalledWith(
      { ...initial, order: "desc", caseSensitive: true, prefix: "#" },
      "prefix",
    );

    await user.click(screen.getByRole("combobox", { name: "Locale" }));
    await user.click(await screen.findByRole("option", { name: "German" }));
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ locale: "de" }), "locale");

    await user.type(screen.getByRole("textbox", { name: "Notes" }), "x");
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ notes: "x" }), "notes");
  });

  it("number artır/azalt düğmeleri labels.increment/decrement adını taşır; max üstüne çıkmaz", async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<Harness onValueChange={spy} start={{ ...initial, limit: 9 }} />);
    const limit = screen.getByRole("spinbutton", { name: "Limit" });
    const group = limit.parentElement!;
    expect(within(group).queryByRole("button", { name: "Artır" })).toBeNull();
    expect(within(group).queryByRole("button", { name: "Azalt" })).toBeNull();
    const inc = within(group).getByRole("button", { name: "Increase" });
    await user.click(inc);
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 10 }), "limit");
    expect(inc).toBeDisabled();
    await user.click(within(group).getByRole("button", { name: "Decrease" }));
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 9 }), "limit");

    // Yazılan değer de max'a kırpılır (blur beklenmez)
    await user.clear(limit);
    await user.type(limit, "99");
    for (const [next] of spy.mock.calls) {
      const v = (next as Record<string, unknown>).limit;
      if (typeof v === "number") expect(v).toBeLessThanOrEqual(10);
    }
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ limit: 10 }), "limit");
  });

  it("yazarken min'e kırpılmaz: min 10 iken '50' yazmak önce 10 yaymaz", async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    const lenFields: OptionFieldSpec[] = [{ name: "len", type: "number", label: "Length", min: 10, max: 100 }];
    render(<Harness fields={lenFields} start={{ len: 20 }} onValueChange={spy} />);
    const len = screen.getByRole("spinbutton", { name: "Length" });
    await user.clear(len);
    await user.type(len, "50");
    const emitted = spy.mock.calls.map(([next]) => (next as Record<string, unknown>).len);
    expect(emitted).not.toContain(10);
    expect(emitted).toEqual([50]);
    expect(spy).toHaveBeenLastCalledWith({ len: 50 }, "len");
  });

  it("min altı yazılıp alandan çıkılınca min'e kırpılır; min altı değer hiç yayılmaz", async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    const lenFields: OptionFieldSpec[] = [{ name: "len", type: "number", label: "Length", min: 10, max: 100 }];
    render(<Harness fields={lenFields} start={{ len: 20 }} onValueChange={spy} />);
    const len = screen.getByRole("spinbutton", { name: "Length" });
    await user.clear(len);
    await user.type(len, "5");
    expect(spy).not.toHaveBeenCalled();
    await user.tab();
    expect(spy).toHaveBeenLastCalledWith({ len: 10 }, "len");
    for (const [next] of spy.mock.calls) {
      expect((next as Record<string, unknown>).len).toBeGreaterThanOrEqual(10);
    }
    expect(len).toHaveValue("10");
  });

  it("locale NumberField biçimine iletilir", () => {
    const numFields: OptionFieldSpec[] = [
      { name: "amount", type: "number", label: "Amount", min: 0, max: 100000, step: 0.5 },
    ];
    const { unmount } = render(<Harness fields={numFields} start={{ amount: 1234.5 }} locale="en-US" />);
    expect(screen.getByRole("spinbutton", { name: "Amount" })).toHaveValue("1,234.5");
    unmount();
    render(
      <OptionField
        spec={numFields[0]!}
        value={1234.5}
        onValueChange={() => {}}
        idPrefix="of"
        labels={{ increment: "+", decrement: "-" }}
        locale="de-DE"
      />
    );
    expect(screen.getByRole("spinbutton", { name: "Amount" })).toHaveValue("1.234,5");
  });

  it("nullable 'Sınırsız' switch'i açıklamaya aria-describedby ile bağlıdır", () => {
    const nf: OptionFieldSpec[] = [
      {
        name: "cap",
        type: "number",
        label: "Cap",
        description: "Upper bound",
        min: 0,
        max: 10,
        nullable: true,
        nullLabel: "No cap",
      },
    ];
    render(<Harness fields={nf} start={{ cap: 3 }} />);
    expect(screen.getByRole("switch", { name: "No cap" })).toHaveAccessibleDescription("Upper bound");
    expect(screen.getByRole("spinbutton", { name: "Cap" })).toHaveAccessibleDescription("Upper bound");
  });

  it("nullable switch değeri null yapar ve kapatınca son sayıya döner", async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<Harness onValueChange={spy} />);
    const unlimited = screen.getByRole("switch", { name: "Unlimited" });
    expect(unlimited).toHaveAttribute("aria-checked", "false");
    await user.click(unlimited);
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ max: null }), "max");
    expect(screen.getByRole("spinbutton", { name: "Max results" })).toBeDisabled();
    await user.click(unlimited);
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ max: 10 }), "max");
    expect(screen.getByRole("spinbutton", { name: "Max results" })).toBeEnabled();
  });

  it("primaryCount=2 iken 3. alan gizli; 'Daha fazla' ile görünür ve aria-expanded=true", async () => {
    const user = userEvent.setup();
    render(<Harness primaryCount={2} />);
    expect(screen.getByRole("radiogroup", { name: "Order" })).toBeVisible();
    expect(screen.getByRole("switch", { name: "Case sensitive" })).toBeVisible();
    expect(screen.queryByRole("spinbutton", { name: "Limit" })).toBeNull();
    expect(screen.getByRole("spinbutton", { name: "Limit", hidden: true })).not.toBeVisible();
    const more = screen.getByRole("button", { name: "More options" });
    expect(more).toHaveAttribute("aria-expanded", "false");
    expect(more).toHaveAttribute("aria-controls");
    await user.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    expect(more).toHaveAccessibleName("Fewer options");
    const limit = screen.getByRole("spinbutton", { name: "Limit" });
    expect(limit).toBeVisible();
    expect(document.getElementById(more.getAttribute("aria-controls")!)).toContainElement(limit);
  });

  it("primaryCount verilmezse ya da tüm alanları kapsıyorsa düğme yok", () => {
    const { rerender } = render(<Harness />);
    expect(screen.queryByRole("button", { name: "More options" })).toBeNull();
    rerender(<Harness primaryCount={fields.length} />);
    expect(screen.queryByRole("button", { name: "More options" })).toBeNull();
  });

  it("ref kök div'e, OptionField ref'i alan kabına gider", () => {
    const formRef = React.createRef<HTMLDivElement>();
    const fieldRef = React.createRef<HTMLDivElement>();
    render(
      <>
        <OptionForm ref={formRef} fields={[]} value={{}} onValueChange={() => {}} labels={labels} idPrefix="r" data-testid="root" />
        <OptionField
          ref={fieldRef}
          spec={{ name: "b", type: "boolean", label: "B" }}
          value={true}
          onValueChange={() => {}}
          idPrefix="r2"
          labels={{ increment: "+", decrement: "-" }}
        />
      </>,
    );
    expect(formRef.current).toBe(screen.getByTestId("root"));
    expect(fieldRef.current).toBeInstanceOf(HTMLDivElement);
    expect(OptionForm.displayName).toBe("OptionForm");
    expect(OptionField.displayName).toBe("OptionField");
  });

  it("tip düzeyi: alan kısıtları zorunlu; labels isteğe bağlı (sözlük)", () => {
    const ok: OptionFieldSpec = { name: "n", type: "number", label: "N", min: 0, max: 1, nullable: true, nullLabel: "∞" };
    // @ts-expect-error nullable iken nullLabel zorunlu
    const noNullLabel: OptionFieldSpec = { name: "n", type: "number", label: "N", min: 0, max: 1, nullable: true };
    // @ts-expect-error nullable değilken nullLabel verilemez
    const strayNullLabel: OptionFieldSpec = { name: "n", type: "number", label: "N", min: 0, max: 1, nullLabel: "∞" };
    // @ts-expect-error string için maxLength zorunlu
    const noMax: OptionFieldSpec = { name: "s", type: "string", label: "S" };
    const noLabels = <OptionForm fields={[]} value={{}} onValueChange={() => {}} idPrefix="t" />;
    const partial = <OptionForm fields={[]} value={{}} onValueChange={() => {}} idPrefix="t" labels={{ more: "m", less: "l", legend: "g" }} />;
    expect([ok, noNullLabel, strayNullLabel, noMax, noLabels, partial]).toHaveLength(6);
  });

  it("axe ihlali yok (kapalı ve açık)", async () => {
    const user = userEvent.setup();
    render(<Harness primaryCount={2} />);
    await act(async () => {});
    let res = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(res.violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "More options" }));
    res = await axe.run(document.body, { rules: { region: { enabled: false } } });
    expect(res.violations).toEqual([]);
  });

  it("labels verilmezse sözlük (tr; en DsLocaleProvider ile) ve kontrolsüz defaultValue çalışır", async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    const { unmount } = render(
      <OptionForm fields={fields} defaultValue={initial} onValueChange={spy} primaryCount={2} idPrefix="d" />,
    );
    expect(screen.getByRole("group", { name: "Seçenekler" }).tagName).toBe("FIELDSET");
    expect(screen.getByRole("button", { name: "Daha fazla seçenek" })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Descending" }));
    expect(spy).toHaveBeenLastCalledWith({ ...initial, order: "desc" }, "order");
    expect(screen.getByRole("radio", { name: "Descending" })).toHaveAttribute("aria-checked", "true");
    unmount();
    render(
      <DsLocaleProvider locale="en">
        <OptionForm fields={fields} defaultValue={initial} primaryCount={2} idPrefix="e" />
      </DsLocaleProvider>,
    );
    expect(screen.getByRole("button", { name: "More options" })).toBeInTheDocument();
  });
});

describe("OptionForm sütunları", () => {
  it("ekran kırılımına değil kendi genişliğine bağlıdır", () => {
    const { container } = render(<Harness primaryCount={2} />);
    // Alan ızgaraları: fieldset'in doğrudan çocuğu ve "Daha fazla" içeriğinin doğrudan çocuğu.
    const grids = [...container.querySelectorAll("fieldset > .grid, fieldset > div > [id] > .grid")];
    expect(grids).toHaveLength(2);
    for (const grid of grids) {
      expect(grid.className).toContain("grid-cols-[repeat(auto-fill,");
      expect(grid.className).not.toMatch(/\b(sm|md|lg|xl):grid-cols-/);
    }
  });
});
