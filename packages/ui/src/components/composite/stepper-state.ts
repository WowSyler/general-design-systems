/**
 * Stepper — server'da da çağrılabilen saf durum yardımcısı (direktifsiz modül).
 *
 * Stepper modülü `useDsMessages()` çağırdığı için "use client" taşır; "use client"
 * modülünün TÜM export'ları server'da client referansına dönüşür. `getStepState()`
 * server component'lerde çağrılabilsin diye (docs/kurulum.md "Server / client
 * sınırı") ayrı modülde tanımlanır ve kök barrel'dan aynı adla export edilir.
 */
export type StepState = "done" | "current" | "upcoming";

export function getStepState(index: number, current: number): StepState {
  if (index < current) return "done";
  if (index === current) return "current";
  return "upcoming";
}
