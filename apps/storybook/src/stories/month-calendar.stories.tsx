import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  Button,
  MonthCalendar,
  monthCalendarDragSource,
  type MonthCalendarEvent,
} from "@wowsyler/ds-ui";

const meta: Meta<typeof MonthCalendar> = {
  title: "Composites/MonthCalendar",
  component: MonthCalendar,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof MonthCalendar>;

const NOW = new Date(2026, 11, 7, 11, 20);
const d = (day: number, month = 11) => new Date(2026, month, day);

const randevular: MonthCalendarEvent[] = [
  { id: "a1", date: d(1), title: "09:00 Elif Şahin", tone: "success" },
  { id: "a2", date: d(3), title: "11:00 Merve Arslan", tone: "info" },
  { id: "a3", date: d(7), title: "09:00 Elif Şahin", tone: "success" },
  { id: "a4", date: d(7), title: "10:00 Merve Arslan", tone: "info" },
  { id: "a5", date: d(7), title: "11:00 Selin Koç", tone: "warning" },
  { id: "a6", date: d(7), title: "14:30 Deniz Aydın", tone: "info" },
  { id: "a7", date: d(7), title: "16:00 Ece Kurt", tone: "warning" },
  { id: "a8", date: d(10), title: "10:00 Buse Güneş · Gelin başı", tone: "primary" },
  { id: "a9", date: d(15), title: "13:00 İrem Tekin", tone: "info" },
  { id: "a10", date: d(18), title: "Personel toplantısı", tone: "neutral" },
  { id: "a11", date: d(24), title: "Yılbaşı kampanyası başlıyor", tone: "destructive" },
];

function GreetsideOrnegi() {
  const [secili, setSecili] = React.useState<Date | undefined>(d(7));
  return (
    <div className="space-y-2">
      <MonthCalendar
        events={randevular}
        value={secili}
        onValueChange={setSecili}
        now={NOW}
        maxEvents={3}
      />
      <p className="text-xs text-muted-foreground">
        Seçili gün: {secili ? secili.toLocaleDateString("tr-TR", { dateStyle: "full" }) : "—"}
      </p>
    </div>
  );
}

/** Greetside aylık görünüm: gün başına en çok 3 randevu, fazlası "+N daha"; mobilde noktalar. */
export const Randevular: Story = {
  render: () => <GreetsideOrnegi />,
};

interface Kombin {
  id: string;
  ad: string;
  parcalar: string;
}

const kombinler: Kombin[] = [
  { id: "k1", ad: "Ofis şıklığı", parcalar: "Lacivert blazer · Beyaz gömlek · Kumaş pantolon" },
  { id: "k2", ad: "Hafta sonu kahvesi", parcalar: "Bej triko · Mom jean · Beyaz sneaker" },
  { id: "k3", ad: "Akşam yemeği", parcalar: "Siyah saten elbise · Topuklu sandalet" },
  { id: "k4", ad: "Spor", parcalar: "Tayt · Sweatshirt · Koşu ayakkabısı" },
];

/** Dolap: kombini sürükleyip bir güne bırak (veya günü seçip "Seçili güne ata"). */
function DolapOrnegi() {
  const [atamalar, setAtamalar] = React.useState<MonthCalendarEvent[]>([
    { id: "x1", date: d(8), title: "Ofis şıklığı", tone: "primary" },
    { id: "x2", date: d(12), title: "Hafta sonu kahvesi", tone: "success" },
  ]);
  const [secili, setSecili] = React.useState<Date | undefined>(d(9));

  const ata = (gun: Date, kombinId: string) => {
    const k = kombinler.find((x) => x.id === kombinId);
    if (!k) return;
    setAtamalar((list) => [
      ...list,
      { id: `x${list.length + 1}`, date: gun, title: k.ad, tone: k.id === "k3" ? "warning" : "primary" },
    ]);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
      <ul className="flex flex-col gap-2" aria-label="Kombinlerim">
        {kombinler.map((k) => (
          <li
            key={k.id}
            {...monthCalendarDragSource(k.id)}
            className="cursor-grab rounded-lg border bg-card p-3 text-sm shadow-sm active:cursor-grabbing"
          >
            <p className="font-medium">{k.ad}</p>
            <p className="text-xs text-muted-foreground">{k.parcalar}</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-2"
              disabled={!secili}
              onClick={() => secili && ata(secili, k.id)}
            >
              Seçili güne ata
            </Button>
          </li>
        ))}
      </ul>
      <MonthCalendar
        aria-label="Kombin takvimi"
        events={atamalar}
        value={secili}
        onValueChange={setSecili}
        now={NOW}
        maxEvents={2}
        onDropItem={ata}
      />
    </div>
  );
}

export const DolapKombinAtama: Story = {
  render: () => <DolapOrnegi />,
};

/** `renderDay` ile özel gün hücresi (doluluk oranı). */
export const OzelGunHucresi: Story = {
  render: () => (
    <MonthCalendar
      now={NOW}
      defaultMonth={NOW}
      fixedWeeks
      isDateDisabled={(date) => date.getDay() === 0}
      renderDay={(date, { today, outside, disabled }) => {
        const doluluk = outside || disabled ? 0 : (date.getDate() * 37) % 100;
        return (
          <div className="flex h-full flex-col gap-1">
            <span className={today ? "font-semibold text-primary" : "text-xs"}>{date.getDate()}</span>
            {doluluk > 0 ? (
              <>
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${doluluk}%` }} />
                </span>
                <span className="text-2xs text-muted-foreground">%{doluluk} dolu</span>
              </>
            ) : null}
          </div>
        );
      }}
    />
  ),
};

/**
 * 0.7 — `timeZone` (IANA): etkinlik günleri ve "bugün" Tokyo saatine göre; `getDayLabel` hücre
 * adını özelleştirir (`context.dayKey` = `YYYY-MM-DD`).
 */
export const SaatDilimi: Story = {
  render: () => (
    <MonthCalendar
      now={NOW}
      timeZone="Asia/Tokyo"
      events={[
        // 7 Aralık 22:30 UTC → Tokyo'da 8 Aralık
        { id: "tz1", date: new Date(Date.UTC(2026, 11, 7, 22, 30)), title: "Canlı yayın", tone: "primary" },
        { id: "tz2", date: new Date(Date.UTC(2026, 11, 14, 3, 0)), title: "Tüm gün", dayKey: "2026-12-15" },
      ]}
      getDayLabel={(date, ctx) =>
        `${date.toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}, ${ctx.events.length} oluşum`
      }
    />
  ),
};
