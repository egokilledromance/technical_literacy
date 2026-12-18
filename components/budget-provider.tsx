"use client";

import { examples } from "./places";
import { createContext, useContext, useState, type ReactNode } from "react";

function useSurveyState() {
  const [selected, setSelected] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [places, setPlaces] = useState(examples);
  return { places, setPlaces, selected, setSelected, note, setNote };
}

const Answers = createContext<ReturnType<typeof useSurveyState> | null>(null);
export function useAnswers() {
  const state = useContext(Answers);
  if (!state) throw new Error("Для анкеты нужен BudgetProvider");
  return state;
}

type BudgetState = [string, (limit: string) => void];
const BudgetContext = createContext<BudgetState | null>(null);

export function BudgetProvider({ children }: { children: ReactNode }) {
  const budget = useState("40 000");
  const answers = useSurveyState();
  return <BudgetContext.Provider value={budget}><Answers.Provider value={answers}>{children}</Answers.Provider></BudgetContext.Provider>;
}

export function useBudget() {
  const budget = useContext(BudgetContext);
  if (!budget) throw new Error("Для выбора бюджета нужен BudgetProvider");
  return budget;
}
