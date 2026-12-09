"use client";

/**
 * FormWizard — Cok adimli form sihirbazi kabi.
 * Ustte ortak Steps gostergesi (variant="emphasis") (tamamlanan/aktif/bekleyen), altinda
 * aktif adimin icerigi ve Geri / Ileri / Tamamla butonlari yer alir.
 * Her adim "canProceed" gecidi ile dogrulanir: kosul saglanmadan Ileri
 * butonu kilitli kalir. Kontrollu (step) veya kontrolsuz (defaultStep)
 * calisabilir; ilerleme cubugu ile toplam durumu ozetler.
 * Randevu rezervasyon sihirbazi, DeployLens proje kurulumu ve GlowScan
 * cilt profili akislari icin.
 */

import * as React from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Steps } from "@/components/composite/stepper";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { formWizardMessages } from "@/lib/dict/formWizard";
import { cn } from "@/lib/utils";

export interface FormWizardStep {
  /** Adim basligi; Stepper etiketi ve icerik basligi olarak kullanilir. */
  title: React.ReactNode;
  /** Stepper altinda gorunen kisa aciklama. */
  description?: React.ReactNode;
  /** Bu adimin form icerigi. */
  content: React.ReactNode;
  /**
   * Ileri/Tamamla butonunun aktif olmasi icin kosul.
   * false verilirse gecis engellenir; verilmezse gecis serbesttir.
   */
  canProceed?: boolean;
  /** Adimin istege bagli oldugunu belirtir (etiket yaninda rozet). */
  optional?: boolean;
}

