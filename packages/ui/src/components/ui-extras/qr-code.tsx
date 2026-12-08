"use client";

/**
 * QrCode — QR kod gosterim blogu.
 * Iki kip vardir:
 *  - Varsayilan (dekoratif): "value" yalnizca deterministik bir tohumdur, TARANABILIR VERI
 *    URETMEZ. Modul gridi FNV-1a hash + mulberry32 PRNG ile uretilir; uc kosede "bulma"
 *    (finder) kareleri cizilir. Gorsel/marka amacli vitrinler icindir (0.7'den once tek kip).
 *  - `scannable` (0.7): `value` gercek bir QR koda kodlanir (ISO/IEC 18004, bayt kipi UTF-8,
 *    surum 1–40 otomatik, hata duzeltme `errorCorrection` L/M/Q/H, varsayilan M; kodlayici
 *    `lib/qr-encode`, bagimliliksiz). Sessiz bolge varsayilan 4 modul (standardin alt
 *    siniri). Logo verilirse duzey H'ye cikarilir ve logo kod genisliginin ~%20'sini
 *    asmayan merkez alana yerlesir (yalniz logonun altindaki moduller bos birakilir).
 *    Deger sigmazsa kod cizilmez: kokte `data-qr-error="too-long"` + gelistirmede uyari.
 * Opsiyonel merkez logo, altyazi ve Indir/Paylas butonlari icerir.
 * SVG modulleri currentColor (text-foreground) ile, zemin ise tona gore
 * card/muted tokeni ile boyanir; boylece bilesen tema-agnostik kalir.
 * Kullanim: Randevu check-in / dijital bilet, GlowScan seans QR'i, Fisly fatura
 * dogrulama kartlari, kimlik dogrulayici (TOTP) kurulum kodu (`scannable`).
 */
import * as React from "react";
import { Download, Share2 } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { qrCodeMessages } from "@/lib/dict/qrCode";
import { encodeQr, type QrErrorCorrection } from "@/lib/qr-encode";
import { Button } from "@/components/ui/button";

const qrCodeVariants = cva(
  "inline-flex flex-col items-center gap-3 text-foreground",
  {
    variants: {
      tone: {
        card: "",
        muted: "",
      },
    },
    defaultVariants: {
      tone: "card",
    },
  }
);

type QrCodeTone = NonNullable<VariantProps<typeof qrCodeVariants>["tone"]>;

/** Tona gore SVG zemini ve finder "delik" dolgusu (semantik token). */
const surfaceFill: Record<QrCodeTone, string> = {
  card: "hsl(var(--card))",
  muted: "hsl(var(--muted))",
};

/** Tona gore cerceve ve logo arkasi zemin sinifi. */
const surfaceClass: Record<QrCodeTone, string> = {
  card: "bg-card",
  muted: "bg-muted",
};

/** Modul kose yuvarlaklik carpani (viewBox birimine gore rx). */
const moduleRadius: Record<"square" | "dots", number> = {
  square: 0.12,
  dots: 0.46,
};

