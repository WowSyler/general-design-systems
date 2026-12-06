/**
 * InspectRelease geri bildirimi (0.4.2):
 * (a) CardTitle başlık semantiği — `as` / `asChild`, varsayılan `div`.
 * (b) Skeleton — `motion-safe:` animasyon; etiketliyse role=status + aria-busy, değilse aria-hidden.
 * (c) Form kontrolleri — aria-invalid=true'da destructive çerçeve + odak halkası;
 *     açık prop listesi olan bileşenler aria-invalid'i gerçekten DOM'a iletir.
 */
import { render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it } from "vitest";

import {
  Card,
  CardHeader,
  CardTitle,
  Combobox,
  CurrencySelector,
  DatePicker,
  DateRangePicker,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  MonthYearPicker,
  MultiSelect,
  NumberField,
  PhoneInput,
  Select,
  SelectTrigger,
  SelectValue,
  Skeleton,
  SkeletonList,
  Textarea,
  TimePicker,
  TimezoneSelect,
} from "../src";
import { Form, FormControl, FormField, FormItem, FormLabel, useForm } from "../src/entries/form";

describe("(a) CardTitle başlık semantiği", () => {
  it("varsayılan olarak div render eder (geriye uyumlu)", () => {
    render(<CardTitle>Özet</CardTitle>);
    const el = screen.getByText("Özet");
    expect(el.tagName).toBe("DIV");
    expect(screen.queryByRole("heading")).toBeNull();
    expect(el).toHaveClass("font-semibold");
  });

  it('as="h3" ile seviye 3 başlık olur, className birleşir, ref iletilir', () => {
    const ref = React.createRef<HTMLHeadingElement>();
    render(
      <Card>
        <CardHeader>
          <CardTitle as="h3" ref={ref} className="text-lg">
            Aylık özet
          </CardTitle>
        </CardHeader>
      </Card>,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "Aylık özet" });
    expect(heading.tagName).toBe("H3");
    expect(heading).toHaveClass("font-semibold", "text-lg");
    expect(ref.current).toBe(heading);
    expect(heading).not.toHaveAttribute("as");
  });

  it("asChild tek çocuğu kök yapar ve as'tan önceliklidir", () => {
    render(
      <CardTitle asChild as="h4">
        <h2 data-testid="kok">Başlık</h2>
      </CardTitle>,
    );
    const el = screen.getByTestId("kok");
    expect(el.tagName).toBe("H2");
    expect(el).toHaveClass("font-semibold", "leading-none");
    expect(el).not.toHaveAttribute("aschild");
    expect(screen.getAllByRole("heading")).toHaveLength(1);
  });
});

describe("(b) Skeleton erişilebilirlik + hareket", () => {
  it("animasyon yalnızca motion-safe: altında", () => {
    const { container } = render(<Skeleton className="h-4" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveClass("motion-safe:animate-shimmer");
    expect(el).not.toHaveClass("animate-shimmer");
  });

  it("etiketsiz: dekoratif (aria-hidden), status değil", () => {
    const { container } = render(<Skeleton />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).not.toHaveAttribute("role");
    expect(el).not.toHaveAttribute("aria-busy");
  });

  it('aria-label ile role="status" + aria-busy="true", aria-hidden yok', () => {
    render(<Skeleton aria-label="Profil yükleniyor" />);
    const el = screen.getByRole("status", { name: "Profil yükleniyor" });
    expect(el).toHaveAttribute("aria-busy", "true");
    expect(el).not.toHaveAttribute("aria-hidden");
  });

  it("ref iletilir; açık role önceliklidir", () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(<Skeleton ref={ref} role="presentation" />);
    expect(ref.current).toBe(container.firstElementChild);
    expect(ref.current).toHaveAttribute("role", "presentation");
  });

  it("şablonlar: tek status kökü, iskeletler motion-safe", () => {
    const { container } = render(<SkeletonList count={2} label="Liste yükleniyor" />);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(container.querySelector(".animate-shimmer")).toBeNull();
    expect(container.querySelectorAll('[class*="motion-safe:animate-shimmer"]').length).toBeGreaterThan(0);
  });
});

const INVALID_BORDER = "aria-[invalid=true]:border-destructive";

