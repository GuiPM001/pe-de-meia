"use client";

import { ReactNode, useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface TabPaneProps {
  active: boolean;
  direction: 1 | -1;
  children: ReactNode;
}

const OFFSET_PX = 24;

export default function TabPane({ active, direction, children }: TabPaneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const wasActive = useRef(active);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const justActivated = active && !wasActive.current;
    wasActive.current = active;

    if (!justActivated || reduceMotion || !ref.current) return;

    const controls = animate(
      ref.current,
      { opacity: [0, 1], x: [direction * OFFSET_PX, 0] },
      { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    );

    return () => controls.stop();
  }, [active, direction, reduceMotion]);

  return (
    <div ref={ref} className={active ? "block" : "hidden"}>
      {children}
    </div>
  );
}