/** Deterministik FNV-1a 32-bit hash. */
function hashSeed(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 — tohumdan 0..1 arasi deterministik akis. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bir hucrenin uc kosedeki 7x7 finder bolgesine (veya ayirici seridine) ait olup olmadigi. */
function isReserved(row: number, col: number, n: number): boolean {
  const inTopLeft = row <= 7 && col <= 7;
  const inTopRight = row <= 7 && col >= n - 8;
  const inBottomLeft = row >= n - 8 && col <= 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

/**
 * Deterministik modul matrisi uretir.
 * Finder bolgeleri ve (logo varsa) merkez temizlik alani veri modulu icermez.
 */
function buildMatrix(
  seed: number,
  n: number,
  clearFrom: number,
  clearTo: number
): boolean[][] {
  const rand = mulberry32(seed);
  const matrix: boolean[][] = [];
  for (let row = 0; row < n; row += 1) {
    const line: boolean[] = [];
    for (let col = 0; col < n; col += 1) {
      const r = rand();
      const reserved = isReserved(row, col, n);
      const inClear =
        row >= clearFrom && row < clearTo && col >= clearFrom && col < clearTo;
      line.push(!reserved && !inClear && r > 0.52);
    }
    matrix.push(line);
  }
  return matrix;
}

export interface QrCodeProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof qrCodeVariants> {
  /**
   * Varsayilan kipte deseni belirleyen tohum (URL, bilet no vb.; GERCEK KODLANMAZ, yalnizca
   * ayni desenin tekrar uretilmesini saglar). `scannable` ile QR koda kodlanan metin.
   */
  value: string;
  /**
   * Gercek, taranabilir QR kod uret (0.7). Varsayilan false: dekoratif desen (onceki gorunum).
   * Bu kipte `modules` yok sayilir (modul sayisi surumden gelir).
   */
  scannable?: boolean;
  /**
   * `scannable` kipinde hata duzeltme duzeyi: L ~%7, M ~%15, Q ~%25, H ~%30 kurtarma.
   * Varsayilan "M". `logo` verilirse her zaman "H" kullanilir.
   */
  errorCorrection?: QrErrorCorrection;
  /** `scannable` kipinde sessiz bolge (modul). Varsayilan 4 (standardin alt siniri; daha azi taranmayabilir). */
  quietZone?: number;
  /** Kod altinda gosterilecek aciklama/etiket. */
  caption?: React.ReactNode;
  /** Merkeze yerlestirilecek logo/ikon (aria gizli). */
  logo?: React.ReactNode;
  /** Piksel cinsinden kenar uzunlugu. Varsayilan 208. */
  size?: number;
  /** Grid modul sayisi (tek sayiya yuvarlanir, 21..41 arasi). Varsayilan 29. */
  modules?: number;
  /** Modul kosesi: kare veya nokta. Varsayilan "square". */
  moduleStyle?: "square" | "dots";
  /** Indir/Paylas buton satirini gosterir. Varsayilan true. */
  showActions?: boolean;
  /** "İndir" butonu etiketi. */
  downloadLabel?: string;
  /** "Paylaş" butonu etiketi. */
  shareLabel?: string;
  /** Indir tiklamasi. */
  onDownload?: () => void;
  /** Paylas tiklamasi. */
  onShare?: () => void;
  /** SVG icin erisilebilirlik etiketi. */
  "aria-label"?: string;
}

// Paketleyiciler `process.env.NODE_ENV`'i derlemede yazar; tarayicida `process` yoksa uyari yine verilir.
declare const process: { env: { NODE_ENV?: string } } | undefined;
function isDev(): boolean {
  return typeof process === "undefined" || process.env.NODE_ENV !== "production";
}

/** Koyu modulleri tek bir SVG yolu olarak cizer (kare: tam modul; nokta: daire, bulma desenleri kare). */
function modulePath(
  modules: boolean[][],
  quiet: number,
  style: "square" | "dots",
  clear: { from: number; to: number } | null
): string {
  const n = modules.length;
  const inFinder = (row: number, col: number) =>
    (row < 7 && col < 7) || (row < 7 && col >= n - 7) || (row >= n - 7 && col < 7);
  const r = 0.46;
  let d = "";
  for (let row = 0; row < n; row += 1) {
    const line = modules[row]!;
    for (let col = 0; col < n; col += 1) {
      if (!line[col]) continue;
      if (clear && row >= clear.from && row < clear.to && col >= clear.from && col < clear.to) continue;
      const x = col + quiet;
      const y = row + quiet;
      if (style === "dots" && !inFinder(row, col)) {
        d += `M${x + 0.5 - r} ${y + 0.5}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
      } else {
        d += `M${x} ${y}h1v1h-1z`;
      }
    }
  }
  return d;
}

interface ScannableQrProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  qr: ReturnType<typeof encodeQr>;
  quietZone?: number;
  hasLogo: boolean;
  logo: React.ReactNode;
  size: number;
  moduleStyle: "square" | "dots";
  tone: QrCodeTone;
  label: string;
  caption: React.ReactNode;
  showActions: boolean;
  downloadLabel: string;
  shareLabel: string;
  onDownload?: () => void;
  onShare?: () => void;
}

/** `scannable` kipi: gercek QR matrisi (0.7). Cerceve, altyazi ve eylemler dekoratif kiple aynidir. */
const ScannableQr = React.forwardRef<HTMLDivElement, ScannableQrProps>(
  (
    {
      qr,
      quietZone,
      hasLogo,
      logo,
      size,
      moduleStyle,
      tone,
      label,
      caption,
      showActions,
      downloadLabel,
      shareLabel,
      onDownload,
      onShare,
      className,
      ...props
    },
    ref
  ) => {
    const quiet = Math.max(0, Math.round(quietZone ?? 4));
    const n = qr?.size ?? 0;
    // Logo: kod genisliginin ~%20'si (tek sayi modul), yalniz altindaki moduller bos.
    const rawClear = Math.round(n * 0.2);
    const clearSpan = hasLogo && qr ? (rawClear % 2 === 0 ? rawClear + 1 : rawClear) : 0;
    const clearFrom = Math.floor((n - clearSpan) / 2);
    const total = n + quiet * 2;
    const logoSizePct = hasLogo && qr ? (clearSpan / total) * 100 : 0;

    return (
      <div
        ref={ref}
        data-qr-error={qr ? undefined : "too-long"}
        className={cn(qrCodeVariants({ tone }), className)}
        {...props}
      >
        <div
          className={cn(
            "relative shrink-0 overflow-hidden rounded-2xl border border-border/70 shadow-md transition-all duration-300 hover:shadow-lg",
            surfaceClass[tone]
          )}
          style={{ width: size, height: size }}
        >
          {qr ? (
            <svg
              role="img"
              aria-label={label}
              width="100%"
              height="100%"
              viewBox={`0 0 ${total} ${total}`}
              shapeRendering="crispEdges"
              data-qr-version={qr.version}
              data-qr-ecc={qr.ecc}
              data-qr-mask={qr.mask}
              className="block text-foreground"
            >
              <rect x={0} y={0} width={total} height={total} fill={surfaceFill[tone]} />
              <path
                d={modulePath(
                  qr.modules,
                  quiet,
                  moduleStyle,
                  clearSpan > 0 ? { from: clearFrom, to: clearFrom + clearSpan } : null
                )}
                fill="currentColor"
              />
            </svg>
          ) : null}
          {hasLogo && qr ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <span
                className={cn(
                  "flex items-center justify-center rounded-md text-foreground [&_svg]:size-3/4",
                  surfaceClass[tone]
                )}
                style={{ width: `${logoSizePct}%`, height: `${logoSizePct}%` }}
              >
                {logo}
              </span>
            </div>
          ) : null}
        </div>

        {caption != null ? (
          <p className="max-w-64 text-center text-sm font-medium text-muted-foreground">
            {caption}
          </p>
        ) : null}

        {showActions ? (
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onDownload}>
              <Download aria-hidden="true" />
              {downloadLabel}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onShare}>
              <Share2 aria-hidden="true" />
              {shareLabel}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }
);
ScannableQr.displayName = "ScannableQr";

const QrCode = React.forwardRef<HTMLDivElement, QrCodeProps>(
  (
    {
      value,
      scannable = false,
      errorCorrection = "M",
      quietZone,
      caption,
      logo,
      size = 208,
      modules = 29,
      moduleStyle = "square",
      showActions = true,
      downloadLabel: downloadLabelProp,
      shareLabel: shareLabelProp,
      onDownload,
      onShare,
      tone,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const m = useDsMessagesFor({ qrCode: qrCodeMessages });
    const downloadLabel = downloadLabelProp ?? m.qrCode.download;
    const shareLabel = shareLabelProp ?? m.qrCode.share;
    const resolvedTone: QrCodeTone = tone ?? "card";
    const hasLogo = logo != null;

    // 0.7 — taranabilir kip: gercek QR matrisi (logo varsa H duzeyi).
    const qrEcc: QrErrorCorrection = hasLogo ? "H" : errorCorrection;
    const qr = React.useMemo(
      () => (scannable ? encodeQr(value, { ecc: qrEcc }) : null),
      [scannable, value, qrEcc]
    );
    const tooLong = scannable && qr === null;
    React.useEffect(() => {
      if (tooLong && isDev()) {
        console.warn(
          `[QrCode] value (${value.length} karakter) "${qrEcc}" düzeyinde QR koda sığmıyor; kod çizilmedi.`
        );
      }
    }, [tooLong, value, qrEcc]);

    if (scannable) {
      return (
        <ScannableQr
          ref={ref}
          qr={qr}
          quietZone={quietZone}
          hasLogo={hasLogo}
          logo={logo}
          size={size}
          moduleStyle={moduleStyle}
          tone={resolvedTone}
          label={ariaLabel ?? m.qrCode.label}
          caption={caption}
          showActions={showActions}
          downloadLabel={downloadLabel}
          shareLabel={shareLabel}
          onDownload={onDownload}
          onShare={onShare}
          className={className}
          {...props}
        />
      );
    }

    const quiet = 3;

    // Modul sayisini tek sayiya sabitle ve makul araliga kirp.
    const clamped = Math.min(41, Math.max(21, Math.round(modules)));
    const n = clamped % 2 === 0 ? clamped + 1 : clamped;

    // Logo varsa merkezde temizlenecek (tek boyutlu) kare alan.
    const rawClear = Math.round(n * 0.3);
    const clearSpan = hasLogo ? (rawClear % 2 === 0 ? rawClear + 1 : rawClear) : 0;
    const clearFrom = hasLogo ? Math.floor((n - clearSpan) / 2) : -1;
    const clearTo = hasLogo ? clearFrom + clearSpan : -1;

    const matrix = buildMatrix(hashSeed(value), n, clearFrom, clearTo);
    const rx = moduleRadius[moduleStyle];
    const total = n + quiet * 2;
    const fill = surfaceFill[resolvedTone];

    // Uc kose finder pozisyonlari (modul birimi, quiet zone dahil).
    const finders: Array<[number, number]> = [
      [quiet, quiet],
      [quiet + n - 7, quiet],
      [quiet, quiet + n - 7],
    ];

    const logoSizePct = hasLogo ? ((clearSpan + 1) / total) * 100 : 0;

    return (
      <div
        ref={ref}
        className={cn(qrCodeVariants({ tone: resolvedTone }), className)}
        {...props}
      >
        <div
          className={cn(
            "relative shrink-0 overflow-hidden rounded-2xl border border-border/70 shadow-md transition-all duration-300 hover:shadow-lg",
            surfaceClass[resolvedTone]
          )}
          style={{ width: size, height: size }}
        >
          <svg
            role="img"
            aria-label={ariaLabel ?? m.qrCode.label}
            width="100%"
            height="100%"
            viewBox={`0 0 ${total} ${total}`}
            shapeRendering="crispEdges"
            className="block text-foreground"
          >
            <rect x={0} y={0} width={total} height={total} fill={fill} />
            {matrix.map((line, row) =>
              line.map((filled, col) =>
                filled ? (
                  <rect
                    key={`${row}-${col}`}
                    x={col + quiet + (1 - 0.92) / 2}
                    y={row + quiet + (1 - 0.92) / 2}
                    width={0.92}
                    height={0.92}
                    rx={rx}
                    fill="currentColor"
                  />
                ) : null
              )
            )}
            {finders.map(([fx, fy], index) => (
              <g key={`finder-${index}`}>
                <rect
                  x={fx}
                  y={fy}
                  width={7}
                  height={7}
                  rx={1.8}
                  fill="currentColor"
                />
                <rect
                  x={fx + 1}
                  y={fy + 1}
                  width={5}
                  height={5}
                  rx={1.3}
                  fill={fill}
                />
                <rect
                  x={fx + 2}
                  y={fy + 2}
                  width={3}
                  height={3}
                  rx={0.9}
                  fill="currentColor"
                />
              </g>
            ))}
          </svg>
          {hasLogo ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <span
                className={cn(
                  "flex items-center justify-center rounded-xl text-foreground shadow-sm ring-1 ring-border/60 [&_svg]:size-1/2",
                  surfaceClass[resolvedTone]
                )}
                style={{ width: `${logoSizePct}%`, height: `${logoSizePct}%` }}
              >
                {logo}
              </span>
            </div>
          ) : null}
        </div>

        {caption != null ? (
          <p className="max-w-64 text-center text-sm font-medium text-muted-foreground">
            {caption}
          </p>
        ) : null}

        {showActions ? (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onDownload}
            >
              <Download aria-hidden="true" />
              {downloadLabel}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onShare}>
              <Share2 aria-hidden="true" />
              {shareLabel}
            </Button>
          </div>
        ) : null}
      </div>
    );
  }
);
QrCode.displayName = "QrCode";

export { QrCode, qrCodeVariants };