describe("(c) form kontrolleri — aria-invalid görsel durumu", () => {
  it.each([
    ["Input", () => <Input aria-label="Ad" aria-invalid />],
    ["Textarea", () => <Textarea aria-label="Not" aria-invalid />],
  ])("%s: destructive çerçeve + odak halkası sınıfları", (_name, el) => {
    render(el());
    const control = screen.getByRole("textbox");
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveClass(
      INVALID_BORDER,
      "aria-[invalid=true]:focus-visible:border-destructive",
      "aria-[invalid=true]:focus-visible:ring-destructive/15",
    );
  });

  it("SelectTrigger: destructive çerçeve + odak halkası sınıfları", () => {
    render(
      <Select>
        <SelectTrigger aria-label="Ülke" aria-invalid>
          <SelectValue placeholder="Seçin" />
        </SelectTrigger>
      </Select>,
    );
    const trigger = screen.getByRole("combobox", { name: "Ülke" });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveClass(INVALID_BORDER, "aria-[invalid=true]:focus-visible:ring-destructive/15");
  });

  it("NumberField: aria-invalid iç input'a iletilir, kapsayıcı has-[] ile kızarır", () => {
    render(<NumberField aria-label="Tutar" aria-invalid />);
    const input = screen.getByRole("spinbutton", { name: "Tutar" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.parentElement).toHaveClass(
      "has-[[aria-invalid=true]]:border-destructive",
      "has-[[aria-invalid=true]]:focus-within:ring-destructive/15",
    );
  });

  it("InputOTP: yuvalar kapsayıcıdaki geçersiz input'u group-has ile izler", () => {
    const { container } = render(
      <InputOTP maxLength={2} aria-label="Kod" aria-invalid>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
        </InputOTPGroup>
      </InputOTP>,
    );
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true");
    expect(container.querySelector(".group\\/otp")).not.toBeNull();
    const slots = container.querySelectorAll('[class*="group-has-[[aria-invalid=true]]/otp:border-destructive"]');
    expect(slots).toHaveLength(2);
  });

  it.each([
    ["Combobox", () => <Combobox aria-label="Şehir" options={[{ value: "ist", label: "İstanbul" }]} aria-invalid />],
    ["DatePicker", () => <DatePicker aria-label="Tarih" aria-invalid />],
    ["DateRangePicker", () => <DateRangePicker aria-invalid />],
    ["TimezoneSelect", () => <TimezoneSelect aria-invalid />],
    ["CurrencySelector", () => <CurrencySelector aria-invalid />],
    ["MonthYearPicker", () => <MonthYearPicker aria-invalid />],
  ])("%s tetikleyicisi aria-invalid'i iletir ve destructive sınıfları taşır", (_name, el) => {
    const { container } = render(el());
    const trigger = container.querySelector("button")!;
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveClass(INVALID_BORDER, "aria-[invalid=true]:focus-visible:ring-destructive");
  });

  it("MultiSelect: kendi combobox tetikleyicisi aria-invalid'i iletir", () => {
    render(<MultiSelect aria-label="Etiketler" options={[{ value: "a", label: "A" }]} aria-invalid />);
    const trigger = screen.getByRole("combobox", { name: "Etiketler" });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveClass(INVALID_BORDER, "aria-[invalid=true]:focus-visible:ring-destructive");
  });

  it.each([
    ["PhoneInput", () => <PhoneInput numberAriaLabel="Telefon" aria-invalid />, "textbox"],
    ["TimePicker", () => <TimePicker aria-label="Saat" aria-invalid />, "combobox"],
  ] as const)("%s: iç alan aria-invalid alır, kapsayıcı has-[] ile kızarır", (_name, el, role) => {
    render(el());
    const inner = screen.getAllByRole(role)[0]!;
    expect(inner).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("group")).toHaveClass(
      "has-[[aria-invalid=true]]:border-destructive",
      "has-[[aria-invalid=true]]:focus-within:ring-destructive/15",
    );
  });

  it("FormControl'ün verdiği aria-invalid açık prop listeli bileşene (NumberField) ulaşır", () => {
    function Demo() {
      const form = useForm<{ amount: number | null }>({ defaultValues: { amount: null } });
      React.useEffect(() => {
        form.setError("amount", { message: "Zorunlu" });
      }, [form]);
      return (
        <Form {...form}>
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tutar</FormLabel>
                <FormControl>
                  <NumberField value={field.value} onValueChange={field.onChange} />
                </FormControl>
              </FormItem>
            )}
          />
        </Form>
      );
    }
    render(<Demo />);
    expect(screen.getByRole("spinbutton")).toHaveAttribute("aria-invalid", "true");
  });
});
