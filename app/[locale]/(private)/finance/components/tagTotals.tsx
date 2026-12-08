import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Tag as TagIcon } from "lucide-react";
import { useTag } from "@/app/context/TagContext";
import { useTransaction } from "@/app/context/TransactionContext";
import { Skeleton } from "@/components/ui/skeleton";
import { TransactionType } from "@/core/enums/transactionType";
import { currencyNumber } from "@/core/utils/numberFormat";
import { SummarySection } from "./summarySection";

export function TagTotals() {
  const { t } = useTranslation();
  const { tags } = useTag();
  const { transactions, isLoading } = useTransaction();

  // Income is kept apart so it is never added to what was spent
  const rows = useMemo(
    () =>
      tags
        .map((tag) => {
          const tagged = transactions?.filter((tx) => tx.idTag === tag._id) ?? [];
          let spent = 0;
          let income = 0;

          tagged.forEach((tx) => {
            if (tx.type === TransactionType.income) income += tx.value ?? 0;
            else spent += tx.value ?? 0;
          });

          return { tag, spent, income, count: tagged.length };
        })
        .filter((row) => row.count > 0)
        .sort((a, b) => b.spent - a.spent || b.income - a.income),
    [tags, transactions],
  );

  return (
    <SummarySection title={t("monthSummary.tagTotals.title")} className="space-y-2">
      <div className="bg-card border rounded-2xl divide-y">
        {isLoading ? (
          <div className="p-3.5">
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
        ) : rows.length === 0 ? (
          <p className="p-3.5 text-sm text-muted-foreground">
            {t("monthSummary.tagTotals.empty")}
          </p>
        ) : (
          rows.map(({ tag, spent, income, count }) => (
            <div
              key={tag._id}
              className="flex items-center justify-between gap-3 p-3.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0"
                  style={{ backgroundColor: `${tag.color}26`, color: tag.color }}
                >
                  <TagIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {tag.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("monthSummary.tagTotals.count", { count })}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 text-sm font-semibold tabular-nums">
                {spent > 0 && <span>{currencyNumber(spent)}</span>}
                {income > 0 && (
                  <span className="text-success">+{currencyNumber(income)}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </SummarySection>
  );
}
