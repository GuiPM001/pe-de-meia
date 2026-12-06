"use client";

import SimulationModal from "@/components/modals/simulationModal";
import React, { createContext, useState, ReactNode, useContext } from "react";

interface SimulationModalContextProps {
  open: boolean;
  openModal: () => void;
}

const SimulationModalContext = createContext<SimulationModalContextProps>({
  open: false,
  openModal: () => {},
});

export const SimulationModalProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <SimulationModalContext.Provider
      value={{ open, openModal: () => setOpen(true) }}
    >
      {children}

      <SimulationModal open={open} onClose={() => setOpen(false)} />
    </SimulationModalContext.Provider>
  );
};

export const useSimulationModal = () => {
  const context = useContext(SimulationModalContext);
  return context;
};
