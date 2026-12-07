"use client";

/**
 * CaptureFrame — kamera önizlemesi üstüne binen çekim katmanı (Faz 5b).
 *
 * DS kameraya bağımlı DEĞİLDİR: uygulama kendi önizlemesini (`<video>`, expo-camera
 * `CameraView` vb.) `children` olarak verir; bu bileşen üstüne hizalama kılavuzu,
 * yönlendirme metni, kalite uyarıları, isteğe bağlı tarama ışını ve alt kontrol
 * çubuğunu (`CameraControls`) çizer.
 *
 * - `variant`: "face" (oval) · "document" (4 köşe; `documentAspect` A4 / fiş / kart
 *   ya da sayı) · "product" (yuvarlatılmış kare).
 * - `status`: idle · aligning · ready · capturing · error — kılavuz rengini ve
 *   varsayılan yönlendirme metnini belirler; metin + uyarılar tek bir
 *   `role="status"` bölgesinden duyurulur.
 * - `warnings`: bilinen anahtarlar (tooDark, blurry…) sözlükten çevrilir; diğer
 *   dizgeler olduğu gibi gösterilir.
 * - `scanBeam`: verilmezse yalnızca "capturing" iken; hareketi azalt tercihinde gizlenir.
 */
import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ScanFace,
  ScanLine,
  ScanText,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { captureFrameMessages } from "@/lib/dict/captureFrame";
import { Icon } from "@/components/ui/icon";
import {
  CameraControls,
  type CameraControlsFlashMode,
} from "@/components/composite/camera-controls";

export type CaptureFrameVariant = "face" | "document" | "product";
export type CaptureFrameStatus = "idle" | "aligning" | "ready" | "capturing" | "error";
export type CaptureFrameDocumentAspect = "a4" | "receipt" | "card";
export type CaptureFrameWarning =
  | "tooDark"
  | "tooBright"
  | "blurry"
  | "glare"
  | "tooFar"
  | "tooClose"
  | "notCentered";

/** Belge ön ayarlarının en-boy oranı (genişlik / yükseklik). */
export const captureDocumentAspects: Record<CaptureFrameDocumentAspect, number> = {
  /** ISO 216 A4: 210 × 297 mm (dikey). */
  a4: 210 / 297,
  /** Termal fiş: standart yok; 80 mm genişlikte tipik uzun fiş (≈ 1 : 2.5). */
  receipt: 80 / 200,
  /** ISO/IEC 7810 ID-1 (kredi / kimlik kartı): 85.6 × 53.98 mm (yatay). */
  card: 85.6 / 53.98,
};

export interface CaptureFrameProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Kamera önizlemesi (uygulamanın video / CameraView öğesi). */
  children?: React.ReactNode;
  variant?: CaptureFrameVariant;
  status?: CaptureFrameStatus;
  /** Belge kılavuzu oranı: ön ayar ya da genişlik/yükseklik sayısı. Varsayılan "a4". */
  documentAspect?: CaptureFrameDocumentAspect | number;
  /** Varsayılan yönlendirme metnini ezer. */
  guidance?: React.ReactNode;
  /** Kalite uyarıları (bilinen anahtar ya da serbest metin). */
  warnings?: ReadonlyArray<CaptureFrameWarning | (string & {})>;
  /** Tarama ışını. Verilmezse yalnızca status="capturing" iken. */
  scanBeam?: boolean;
  /** Kılavuz dışını karart. Varsayılan true. */
  dim?: boolean;
  /** Önizleme alanı oranı. "fill" ebeveyni doldurur. Varsayılan "portrait" (3:4). */
  aspect?: "portrait" | "square" | "fill";
  /**
   * Alt kontrol çubuğu: verilmezse `onCapture` varsa `CameraControls` çizilir;
   * `false` gizler; düğüm verilirse onun yerine kullanılır.
   */
  controls?: React.ReactNode | boolean;
  onCapture?: () => void;
  onFlipCamera?: () => void;
  onOpenGallery?: () => void;
  galleryThumbnail?: React.ReactNode;
  /** Tanımlanırsa flaş düğmesi gösterilir. */
  flash?: CameraControlsFlashMode;
  onFlashToggle?: () => void;
  /** Deklanşör yalnızca status="ready" iken etkin. Varsayılan false. */
  requireReady?: boolean;
  /** Tüm kontrolleri devre dışı bırakır. */
  disabled?: boolean;
}

