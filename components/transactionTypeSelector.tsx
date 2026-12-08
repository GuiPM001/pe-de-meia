import React from "react";
import { useTranslation } from "react-i18next";
import { getTransactionProps } from "@/core/constants/transactionProps";
import { TransactionType } from "@/core/enums/transactionType";
import { cn } from "@/lib/utils";

interface TransactionTypeSelectorProps {
  value: TransactionType;
  disabled?: boolean;
  onChange: (type: TransactionType) => void;
}

const OPTIONS = [
  { type: TransactionType.income, label: "transactionType.income" },
  { type: TransactionType.expense, label: "transactionType.expense" },
  { type: TransactionType.daily, label: "transactionType.daily" },
  { type: TransactionType.investment, label: "transactionType.investment" },
];

export default function TransactionTypeSelector({
  value,
  disabled,
  onChange,
}: TransactionTypeSelectorProps) {
  const { t } = useTranslation();
  const transactionProps = getTransactionProps(t);

  const selectedType =
    value == TransactionType.fixedExpense ? TransactionType.expense : value;

  return (
    <div
      role="group"
      aria-label={t("modal.transaction.type")}
      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
    >
      {OPTIONS.map(({ type, label }) => {
        const { icon: Icon, cls } =
          transactionProps[
            type === TransactionType.expense
              ? TransactionType.fixedExpense
              : type
          ];
        const selected = selectedType == type;

        return (
          <button
            key={type}
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(type)}
            className={cn(
              "flex items-center sm:flex-col justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-medium text-muted-foreground transition cursor-pointer disabled:cursor-default",
              selected ? cn(cls, "border-current") : "disabled:opacity-40",
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{t(label)}</span>
          </button>
        );
      })}
    </div>
  );
}
