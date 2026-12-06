/**
 * Ortak ton → sınıf eşlemeleri (Faz 5c bileşenleri). Yalnızca semantik
 * token sınıfları: `bg-*-subtle`, `text-*-subtle-foreground`, `border-*-border`.
 */
export type DsTone = "neutral" | "primary" | "success" | "warning" | "destructive" | "info";

/** Yumuşak (subtle) yüzey: zemin + metin + kenarlık. */
export const subtleToneClasses: Record<DsTone, string> = {
  neutral: "bg-muted text-muted-foreground border-border",
  primary: "bg-primary-subtle text-primary-subtle-foreground border-primary-border",
  success: "bg-success-subtle text-success-subtle-foreground border-success-border",
  warning: "bg-warning-subtle text-warning-subtle-foreground border-warning-border",
  destructive: "bg-destructive-subtle text-destructive-subtle-foreground border-destructive-border",
  info: "bg-info-subtle text-info-subtle-foreground border-info-border",
};

/** Odak/vurgu halkası rengi. */
export const ringToneClasses: Record<DsTone, string> = {
  neutral: "ring-border",
  primary: "ring-primary",
  success: "ring-success",
  warning: "ring-warning",
  destructive: "ring-destructive",
  info: "ring-info",
};