const guideColor: Record<CaptureFrameStatus, string> = {
  idle: "text-white/80",
  aligning: "text-warning",
  ready: "text-success",
  capturing: "text-primary",
  error: "text-destructive",
};

const variantIcon: Record<CaptureFrameVariant, LucideIcon> = {
  face: ScanFace,
  document: ScanText,
  product: ScanLine,
};

const statusIcon: Partial<Record<CaptureFrameStatus, LucideIcon>> = {
  ready: CheckCircle2,
  capturing: Loader2,
  error: AlertTriangle,
};

const statusIconTone: Record<CaptureFrameStatus, string> = {
  idle: "text-muted-foreground",
  aligning: "text-warning",
  ready: "text-success",
  capturing: "text-primary",
  error: "text-destructive",
};

/** Kılavuz kutusu: oran + kapsayıcıya (cqw/cqh) sığan genişlik + köşe. */
function guideGeometry(
  variant: CaptureFrameVariant,
  documentAspect: CaptureFrameDocumentAspect | number,
): { ratio: number; maxW: number; maxH: number; radius: string } {
  switch (variant) {
    case "face":
      return { ratio: 3 / 4, maxW: 62, maxH: 66, radius: "50%" };
    case "product":
      return { ratio: 1, maxW: 74, maxH: 70, radius: "1.5rem" };
    case "document":
    default: {
      const ratio =
        typeof documentAspect === "number"
          ? documentAspect
          : captureDocumentAspects[documentAspect];
      return { ratio, maxW: 86, maxH: 76, radius: "0.5rem" };
    }
  }
}

const BEAM_KEYFRAMES =
  "@keyframes ds-capture-beam{0%{top:0%}100%{top:calc(100% - 2.5rem)}}";

