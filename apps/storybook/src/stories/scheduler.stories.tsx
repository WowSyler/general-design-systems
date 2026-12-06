import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  Scheduler,
  type ContextMenuEntry,
  type SchedulerEvent,
  type SchedulerEventChange,
  type SchedulerResource,
  type SchedulerSlotRange,
  type WeeklyHours,
} from "@wowsyler/ds-ui";

const meta: Meta<typeof Scheduler> = {
  title: "Composites/Scheduler",
  component: Scheduler,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof Scheduler>;

/** Sabit tarih: 7 Aralık 2026 Pazartesi, saat 11:20 (story'ler deterministik kalsın). */
const gun = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m);
const NOW = gun(7, 11, 20);

const salonSaatleri: WeeklyHours = {
  mon: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }] },
  tue: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }] },
  wed: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }] },
  thu: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }] },
  fri: { open: true, ranges: [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "20:00" }] },
  sat: { open: true, ranges: [{ start: "10:00", end: "17:00" }] },
  sun: { open: false, ranges: [] },
};

function Bas({ harf }: { harf: string }) {
  return (
    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-xs font-semibold text-primary-subtle-foreground">
      {harf}
    </span>
  );
}

const personel: SchedulerResource[] = [
  { id: "ayse", title: "Ayşe Yılmaz", description: "Kuaför", avatar: <Bas harf="AY" /> },
  { id: "mehmet", title: "Mehmet Demir", description: "Berber", avatar: <Bas harf="MD" /> },
  {
    id: "zeynep",
    title: "Zeynep Kaya",
    description: "Cilt bakımı",
    avatar: <Bas harf="ZK" />,
    businessHours: { ...salonSaatleri, mon: { open: true, ranges: [{ start: "12:00", end: "19:00" }] } },
  },
  { id: "can", title: "Can Öztürk", description: "Manikür", avatar: <Bas harf="CÖ" /> },
];

const randevular: SchedulerEvent[] = [
  { id: "r1", resourceId: "ayse", start: gun(7, 9), end: gun(7, 10), title: "Elif Şahin · Saç kesimi", status: "completed" },
  { id: "r2", resourceId: "ayse", start: gun(7, 10), end: gun(7, 12), title: "Merve Arslan · Saç boyama", status: "confirmed" },
  { id: "r3", resourceId: "ayse", start: gun(7, 11), end: gun(7, 11, 30), title: "Selin Koç · Fön", status: "pending" },
  { id: "r4", resourceId: "ayse", start: gun(7, 14, 30), end: gun(7, 16), title: "Deniz Aydın · Keratin", status: "confirmed" },
  { id: "r5", resourceId: "mehmet", start: gun(7, 9, 30), end: gun(7, 10), title: "Burak Yıldız · Sakal tıraşı", status: "completed" },
  { id: "r6", resourceId: "mehmet", start: gun(7, 10, 30), end: gun(7, 11, 15), title: "Emre Çelik · Saç + sakal", status: "noshow" },
  { id: "r7", resourceId: "mehmet", start: gun(7, 15), end: gun(7, 15, 45), title: "Kerem Aksoy · Saç kesimi", status: "confirmed" },
  { id: "r8", resourceId: "zeynep", start: gun(7, 12), end: gun(7, 13), title: "Gizem Polat · Cilt bakımı", status: "confirmed" },
  { id: "r9", resourceId: "zeynep", start: gun(7, 16), end: gun(7, 17, 30), title: "Ece Kurt · Hydrafacial", status: "pending" },
  { id: "r10", resourceId: "can", start: gun(7, 9), end: gun(7, 10), title: "Ceren Doğan · Manikür", status: "cancelled" },
  { id: "r11", resourceId: "can", start: gun(7, 13), end: gun(7, 14, 30), title: "İrem Tekin · Protez tırnak", status: "confirmed" },
  // Hafta görünümü için Ayşe'nin diğer günleri
  { id: "r12", resourceId: "ayse", start: gun(8, 9, 30), end: gun(8, 11), title: "Nazlı Er · Ombre", status: "confirmed" },
  { id: "r13", resourceId: "ayse", start: gun(9, 14), end: gun(9, 15), title: "Pınar Ateş · Saç kesimi", status: "pending" },
  { id: "r14", resourceId: "ayse", start: gun(10, 10), end: gun(10, 12, 30), title: "Buse Güneş · Gelin başı", tone: "primary", status: "confirmed" },
  { id: "r15", resourceId: "ayse", start: gun(11, 16), end: gun(11, 17), title: "Sena Uçar · Fön", status: "confirmed" },
  { id: "r16", resourceId: "ayse", start: gun(12, 11), end: gun(12, 12), title: "Tuğba Kılıç · Bakım", status: "pending" },
];

