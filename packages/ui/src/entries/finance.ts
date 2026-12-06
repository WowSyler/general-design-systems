/**
 * @wowsyler/ds-ui/finance — Finans — hesap, işlem, fatura, tasarruf ve gelir-gider özetleri.
 *
 * Alan (domain) alt girişi. Bu bileşenler şimdilik kök barrel'dan da export edilir;
 * 1.0'da kökten kalkacak. Yeni kodda bu yolu kullanın:
 *   import { … } from "@wowsyler/ds-ui/finance";
 */
export * from "../components/composite/account-card";
export * from "../components/composite/account-card-variants";
export * from "../components/composite/category-breakdown";
export * from "../components/composite/category-picker";
export * from "../components/composite/income-expense-summary";
export * from "../components/composite/recurring-bill-item";
export * from "../components/composite/savings-goal-card";
export * from "../components/composite/transaction-row";
