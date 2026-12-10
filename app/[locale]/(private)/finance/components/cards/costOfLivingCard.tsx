import React from "react";
import { Clock, House } from "lucide-react";
import { useMonth } from "@/app/context/MonthContext";
import { useProfile } from "@/app/context/ProfileContext";
import { TransactionType } from "@/core/enums/transactionType";
import AnimatedCurrency from "@/components/ui/animatedCurrency";
import { SummarySection } from "../summarySection";
import { useMonthSummary } from "../../hooks/useMonthSummary";
import { useTranslation } from "next-i18next";
import { getTransactionProps } from "@/core/constants/transactionProps";
import { cn } from "@/lib/utils";

const T = "monthSummary.costOfLiving";

export function CostOfLivingCard() {
  const { t } = useTranslation();

  const { monthSelected } = useMonth();
  const { profile } = useProfile();
  const { totalsByType, isLoading, getMonthDays } = useMonthSummary();

  const { futureDays } = getMonthDays(monthSelected?.id);
  const fixed = totalsByType[TransactionType.fixedExpense] ?? 0;
  const daily = totalsByType[TransactionType.daily] ?? 0;
  const costOfLiving = fixed + daily + (profile.dailyCost ?? 0) * futureDays;

  const transactionProps = getTransactionProps(t);

  const transactionIcon = (type?: TransactionType) => {
    const iconClass = "h-3 w-3";
    const spanClass = "flex h-6 w-6 items-center justify-center rounded-md shrink-0";
    
    if (!type) {
      const cls = "border border-dashed border-muted-foreground/40 text-muted-foreground/70";
      return (
        <span className={cn(spanClass, cls)}>
          <Clock className={iconClass} />
        </span>
      );
    }

    const Icon = transactionProps[type].icon;
    const cls = transactionProps[type].cls;

    return (
      <span className={cn(spanClass, cls)}>
        <Icon className={iconClass} />
      </span>
    );
  };

  return (
    <SummarySection title={t(`${T}.title`)}>
      <div className="bg-card border rounded-2xl p-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium">
            <House className="h-4 w-4 shrink-0 text-muted-foreground" />
            {t(`${T}.label`)}
          </p>
          <div className="mt-2 flex flex-row gap-1 items-center">
            {transactionIcon(TransactionType.fixedExpense)} +
            {transactionIcon(TransactionType.daily)} +
            {transactionIcon()}
          </div>
        </div>
        <p className="shrink-0 font-display text-lg font-bold tabular-nums">
          <AnimatedCurrency value={costOfLiving} loading={isLoading} />
        </p>
      </div>
    </SummarySection>
  );
}
