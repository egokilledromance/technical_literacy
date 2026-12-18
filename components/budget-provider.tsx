"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type BudgetState = [string, (limit: string) => void];
const BudgetContext = createContext<BudgetState | null>(null);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const budget = useState("40 000");
  return <BudgetContext.Provider value={budget}>{children}</BudgetContext.Provider>;
}

export function useBudget() {
  const budget = useContext(BudgetContext);
  if (!budget) throw new Error("Для выбора бюджета нужен BudgetProvider");
  return budget;
}
