import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import IconButton from "@/components/ui/iconButton";
import { getMonthNameByDate } from "@/core/utils/date";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMonth } from "@/app/context/MonthContext";
import { useTransaction } from "@/app/context/TransactionContext";
import { useProfile } from "@/app/context/ProfileContext";
import "@/core/utils/date.extensions";

const SLIDE_PX = 28;

// direction: 1 = avançou no tempo (novo título entra pela direita),
// -1 = voltou (entra pela esquerda).
const titleVariants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * SLIDE_PX }),
  center: { opacity: 1, x: 0 },
  exit: (direction: number) => ({ opacity: 0, x: -direction * SLIDE_PX }),
};

export default function MonthSelector() {
  const { months, monthSelected, selectMonth, hasNextMonth, hasPreviousMonth } = useMonth();
  const { transactions, getTransactions } = useTransaction();
  const { profile } = useProfile();

  const reduceMotion = useReducedMotion();

  const [year, month] = monthSelected.id.split("-").map(Number);

  // Ids são ISO (YYYY-MM-01), então a comparação de strings segue a ordem do tempo.
  const previousId = useRef(monthSelected.id);
  const direction = useRef<1 | -1>(1);

  if (previousId.current !== monthSelected.id) {
    direction.current = monthSelected.id > previousId.current ? 1 : -1;
    previousId.current = monthSelected.id;
  }

  useEffect(() => {
    if (!months.length || !monthSelected?.id || !profile?._id) return;

    if (transactions === null || transactions[0]?.idMonth !== monthSelected.id) {
      getTransactions(monthSelected.id);
    }
  }, [monthSelected, profile?._id, months]);

  useEffect(() => {
    const idMonth = new Date(
      new Date().getFullYear(),
      new Date().getUTCMonth(),
      1,
    ).toISODateString();

    selectMonth(idMonth);
  }, []);

  const shiftMonth = (d: number) => {
    const nextDate = new Date(year, month - 1 + d, 1);
    const idMonth = nextDate.toISODateString();

    selectMonth(idMonth);
  };

  const showPrev = hasPreviousMonth(year, month);
  const showNext = hasNextMonth(year, month);

  return (
    <div className="flex items-center justify-center relative">
      {showPrev && (
        <IconButton
          className="absolute left-14 animate-fade-in active:scale-90"
          onClick={() => shiftMonth(-1)}
        >
          <ChevronLeft className="w-5 h-5" />
        </IconButton>
      )}

      <div className="relative overflow-hidden px-1">
        <AnimatePresence mode="popLayout" initial={false} custom={direction.current}>
          <motion.h2
            key={monthSelected.id}
            custom={direction.current}
            variants={titleVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
            }
            className="font-display text-xl font-bold text-foreground capitalize"
          >
            {getMonthNameByDate(monthSelected.id)}{" "}
            <span className="text-muted-foreground font-medium">
              {monthSelected.id.split("-")[0]}
            </span>
          </motion.h2>
        </AnimatePresence>
      </div>

      {showNext && (
        <IconButton
          className="absolute right-14 animate-fade-in active:scale-90"
          onClick={() => shiftMonth(1)}
        >
          <ChevronRight className="w-5 h-5" />
        </IconButton>
      )}
    </div>
  );
}
