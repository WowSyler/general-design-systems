/**
 * PasswordStrength — Şifre gücü göstergesi: `Meter` çubuğu + kural listesi.
 *
 * - Kurallar: varsayılan `createPasswordRules(minLength)` → uzunluk, küçük harf,
 *   büyük harf, rakam, sembol (Unicode: Ş/İ/Ç büyük harf sayılır). Kendi
 *   kurallarınızı `rules` ile verin (`{ id, label?, test }`).
 * - Puan 0–4 (`veryWeak` · `weak` · `fair` · `good` · `strong`); varsayılan
 *   puanlayıcı `scorePassword`, özel puanlayıcı `scorer` ile (ör. zxcvbn).
 * - Seviye metni `role="status"` canlı bölgesinden duyurulur; liste öğeleri
 *   ekran okuyucuya "karşılandı / karşılanmadı" bilgisini verir.
 * - Görsel girişi `PasswordInput` ile birlikte kullanın (göster/gizle orada).
 */
"use client";

import * as React from "react";
import { Check, Circle } from "lucide-react";

import { cn } from "@/lib/utils";
import { useDsMessagesFor } from "@/lib/i18n-core";
import { passwordStrengthMessages } from "@/lib/dict/passwordStrength";
import { Meter, type MeterTone } from "@/components/data/meter";
import { Icon } from "@/components/ui/icon";

export type PasswordStrengthLevel = "veryWeak" | "weak" | "fair" | "good" | "strong";
export type PasswordScore = 0 | 1 | 2 | 3 | 4;

export interface PasswordRule {
  /** Kural kimliği; yerleşik kimlikler (`length`, `lowercase`, `uppercase`, `digit`, `symbol`) sözlükten etiket alır. */
  id: string;
  /** Liste metni; yerleşik kimliklerde verilmezse sözlükten gelir. */
  label?: React.ReactNode;
  test: (password: string) => boolean;
}

export interface PasswordRuleResult {
  id: string;
  passed: boolean;
}

export interface PasswordStrengthResult {
  score: PasswordScore;
  level: PasswordStrengthLevel;
  results: PasswordRuleResult[];
}

export type PasswordScorer = (password: string, results: PasswordRuleResult[]) => number;

export const PASSWORD_LEVELS: readonly PasswordStrengthLevel[] = ["veryWeak", "weak", "fair", "good", "strong"];

/** Yerleşik kurallar. `minLength` varsayılan 8. */
export function createPasswordRules(minLength = 8): PasswordRule[] {
  return [
    { id: "length", test: (pw) => Array.from(pw).length >= minLength },
    { id: "lowercase", test: (pw) => /\p{Ll}/u.test(pw) },
    { id: "uppercase", test: (pw) => /\p{Lu}/u.test(pw) },
    { id: "digit", test: (pw) => /\p{Nd}/u.test(pw) },
    { id: "symbol", test: (pw) => /[^\p{L}\p{N}\s]/u.test(pw) },
  ];
}

/**
 * Varsayılan puanlayıcı: karşılanan kural oranı × 4 (aşağı yuvarlanır).
 * `length` kuralı karşılanmıyorsa puan en çok 1'dir; 16+ karakter +1 bonus (en az "fair" iken).
 */
export const defaultPasswordScorer: PasswordScorer = (password, results) => {
  if (password.length === 0 || results.length === 0) return 0;
  const passed = results.filter((r) => r.passed).length;
  let score = Math.floor((passed / results.length) * 4);
  const length = results.find((r) => r.id === "length");
  if (length && !length.passed) score = Math.min(score, 1);
  if (Array.from(password).length >= 16 && score >= 2) score += 1;
  return score;
};

function clampScore(n: number): PasswordScore {
  return Math.max(0, Math.min(4, Math.round(Number.isFinite(n) ? n : 0))) as PasswordScore;
}

/** Saf puanlama — kural sonuçları + 0–4 puan + seviye. */
export function scorePassword(
  password: string,
  {
    rules = createPasswordRules(),
    scorer = defaultPasswordScorer,
  }: { rules?: PasswordRule[]; scorer?: PasswordScorer } = {},
): PasswordStrengthResult {
  const results = rules.map((r) => ({ id: r.id, passed: password.length > 0 && r.test(password) }));
  const score = password.length === 0 ? 0 : clampScore(scorer(password, results));
  return { score, level: PASSWORD_LEVELS[score]!, results };
}

