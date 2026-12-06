/**
 * ConfirmSheet — alt sayfa onay deseni (GlowScan ConfirmSheet, Fisly silme).
 * `ConfirmDialog` ile aynı yerleşim, ancak varsayılan sunumu her cihazda
 * alttan sayfadır (`presentation="sheet"`; tablette "auto" ile ortada kart).
 * Butonlar alt alta, tam genişlik: önce onay, sonra vazgeç. Metinler
 * sözlükten (`confirmSheet.confirm/cancel`). `destructive` onayında haptik
 * "warning", diğerlerinde "selection" tetiklenir.
 */
import * as React from "react";

import { useDsMessages } from "../i18n/DsLocaleProvider";
import type { ModalPresentation } from "../internal/AdaptiveModal";
import { ConfirmDialog } from "./ConfirmDialog";
import { useHaptics } from "./Haptics";

export interface ConfirmSheetProps {
  visible: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
  /** Onay sürüyor — buton yükleniyor, sayfa kapatılamaz. */
  loading?: boolean;
  /** Varsayılan "sheet". */
  presentation?: ModalPresentation;
  children?: React.ReactNode;
  /** Kök öğenin test kimliği. */
  testID?: string;
}

export function ConfirmSheet({
  confirmLabel,
  cancelLabel,
  presentation = "sheet",
  destructive = false,
  onConfirm,
  testID,
  ...rest
}: ConfirmSheetProps): React.JSX.Element {
  const m = useDsMessages();
  const haptic = useHaptics();
  return (
    <ConfirmDialog testID={testID}
      {...rest}
      destructive={destructive}
      presentation={presentation}
      confirmLabel={confirmLabel ?? m.confirmSheet.confirm}
      cancelLabel={cancelLabel ?? m.confirmSheet.cancel}
      onConfirm={() => {
        haptic(destructive ? "warning" : "selection");
        onConfirm();
      }}
    />
  );
}
