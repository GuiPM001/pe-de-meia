"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { currencyNumber } from "@/core/utils/numberFormat";
import { cn } from "@/lib/utils";

interface AnimatedCurrencyProps {
  value: number;
  hold?: boolean;
  className?: string;
  format?: (value: number) => string;
}

export default function AnimatedCurrency({
  value,
  hold = false,
  className,
  format = currencyNumber,
}: AnimatedCurrencyProps) {
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(value);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const show = (n: number) => {
      displayRef.current = n;
      setDisplay(n);
    };

    if (hold) return;

    if (reduceMotion || displayRef.current === value) {
      show(value);
      return;
    }

    const controls = animate(displayRef.current, value, {
      duration: 0.4,
      onUpdate: show,
    });

    return () => controls.stop();
  }, [value, hold, reduceMotion]);

  return (
    <span className={cn("tabular-nums", className)}>{format(display)}</span>
  );
}
