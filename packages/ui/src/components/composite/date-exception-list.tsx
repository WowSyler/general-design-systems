/**
 * DateExceptionList — tarih istisnaları listesi (tatil / kapalı gün / özel saatler) — Faz 5d.
 *
 * Değer: `DateException[]` (`value` + `defaultValue` + `onValueChange`).
 * ```ts
 * { id: "bayram", start: new Date(2027, 2, 20), end: new Date(2027, 2, 22), type: "closed", note: "Ramazan Bayramı" }
 * { id: "arife",  start: new Date(2027, 2, 19), type: "special", ranges: [{ start: "10:00", end: "14:00" }] }
 * ```
 * - `end` (dahil) verilirse tarih aralığıdır; `type: "special"` iken `ranges` o günlerin saatleridir.
 * - Ekle (tarih seçici) / düzenle / kaldır; satır içi form doğrular (tarih, bitiş ≥ başlangıç, saat aralığı).
 * - Liste başlangıç tarihine göre sıralı gösterilir.
 */
"use client";

import * as React from "react";
import { isSameDay, startOfDay } from "date-fns";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useControllableState } from "@/hooks/use-controllable-state";
import { useDsIntlLocale, useDsMessagesFor } from "@/lib/i18n-core";
import { dateExceptionsMessages } from "@/lib/dict/dateExceptions";
import { intlLocale, validateTimeRanges, type TimeRange } from "@/lib/schedule";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/ui-extras/date-picker";

export type DateExceptionType = "closed" | "special";

export interface DateException {
  id: string;
  start: Date;
  /** Dahil bitiş günü (aralık için). */
  end?: Date;
  type: DateExceptionType;
  /** `type: "special"` iken geçerli saatler. */
  ranges?: TimeRange[];
  note?: string;
}

export interface DateExceptionListProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  value?: DateException[];
  defaultValue?: DateException[];
  onValueChange?: (value: DateException[]) => void;
  /** Yeni kayıt kimliği üretici. */
  generateId?: () => string;
  /** Seçilebilecek en erken tarih. */
  minDate?: Date;
  /** Özel saatler için varsayılan aralık. */
  defaultRange?: TimeRange;
  disabled?: boolean;
  locale?: string;
}

interface Draft {
  id?: string;
  start?: Date;
  end?: Date;
  type: DateExceptionType;
  range: TimeRange;
  note: string;
}

let idCounter = 0;
const defaultGenerateId = () => {
  idCounter += 1;
  return `exception-${Date.now().toString(36)}-${idCounter}`;
};

