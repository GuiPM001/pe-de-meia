"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface ModalContainerProps {
  children: React.ReactNode;
  open: boolean;
  onClose: () => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function ModalContainer({
  children,
  open,
  onClose,
}: ModalContainerProps) {
  const reduceMotion = useReducedMotion();

  const handleBackdropClick = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>
  ) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed left-0 top-0 flex h-full min-h-screen bg-gray-800/75 w-full items-center justify-center z-50"
          onClick={handleBackdropClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
        >
          <motion.div
            className="w-11/12 max-w-[570px] rounded-xl p-6 lg:py-6 lg:px-8 bg-white overflow-y-auto max-h-11/12"
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }
            }
            transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE_OUT }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
