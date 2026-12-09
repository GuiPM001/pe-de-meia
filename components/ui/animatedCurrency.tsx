"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { currencyNumber } from "@/core/utils/numberFormat";
import { cn } from "@/lib/utils";

interface AnimatedCurrencyProps {
  value: number;
  hold?: boolean;
  /**
   * Enquanto true, mostra um skeleton por cima e congela o valor exibido.
   * O componente continua montado, então ao terminar de carregar a animação
   * parte do valor anterior (ex.: troca de mês na tela de finanças).
   */
  loading?: boolean;
  className?: string;
  format?: (value: number) => string;
}

export default function AnimatedCurrency({
  value,
  hold = false,
  loading = false,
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

    if (hold || loading) return;

    if (reduceMotion || displayRef.current === value) {
      show(value);
      return;
    }

    const controls = animate(displayRef.current, value, {
      duration: 0.4,
      onUpdate: show,
    });

    return () => controls.stop();
  }, [value, hold, loading, reduceMotion]);

  return (
    <span
      className={cn("tabular-nums", loading && "relative inline-block", className)}
    >
      <span className={loading ? "invisible" : undefined}>{format(display)}</span>
      {loading && <span className="skeleton absolute inset-0 rounded-md" />}
    </span>
  );
}