export interface FormWizardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Adim listesi (baslik + icerik + dogrulama gecidi). */
  steps: FormWizardStep[];
  /** Kontrollu aktif adim (0 tabanli). Verilirse onStepChange ile yonetin. */
  step?: number;
  /** Kontrolsuz modda baslangic adimi (0 tabanli). */
  defaultStep?: number;
  /** Aktif adim degistiginde tetiklenir (Geri/Ileri). */
  onStepChange?: (step: number) => void;
  /** Son adimda Tamamla tiklaninca tetiklenir. */
  onComplete?: () => void;
  /** Geri buton etiketi. */
  backLabel?: React.ReactNode;
  /** Ileri buton etiketi. */
  nextLabel?: React.ReactNode;
  /** Son adimdaki tamamla buton etiketi. */
  completeLabel?: React.ReactNode;
  /** Ilerleme cubugunu goster. */
  showProgress?: boolean;
  /**
   * Tamamlama sirasinda Ileri/Tamamla dugmesini yukleniyor durumuna al. 0.7.1: Button `loading`
   * (`aria-busy` + `aria-disabled`, odak dugmede kalir; `disabled` degil). Geri dugmesi pasif kalir.
   */
  loading?: boolean;
  /** `loading` iken dugme metni ve erisilebilir adi (0.7.1; ornek basina). Verilmezse sozluk (`m.formWizard.submitting`). */
  loadingLabel?: React.ReactNode;
  /**
   * Grubun erisilebilir adi (0.7; ornek basina, orn. "Proje olusturma"). Verilmezse sozluk
   * (`m.formWizard.label`). `aria-label` / `aria-labelledby` de verilebilir; onlar onceliklidir.
   */
  label?: string;
  /**
   * Adim listesinin (`<ol>`, gecerli adim `aria-current="step"`) erisilebilir adi (0.7; orn.
   * "Proje olusturma adimlari"). Verilmezse liste adsiz kalir (onceki DOM).
   */
  stepListLabel?: string;
  /** Adim listesini goster (0.7). Varsayilan true; false iken yalniz ilerleme cubugu ve baslik kalir. */
  showStepList?: boolean;
  /**
   * Adim degisince (ilk render haric) odagi adim basligina tasir (0.7; varsayilan true) — ekran
   * okuyucu yeni adimi duyurur, klavye kullanicisi formun basindan devam eder. `false` eski davranis.
   */
  focusHeadingOnStepChange?: boolean;
  /**
   * Adim basliginin seviyesi (0.7.2; varsayilan 3). Sayfa basligi hiyerarsisine uydurun — ornegin
   * sayfada `h1`den sonra dogrudan sihirbaz geliyorsa `2` (WCAG 1.3.1 / axe heading-order).
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

const FormWizard = React.forwardRef<HTMLDivElement, FormWizardProps>(
  (
    {
      steps,
      step,
      defaultStep = 0,
      onStepChange,
      onComplete,
      backLabel: backLabelProp,
      nextLabel: nextLabelProp,
      completeLabel: completeLabelProp,
      showProgress = true,
      loading = false,
      loadingLabel,
      label,
      stepListLabel,
      showStepList = true,
      focusHeadingOnStepChange = true,
      headingLevel = 3,
      className,
      ...props
    },
    ref,
  ) => {
    const m = useDsMessagesFor({ formWizard: formWizardMessages });
    const StepHeading = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5" | "h6";
    const backLabel = backLabelProp === undefined ? m.formWizard.back : backLabelProp;
    const nextLabel = nextLabelProp === undefined ? m.formWizard.next : nextLabelProp;
    const completeLabel = completeLabelProp === undefined ? m.formWizard.complete : completeLabelProp;
    const total = steps.length;
    const isControlled = step !== undefined;
    const [internalStep, setInternalStep] = React.useState(() =>
      Math.max(0, Math.min(defaultStep, Math.max(0, total - 1))),
    );

    const rawCurrent = isControlled ? (step as number) : internalStep;
    const current = Math.max(0, Math.min(rawCurrent, Math.max(0, total - 1)));

    const activeStep = steps[current];
    const isFirst = current === 0;
    const isLast = current === total - 1;
    const canProceed = activeStep?.canProceed ?? true;

    const pct = total > 0 ? Math.round(((current + 1) / total) * 100) : 0;
    const headingId = React.useId();
    const headingRef = React.useRef<HTMLHeadingElement>(null);
    const shownStep = React.useRef(current);

    // 0.7: adim degisince odak baslikta (ilk render ve ayni adima yeniden render haric).
    React.useEffect(() => {
      if (shownStep.current === current) return;
      shownStep.current = current;
      if (focusHeadingOnStepChange) headingRef.current?.focus();
    }, [current, focusHeadingOnStepChange]);

    const goTo = React.useCallback(
      (next: number) => {
        const clamped = Math.max(0, Math.min(next, total - 1));
        if (!isControlled) setInternalStep(clamped);
        onStepChange?.(clamped);
      },
      [isControlled, onStepChange, total],
    );

    const handleBack = () => {
      if (isFirst) return;
      goTo(current - 1);
    };

    const handleNext = () => {
      if (!canProceed || loading) return;
      if (isLast) {
        onComplete?.();
        return;
      }
      goTo(current + 1);
    };

    if (total === 0 || !activeStep) return null;

    return (
      <div
        ref={ref}
        role="group"
        aria-label={label ?? m.formWizard.label}
        className={cn(
          "rounded-xl border border-border bg-card text-card-foreground shadow-sm",
          className,
        )}
        {...props}
      >
        {/* Stepper gostergesi */}
        <div className="border-b border-border p-5">
          {showStepList ? (
            <Steps
              variant="emphasis"
              current={current}
              aria-label={stepListLabel}
              steps={steps.map((s) => ({
                label: s.title,
                description: s.description,
                optional: s.optional,
              }))}
            />
          ) : null}

          {showProgress ? (
            <div className={cn("flex items-center gap-3", showStepList && "mt-4")}>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                aria-label={m.formWizard.stepLabel(current + 1, total)}
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className="h-full rounded-full bg-primary bg-sheen transition-[width] duration-500 ease-out"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {m.formWizard.stepShort(current + 1, total)}
              </span>
            </div>
          ) : null}
        </div>

        {/* Aktif adim icerigi */}
        <div
          role="region"
          aria-labelledby={headingId}
          className="animate-fade-up p-5"
        >
          <StepHeading
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className="text-base font-semibold text-foreground outline-none"
          >
            {activeStep.title}
          </StepHeading>
          {activeStep.description ? (
            <p className="mt-0.5 text-sm text-muted-foreground">
              {activeStep.description}
            </p>
          ) : null}
          <div className="mt-4">{activeStep.content}</div>
        </div>

        {/* Gezinme butonlari */}
        <div className="flex items-center justify-between gap-3 border-t border-border p-5">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            disabled={isFirst || loading}
          >
            <ChevronLeft className="size-4 rtl:-scale-x-100" aria-hidden="true" />
            {backLabel}
          </Button>

          <div className="text-xs text-muted-foreground tabular-nums">
            {current + 1} / {total}
          </div>

          <Button
            type="button"
            onClick={handleNext}
            // 0.7.1: yukleniyorken `disabled` degil Button `loading` — odak korunur.
            loading={loading}
            pendingLabel={loadingLabel ?? m.formWizard.submitting}
            disabled={!canProceed && !loading}
            aria-disabled={!canProceed || loading}
          >
            {isLast ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                {completeLabel}
              </>
            ) : (
              <>
                {nextLabel}
                <ChevronRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>
      </div>
    );
  },
);
FormWizard.displayName = "FormWizard";

export { FormWizard };