export const DateExceptionList = React.forwardRef<HTMLDivElement, DateExceptionListProps>(
  (
    {
      value: valueProp,
      defaultValue = [],
      onValueChange,
      generateId = defaultGenerateId,
      minDate,
      defaultRange = { start: "10:00", end: "14:00" },
      disabled = false,
      locale: localeProp,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ dateExceptions: dateExceptionsMessages });
    const dsIntlLocale = useDsIntlLocale();
    const loc = localeProp ? intlLocale(localeProp) : dsIntlLocale;
    const baseId = React.useId();
    const [value, setValue] = useControllableState<DateException[]>({
      value: valueProp,
      defaultValue,
      onValueChange,
    });
    const [draft, setDraft] = React.useState<Draft | null>(null);
    const [submitted, setSubmitted] = React.useState(false);

    const fmt = React.useMemo(
      () => new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "long", year: "numeric" }),
      [loc],
    );
    const dateLabel = (ex: { start: Date; end?: Date }) =>
      ex.end && !isSameDay(ex.start, ex.end) ? fmt.formatRange(ex.start, ex.end) : fmt.format(ex.start);

    const sorted = [...value].sort((a, b) => a.start.getTime() - b.start.getTime());

    const startAdd = () => {
      setSubmitted(false);
      setDraft({ type: "closed", range: { ...defaultRange }, note: "" });
    };
    const startEdit = (ex: DateException) => {
      setSubmitted(false);
      setDraft({
        id: ex.id,
        start: ex.start,
        end: ex.end,
        type: ex.type,
        range: ex.ranges?.[0] ? { ...ex.ranges[0] } : { ...defaultRange },
        note: ex.note ?? "",
      });
    };

    const errors: string[] = [];
    if (draft) {
      if (!draft.start) errors.push(m.dateExceptions.errors.date);
      else if (draft.end && startOfDay(draft.end) < startOfDay(draft.start))
        errors.push(m.dateExceptions.errors.endBeforeStart);
      if (draft.type === "special" && validateTimeRanges([draft.range]).length > 0)
        errors.push(m.dateExceptions.errors.hours);
    }

    const save = (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitted(true);
      if (!draft || errors.length > 0 || !draft.start) return;
      const start = startOfDay(draft.start);
      const end = draft.end && !isSameDay(draft.end, start) ? startOfDay(draft.end) : undefined;
      const item: DateException = {
        id: draft.id ?? generateId(),
        start,
        ...(end ? { end } : {}),
        type: draft.type,
        ...(draft.type === "special" ? { ranges: [{ ...draft.range }] } : {}),
        ...(draft.note.trim() ? { note: draft.note.trim() } : {}),
      };
      setValue(draft.id ? value.map((x) => (x.id === draft.id ? item : x)) : [...value, item]);
      setDraft(null);
    };

    const errorId = `${baseId}-errors`;
    const showErrors = submitted && errors.length > 0;

    const form = draft ? (
      <form
        onSubmit={save}
        aria-label={draft.id ? m.dateExceptions.editTitle : m.dateExceptions.addTitle}
        className="flex flex-col gap-3 rounded-md border bg-background p-3"
      >
        <p className="text-sm font-semibold">{draft.id ? m.dateExceptions.editTitle : m.dateExceptions.addTitle}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground" aria-hidden="true">
              {m.dateExceptions.date}
            </span>
            <DatePicker
              value={draft.start}
              onValueChange={(d) => setDraft({ ...draft, start: d })}
              minDate={minDate}
              disabled={disabled}
              aria-label={draft.start ? `${m.dateExceptions.date}, ${fmt.format(draft.start)}` : m.dateExceptions.date}
              className="h-9"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground" aria-hidden="true">
              {m.dateExceptions.endDate}
            </span>
            <DatePicker
              value={draft.end}
              onValueChange={(d) => setDraft({ ...draft, end: d })}
              minDate={draft.start ?? minDate}
              disabled={disabled}
              aria-label={draft.end ? `${m.dateExceptions.endDate}, ${fmt.format(draft.end)}` : m.dateExceptions.endDate}
              className="h-9"
            />
          </div>
        </div>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-xs font-medium text-muted-foreground">{m.dateExceptions.type}</legend>
          <div role="radiogroup" aria-label={m.dateExceptions.type} className="inline-flex w-fit rounded-md border p-0.5">
            {(["closed", "special"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={draft.type === t}
                tabIndex={draft.type === t ? 0 : -1}
                disabled={disabled}
                onClick={() => setDraft({ ...draft, type: t })}
                onKeyDown={(e) => {
                  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                    e.preventDefault();
                    const next = t === "closed" ? "special" : "closed";
                    setDraft({ ...draft, type: next });
                    (e.currentTarget.parentElement?.querySelector(`[data-type="${next}"]`) as HTMLElement | null)?.focus();
                  }
                }}
                data-type={t}
                className={cn(
                  "rounded-sm px-3 py-1 text-xs font-medium transition-colors duration-fast pointer-coarse:min-h-11",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  draft.type === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent",
                )}
              >
                {t === "closed" ? m.dateExceptions.closed : m.dateExceptions.special}
              </button>
            ))}
          </div>
        </fieldset>
        {draft.type === "special" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="time"
              value={draft.range.start}
              disabled={disabled}
              aria-label={m.dateExceptions.startTime}
              onChange={(e) => setDraft({ ...draft, range: { ...draft.range, start: e.target.value } })}
              className="h-9 w-32 tabular-nums"
            />
            <span aria-hidden="true" className="text-muted-foreground">
              –
            </span>
            <Input
              type="time"
              value={draft.range.end}
              disabled={disabled}
              aria-label={m.dateExceptions.endTime}
              onChange={(e) => setDraft({ ...draft, range: { ...draft.range, end: e.target.value } })}
              className="h-9 w-32 tabular-nums"
            />
          </div>
        ) : null}
        <Input
          value={draft.note}
          disabled={disabled}
          aria-label={m.dateExceptions.note}
          placeholder={m.dateExceptions.notePlaceholder}
          onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          className="h-9"
        />
        {showErrors ? (
          <ul id={errorId} role="alert" className="flex flex-col gap-0.5 text-xs text-destructive">
            {errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setDraft(null)}>
            {m.dateExceptions.cancel}
          </Button>
          <Button type="submit" size="sm" disabled={disabled} aria-describedby={showErrors ? errorId : undefined}>
            {m.dateExceptions.save}
          </Button>
        </div>
      </form>
    ) : null;

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel ?? m.dateExceptions.label}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      >
        {sorted.length === 0 && !draft ? (
          <p className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
            {m.dateExceptions.empty}
          </p>
        ) : null}
        {sorted.length > 0 ? (
          <ul className="divide-y rounded-lg border bg-card text-card-foreground">
            {sorted.map((ex) => {
              if (draft?.id === ex.id) {
                return (
                  <li key={ex.id} className="p-2">
                    {form}
                  </li>
                );
              }
              const label = dateLabel(ex);
              const hours = ex.type === "special" ? (ex.ranges ?? []).map((r) => `${r.start}–${r.end}`).join(", ") : "";
              return (
                <li key={ex.id} className="flex items-center gap-3 p-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="truncate text-sm font-medium">{label}</span>
                    <span className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 font-medium",
                          ex.type === "closed"
                            ? "border-destructive-border bg-destructive-subtle text-destructive-subtle-foreground"
                            : "border-info-border bg-info-subtle text-info-subtle-foreground",
                        )}
                      >
                        {ex.type === "closed" ? m.dateExceptions.closed : m.dateExceptions.special}
                      </span>
                      {hours ? <span className="tabular-nums text-muted-foreground">{hours}</span> : null}
                      {ex.note ? <span className="truncate text-muted-foreground">{ex.note}</span> : null}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={disabled || Boolean(draft)}
                    aria-label={m.dateExceptions.edit(label)}
                    onClick={() => startEdit(ex)}
                  >
                    <Icon as={Pencil} size="sm" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-destructive hover:text-destructive"
                    disabled={disabled || Boolean(draft)}
                    aria-label={m.dateExceptions.remove(label)}
                    onClick={() => setValue(value.filter((x) => x.id !== ex.id))}
                  >
                    <Icon as={Trash2} size="sm" />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : null}
        {draft && !draft.id ? form : null}
        {!draft ? (
          <Button type="button" variant="outline" size="sm" className="w-fit" disabled={disabled} onClick={startAdd}>
            <Icon as={Plus} size="sm" />
            {m.dateExceptions.add}
          </Button>
        ) : null}
      </div>
    );
  },
);
DateExceptionList.displayName = "DateExceptionList";
