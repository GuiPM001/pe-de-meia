export type SimulationRequest = {
  value: number;
  installments: number;
  date: string;
};

export type SimulationPurchase = {
  date: string;
  value: number;
};

export type SimulationMonth = {
  id: string;
  lowestBalance: number;
  lowestBalanceWithPurchase: number;
};

export type SimulationResult = {
  months: SimulationMonth[];
  uncoveredInstallments: number;
};