const durumlar: { status: string; label: string }[] = [
  { status: "confirmed", label: "Onaylandı olarak işaretle" },
  { status: "completed", label: "Tamamlandı olarak işaretle" },
  { status: "noshow", label: "Gelmedi olarak işaretle" },
];

function PlanlayiciOrnegi(props: Partial<React.ComponentProps<typeof Scheduler>>) {
  const [events, setEvents] = React.useState(randevular);
  const [son, setSon] = React.useState<string>("—");

  const onEventChange = ({ event, start, end, resourceId }: SchedulerEventChange) =>
    setEvents((list) => list.map((e) => (e.id === event.id ? { ...e, start, end, resourceId } : e)));

  const onSlotSelect = ({ start, end, resourceId }: SchedulerSlotRange) => {
    const kim = personel.find((p) => p.id === resourceId)?.title ?? "";
    setSon(`${kim} · ${start.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}–${end.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`);
    setEvents((list) => [
      ...list,
      { id: `yeni-${list.length}`, resourceId, start, end, title: "Yeni randevu", status: "pending" },
    ]);
  };

  const eventMenuItems = (event: SchedulerEvent): ContextMenuEntry[] => [
    { type: "label", label: event.title },
    ...durumlar.map(({ status, label }) => ({
      label,
      disabled: event.status === status,
      onSelect: () => setEvents((list) => list.map((e) => (e.id === event.id ? { ...e, status } : e))),
    })),
    { type: "separator" },
    {
      label: "Randevuyu iptal et",
      destructive: true,
      onSelect: () => setEvents((list) => list.map((e) => (e.id === event.id ? { ...e, status: "cancelled" } : e))),
    },
  ];

  return (
    <div className="space-y-2">
      <Scheduler
        className="h-[640px]"
        events={events}
        resources={personel}
        defaultDate={gun(7, 0)}
        now={NOW}
        startHour={8}
        endHour={20}
        slotMinutes={30}
        businessHours={salonSaatleri}
        onEventChange={onEventChange}
        onSlotSelect={onSlotSelect}
        eventMenuItems={eventMenuItems}
        {...props}
      />
      <p className="text-xs text-muted-foreground">Son seçilen boş aralık: {son}</p>
    </div>
  );
}

/** Gün × personel sütunları; sürükle-taşı, alt kenardan süre, sağ tık durum menüsü, mola gölgesi. */
export const GunlukPersonel: Story = {
  render: () => <PlanlayiciOrnegi />,
};

/** Hafta görünümü — tek kaynak (araç çubuğundan personel seçilir). */
export const HaftalikTekPersonel: Story = {
  render: () => <PlanlayiciOrnegi defaultView="week" />,
};

const masalar: SchedulerResource[] = [
  { id: "m1", title: "Masa 1", description: "2 kişilik · Pencere" },
  { id: "m2", title: "Masa 2", description: "4 kişilik" },
  { id: "m3", title: "Masa 3", description: "6 kişilik · Teras" },
];

/** Restoran masaları — 15 dk slot, akşam servisi, salt okunur (onEventChange yok). */
export const RestoranMasalari: Story = {
  render: () => (
    <Scheduler
      className="h-[520px]"
      events={[
        { id: "b1", resourceId: "m1", start: gun(7, 18), end: gun(7, 19, 30), title: "Yılmaz · 2 kişi", status: "confirmed" },
        { id: "b2", resourceId: "m2", start: gun(7, 19), end: gun(7, 21), title: "Kaya ailesi · 4 kişi", status: "pending" },
        { id: "b3", resourceId: "m3", start: gun(7, 20), end: gun(7, 22), title: "Doğum günü · 6 kişi", tone: "primary" },
      ]}
      resources={masalar}
      views={["day"]}
      defaultDate={gun(7, 0)}
      now={gun(7, 19, 40)}
      startHour={17}
      endHour={23}
      slotMinutes={15}
      slotHeight={28}
    />
  ),
};