const levelTone: Record<PasswordStrengthLevel, MeterTone> = {
  veryWeak: "destructive",
  weak: "destructive",
  fair: "warning",
  good: "success",
  strong: "success",
};

const levelText: Record<PasswordStrengthLevel, string> = {
  veryWeak: "text-destructive",
  weak: "text-destructive",
  fair: "text-warning",
  good: "text-success",
  strong: "text-success",
};

export interface PasswordStrengthProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Değerlendirilecek şifre (salt okunur gösterge; girişi `PasswordInput` taşır). */
  password: string;
  /** Kurallar. Varsayılan `createPasswordRules(minLength)`. */
  rules?: PasswordRule[];
  /** Yerleşik uzunluk kuralının alt sınırı. Varsayılan 8. */
  minLength?: number;
  /** Özel puanlayıcı (0–4 döndürür). */
  scorer?: PasswordScorer;
  /** Kural listesini göster. Varsayılan true. */
  showChecklist?: boolean;
  /** Başlık metni (sözlüğü ezer). */
  label?: string;
  /** Sonuç değişince çağrılır (ör. gönder düğmesini açmak için). */
  onStrengthChange?: (result: PasswordStrengthResult) => void;
}

const PasswordStrength = React.forwardRef<HTMLDivElement, PasswordStrengthProps>(
  (
    { password, rules, minLength = 8, scorer, showChecklist = true, label, onStrengthChange, className, ...props },
    ref,
  ) => {
    const m = useDsMessagesFor({ passwordStrength: passwordStrengthMessages });
    const activeRules = React.useMemo(() => rules ?? createPasswordRules(minLength), [rules, minLength]);
    const result = React.useMemo(
      () => scorePassword(password, { rules: activeRules, scorer }),
      [password, activeRules, scorer],
    );
    const empty = password.length === 0;
    const levelLabel = m.passwordStrength.levels[result.level];
    const title = label ?? m.passwordStrength.label;

    const onChangeRef = React.useRef(onStrengthChange);
    onChangeRef.current = onStrengthChange;
    const key = `${result.score}|${result.results.map((r) => (r.passed ? 1 : 0)).join("")}`;
    React.useEffect(() => {
      onChangeRef.current?.(result);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const ruleLabel = (rule: PasswordRule): React.ReactNode => {
      if (rule.label !== undefined) return rule.label;
      const r = m.passwordStrength.rules;
      switch (rule.id) {
        case "length":
          return r.length(minLength);
        case "lowercase":
          return r.lowercase;
        case "uppercase":
          return r.uppercase;
        case "digit":
          return r.digit;
        case "symbol":
          return r.symbol;
        default:
          return rule.id;
      }
    };

    return (
      <div ref={ref} className={cn("space-y-2", className)} {...props}>
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">{title}</span>
          <span role="status" aria-live="polite" className={cn("font-medium", !empty && levelText[result.level])}>
            {empty ? null : (
              <>
                <span className="sr-only">{`${title}: `}</span>
                {levelLabel}
              </>
            )}
          </span>
        </div>
        <Meter
          value={result.score}
          max={4}
          size="sm"
          tone={empty ? "neutral" : levelTone[result.level]}
          aria-label={title}
          aria-valuetext={empty ? m.passwordStrength.empty : levelLabel}
        />
        {showChecklist ? (
          <ul aria-label={m.passwordStrength.requirements} className="grid gap-1 text-xs sm:grid-cols-2">
            {activeRules.map((rule, i) => {
              const passed = result.results[i]?.passed ?? false;
              return (
                <li
                  key={rule.id}
                  data-passed={passed || undefined}
                  className={cn(
                    "flex items-center gap-1.5 transition-colors duration-fast",
                    passed ? "text-success" : "text-muted-foreground",
                  )}
                >
                  <Icon as={passed ? Check : Circle} size="xs" className={passed ? undefined : "scale-75"} />
                  <span>{ruleLabel(rule)}</span>
                  <span className="sr-only">{` (${passed ? m.passwordStrength.met : m.passwordStrength.unmet})`}</span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    );
  },
);
PasswordStrength.displayName = "PasswordStrength";

export { PasswordStrength };
