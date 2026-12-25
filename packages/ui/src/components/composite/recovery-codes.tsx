"use client";

/**
 * RecoveryCodes — iki adımlı doğrulama kurtarma kodları: liste, kopyala, `.txt` indir.
 *
 * Kodlar yalnız prop'tan okunur; saklanmaz, ağa gönderilmez. İndirilen dosya tarayıcıda üretilir.
 * `onDone` verilirse "Kodları kaydettim" kutusu işaretlenmeden bitirilemez (`requireSaved`).
 */
import * as React from "react";
import { Download } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { recoveryCodesMessages } from "@/lib/dict/recoveryCodes";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton } from "@/components/ui-extras/copy-button";

export interface RecoveryCodesProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children" | "onCopy"> {
  codes: string[];
  /** Başlık. Varsayılan sözlükten; `null` gizler. */
  title?: React.ReactNode;
  /** Açıklama. Varsayılan sözlükten; `null` gizler. */
  description?: React.ReactNode;
  /** İndirilen dosyanın adı. Varsayılan "recovery-codes.txt". */
  fileName?: string;
  /** Dosyanın başına yazılan metin (ör. ürün adı ve hesap). */
  fileHeader?: string;
  /** Kod listesinin erişilebilir adı. Varsayılan görünür başlık, o yoksa sözlük. */
  listLabel?: string;
  copyLabel?: string;
  /** Kopyalandıktan sonraki düğme metni. */
  copiedLabel?: string;
  downloadLabel?: React.ReactNode;
  onCopy?: () => void;
  onDownload?: () => void;
  /** Verilirse bitirme düğmesi gösterilir. */
  onDone?: () => void;
  doneLabel?: React.ReactNode;
  /** Bitirmeden önce "Kodları kaydettim" onayı ister. Varsayılan true (`onDone` varsa). */
  requireSaved?: boolean;
  savedLabel?: React.ReactNode;
}

const RecoveryCodes = React.forwardRef<HTMLDivElement, RecoveryCodesProps>(
  (
    {
      codes,
      title,
      description,
      fileName = "recovery-codes.txt",
      fileHeader,
      listLabel,
      copyLabel,
      copiedLabel,
      downloadLabel,
      onCopy,
      onDownload,
      onDone,
      doneLabel,
      requireSaved = true,
      savedLabel,
      className,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ recoveryCodes: recoveryCodesMessages }).recoveryCodes;
    const reactId = React.useId();
    const titleId = `${reactId}-title`;
    const savedId = `${reactId}-saved`;
    const [saved, setSaved] = React.useState(false);
    const titleText = title === undefined ? m.title : title;
    const descriptionText = description === undefined ? m.description : description;

    const download = () => {
      const text = `${fileHeader ? `${fileHeader}\n\n` : ""}${codes.join("\n")}\n`;
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Safari indirmeyi tıklamadan sonra başlatır: adres hemen geçersiz kılınmaz.
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onDownload?.();
    };

    return (
      <div ref={ref} className={cn("flex w-full min-w-0 flex-col gap-4", className)} {...props}>
        {titleText || descriptionText ? (
          <div className="space-y-1">
            {titleText ? (
              <h2 id={titleId} className="text-lg font-semibold text-foreground">
                {titleText}
              </h2>
            ) : null}
            {descriptionText ? <p className="text-sm text-muted-foreground">{descriptionText}</p> : null}
          </div>
        ) : null}
        <ul
          dir="ltr"
          aria-label={listLabel ?? (titleText ? undefined : m.title)}
          aria-labelledby={titleText && listLabel === undefined ? titleId : undefined}
          className="grid grid-cols-1 gap-x-6 gap-y-2 rounded-lg border border-border bg-muted/40 p-4 font-mono text-sm tabular-nums text-foreground min-[360px]:grid-cols-2"
        >
          {codes.map((code) => (
            <li key={code} className="select-all break-all">
              {code}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <CopyButton value={codes.join("\n")} label={copyLabel ?? m.copy} copiedLabel={copiedLabel} onCopy={() => onCopy?.()} />
          <Button type="button" variant="outline" onClick={download}>
            <Download aria-hidden="true" />
            {downloadLabel ?? m.download}
          </Button>
        </div>
        {onDone ? (
          <div className="flex flex-col items-start gap-3 border-t border-border pt-4">
            {requireSaved ? (
              <div className="flex items-start gap-2.5">
                <Checkbox
                  id={savedId}
                  className="mt-0.5"
                  checked={saved}
                  onCheckedChange={(checked) => setSaved(checked === true)}
                />
                <label htmlFor={savedId} className="text-sm text-foreground">
                  {savedLabel ?? m.saved}
                </label>
              </div>
            ) : null}
            <Button type="button" disabled={requireSaved && !saved} onClick={onDone}>
              {doneLabel ?? m.done}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }
);
RecoveryCodes.displayName = "RecoveryCodes";

export { RecoveryCodes };
