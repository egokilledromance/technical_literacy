"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";

const tabs = [
  ["home", "Главная"], ["areas", "Районы"],
  ["collection", "Подборка"], ["profile", "Мой выбор"],
] as const;
const hint = "Выберите район или подготовьтесь к\u00a0просмотру уже найденной квартиры.";
const amounts = ["30 000", "35 000", "40 000"];

function Icon({ name }: { name: typeof tabs[number][0] }) {
  return <Image src={`/hood/${name}.svg`} width={22} height={22} alt="" unoptimized />;
}

export default function Home() {
  const [budget, setBudget] = useState(false);
  const [limit, setLimit] = useState("40 000");
  const home = () => setBudget(false);
  const choose = () => {
    setLimit("40 000");
    setBudget(true);
  };

  return (
    <main className="phone">
      <div className="status" aria-hidden="true">9:41<span><i /><i /><i /></span></div>
      <header>
        {budget && <button onClick={home}>‹&nbsp; Назад</button>}
        <button className="wordmark" onClick={home}>HooD</button>
        {!budget && <span>Санкт-Петербург</span>}
      </header>
      <section key={String(budget)} className="scroll" aria-labelledby="title">
        <div className="intro" aria-live="polite">
          <p>{budget ? "Подбор района" : "Мой переезд"}</p>
          <h1 id="title">{budget ? "Сколько на аренду?" : "С чего начнём?"}</h1>
          {budget && <p>Для примера смотрим долгосрочную аренду в Санкт-Петербурге.</p>}
        </div>
        {budget ? (
          <>
            <div className="limit">
              Ваш предел в месяц
              <output>До {limit} ₽</output>
            </div>
            <div className="amounts" role="group" aria-label="Бюджет на месяц">
              {amounts.map(amount => (
                <button key={amount} aria-pressed={limit === amount} onClick={() => setLimit(amount)}>
                  {amount} ₽
                </button>
              ))}
            </div>
            <p className="note">Платежи при заселении можно проверить отдельно по&nbsp;каждой квартире.</p>
          </>
        ) : (
          <div className="actions">
            <button onClick={choose} aria-label="Подобрать район">
              <Icon name="areas" />
              Подобрать район
              <span>{hint}</span>
            </button>
            <button disabled aria-label="Проверить адрес">
              <Icon name="collection" />
              Проверить адрес
              <span>{hint}</span>
            </button>
          </div>
        )}
      </section>
      {budget && <Button variant="outline" className="continue" disabled>Продолжить</Button>}
      <nav aria-label="Основная навигация">
        {tabs.map(([icon, label]) => (
          <button key={icon} aria-current={icon === (budget ? "areas" : "home") ? "page" : undefined}
            disabled={icon === "collection" || icon === "profile"}
            onClick={icon === "home" ? home : choose}>
            <span><Icon name={icon} /></span>{budget && icon === "collection" ? "Квартиры" : label}
          </button>
        ))}
      </nav>
    </main>
  );
}
