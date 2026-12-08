/**
 * PasswordInput — Sifre alani.
 * Input'un tum proplarini tasir; sagdaki goz butonu ile sifre
 * gorunurlugu acilip kapanir. className sarmalayiciya, inputClassName (0.7) ic <input>'a uygulanir.
 */
"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { passwordInputMessages } from "@/lib/dict/passwordInput";
import { Input } from "@/components/ui/input";

export type PasswordInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "type"
> & {
  /** Göz butonunun "göster" durumundaki erişilebilir adı (sözlüğü ezer). */
  showLabel?: string;
  /** Göz butonunun "gizle" durumundaki erişilebilir adı (sözlüğü ezer). */
  hideLabel?: string;
  /**
   * İç `<input>`'un ek sınıfları (0.7; `className` sarmalayıcıya gider) — ör. form alanlarıyla aynı
   * yükseklik için `inputClassName="h-11"`. Göz düğmesinin payı (`pe-10`) korunur.
   */
  inputClassName?: string;
};

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, inputClassName, disabled, showLabel, hideLabel, ...props }, ref) => {
    const m = useDsMessagesFor({ passwordInput: passwordInputMessages });
    const [visible, setVisible] = React.useState(false);

    return (
      <div className={cn("relative w-full", className)}>
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          disabled={disabled}
          className={cn("pe-10", inputClassName)}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={disabled}
          aria-label={visible ? (hideLabel ?? m.passwordInput.hide) : (showLabel ?? m.passwordInput.show)}
          aria-pressed={visible}
          className="absolute end-1 top-1/2 inline-flex h-7 w-7 touch-hitbox -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-all duration-200 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
