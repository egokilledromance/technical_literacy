type BudgetProps = {
  limit: string;
  state: string | null;
  onSelect: (amount: string) => void;
};

export function Budget({ limit, state, onSelect }: BudgetProps) {
  return (
    <>
      <div className="limit">
        Ваш предел в месяц
        <output>До {limit} ₽</output>
      </div>
      <div className="amounts" role="group" aria-label="Бюджет на месяц">
        {["30 000", "35 000", "40 000"].map(amount => (
          <button key={amount} aria-pressed={limit === amount} onClick={() => onSelect(amount)}>
            {amount} ₽
          </button>
        ))}
      </div>
      <p className="note">Платежи при заселении можно проверить отдельно по&nbsp;каждой квартире.</p>
      {state === "error" && <p role="alert">Не удалось применить бюджет. Попробуйте ещё раз.</p>}
      {state === "success" && <p className="message" role="status">Бюджет принят. Теперь укажите места поездок.</p>}
    </>
  );
}