const CaptureFrame = React.forwardRef<HTMLDivElement, CaptureFrameProps>(
  (
    {
      children,
      variant = "face",
      status = "idle",
      documentAspect = "a4",
      guidance,
      warnings,
      scanBeam,
      dim = true,
      aspect = "portrait",
      controls,
      onCapture,
      onFlipCamera,
      onOpenGallery,
      galleryThumbnail,
      flash,
      onFlashToggle,
      requireReady = false,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ captureFrame: captureFrameMessages });
    const t = m.captureFrame;
    const geometry = guideGeometry(variant, documentAspect);
    const beam = scanBeam ?? status === "capturing";
    const guidanceText = guidance ?? t.guidance[variant][status];
    const warningTexts = (warnings ?? []).map((w) =>
      w in t.warnings ? t.warnings[w as CaptureFrameWarning] : w,
    );
    const StatusIcon = statusIcon[status] ?? variantIcon[variant];

    // Ekran okuyucu metni: yönlendirme + uyarılar (görünür metinler aria-hidden).
    const announcement = [
      typeof guidanceText === "string" ? guidanceText : "",
      ...warningTexts,
    ]
      .filter(Boolean)
      .join(". ");

    const showControls = controls === undefined ? Boolean(onCapture) : controls !== false;
    const controlsNode =
      controls !== undefined && controls !== true && controls !== false ? (
        controls
      ) : (
        <CameraControls
          onCapture={onCapture}
          onFlipCamera={onFlipCamera}
          onOpenGallery={onOpenGallery}
          galleryThumbnail={galleryThumbnail}
          flash={flash}
          onFlashToggle={onFlashToggle}
          captureLabel={t.capture}
          galleryLabel={t.gallery}
          flipLabel={t.flip}
          aria-label={t.controls}
          disabled={disabled}
          captureDisabled={status === "capturing" || (requireReady && status !== "ready")}
          className="border-t-0"
        />
      );

    const frameAspect =
      aspect === "portrait" ? "aspect-[3/4]" : aspect === "square" ? "aspect-square" : "min-h-0 flex-1";

    return (
      <div
        ref={ref}
        role="group"
        aria-label={`${t.label}: ${t.variants[variant]}`}
        data-variant={variant}
        data-status={status}
        className={cn(
          "relative isolate flex w-full flex-col overflow-hidden rounded-3xl bg-muted shadow-lg ring-1 ring-border",
          aspect === "fill" && "h-full",
          className,
        )}
        {...props}
      >
        <div className={cn("relative w-full overflow-hidden", frameAspect)}>
          {/* Önizleme yuvası */}
          <div className="absolute inset-0">
            {children ?? <div className="size-full bg-muted bg-grain" aria-hidden="true" />}
          </div>

          {/* Kılavuz katmanı */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-items-center"
            style={{ containerType: "size" }}
          >
            <div
              data-guide={variant}
              className={cn(
                "relative transition-colors duration-slow ease-standard",
                guideColor[status],
              )}
              style={{
                aspectRatio: String(geometry.ratio),
                width: `min(${geometry.maxW}cqw, ${geometry.maxH}cqh * ${geometry.ratio})`,
                borderRadius: geometry.radius,
                boxShadow: dim ? "0 0 0 100vmax rgb(0 0 0 / 0.45)" : undefined,
              }}
            >
              {/* Çerçeve çizgisi */}
              <div
                className={cn(
                  "absolute inset-0 border-2 border-current",
                  variant === "document" && "border opacity-50",
                  variant === "product" && "border-dashed",
                  status === "ready" && "shadow-glow",
                )}
                style={{ borderRadius: geometry.radius }}
              />

              {/* Köşe ayraçları (belge + ürün) */}
              {variant !== "face" ? (
                <>
                  <span className="absolute -start-1 -top-1 size-7 rounded-ss-lg border-s-4 border-t-4 border-current" />
                  <span className="absolute -end-1 -top-1 size-7 rounded-se-lg border-e-4 border-t-4 border-current" />
                  <span className="absolute -bottom-1 -start-1 size-7 rounded-es-lg border-b-4 border-s-4 border-current" />
                  <span className="absolute -bottom-1 -end-1 size-7 rounded-ee-lg border-b-4 border-e-4 border-current" />
                </>
              ) : null}

              {/* Tarama ışını */}
              {beam ? (
                <div
                  data-scan-beam=""
                  className="absolute inset-0 overflow-hidden motion-reduce:hidden"
                  style={{ borderRadius: geometry.radius }}
                >
                  <span
                    className="absolute inset-x-0 h-10"
                    style={{ animation: "ds-capture-beam 2.4s ease-in-out infinite alternate" }}
                  >
                    <span className="absolute inset-0 bg-gradient-to-b from-transparent via-current to-transparent opacity-25" />
                    <span className="absolute left-1/2 top-1/2 h-px w-[88%] -translate-x-1/2 -translate-y-1/2 bg-current shadow-glow" />
                  </span>
                  <style>{BEAM_KEYFRAMES}</style>
                </div>
              ) : null}
            </div>
          </div>

          {/* Kalite uyarıları */}
          {warningTexts.length > 0 ? (
            <ul
              aria-hidden="true"
              className="absolute inset-x-3 top-3 flex flex-wrap justify-center gap-1.5"
            >
              {warningTexts.map((text, i) => (
                <li
                  key={`${i}-${text}`}
                  className="flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-foreground shadow-sm ring-1 ring-warning/40 backdrop-blur"
                >
                  <Icon as={AlertTriangle} size="xs" tone="warning" />
                  {text}
                </li>
              ))}
            </ul>
          ) : null}

          {/* Yönlendirme rozeti */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center p-4">
            <div
              aria-hidden="true"
              className="flex max-w-full items-center gap-2 rounded-full bg-background/90 px-3.5 py-2 text-sm font-medium text-foreground shadow-md ring-1 ring-border backdrop-blur"
            >
              <Icon
                as={StatusIcon}
                size="sm"
                className={cn(
                  statusIconTone[status],
                  status === "capturing" && "motion-safe:animate-spin",
                )}
              />
              <span className="truncate">{guidanceText}</span>
            </div>
          </div>

          {/* Tek canlı bölge */}
          <div
            role="status"
            aria-live={status === "error" ? "assertive" : "polite"}
            aria-atomic="true"
            className="sr-only"
          >
            {announcement}
          </div>
        </div>

        {showControls ? controlsNode : null}
      </div>
    );
  },
);
CaptureFrame.displayName = "CaptureFrame";

export { CaptureFrame };
