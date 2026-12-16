"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Budget } from "@/components/budget";
import { Button } from "@/components/ui/button";

const tabs = [
  ["home", "Главная"], ["areas", "Районы"],
  ["collection", "Подборка"], ["profile", "Мой выбор"],
] as const;

function Icon({ name }: { name: typeof tabs[number][0] }) {
  return <Image src={`/hood/${name}.svg`} width={22} height={22} alt="" unoptimized />;
}

function Start({ choose }: { choose: () => void }) {
  return (
    <div className="actions">
      <button onClick={choose} aria-label="Подобрать район">
        <Icon name="areas" />
        Подобрать район
        <span>Выберите район для жизни по личным предпочтениям</span>
      </button>
      <button disabled>
        <Icon name="collection" />
        Проверить адрес
        <span>Проверьте район квартиры, вставив ссылку на объявление</span>
      </button>
      <button disabled>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="11" cy="11" r="9" />
          <path d="M11 5v6l4 4" />
        </svg>
        Переезд срочно!
        <span>Получите шорт-лист вопросов, которые стоит задать собственнику при просмотре</span>
      </button>
    </div>
  );
}

function go(url: string) {
  window.history.pushState(null, "", url);
}

function Survey() {
  const params = useSearchParams();
  const state = params.get("state");
  const budget = params.get("screen") === "budget";
  const [limit, setLimit] = useState("40 000");
  const home = () => go("/");
  const choose = () => go("/?screen=budget");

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
          <Budget limit={limit} state={state} onSelect={amount => {
            setLimit(amount);
            if (state) choose();
          }} />
        ) : <Start choose={choose} />}
      </section>
      {budget && (
        <Button variant="outline" className="continue" onClick={() => go("/?screen=budget&state=success")}>
          {state === "error" ? "Повторить" : "Продолжить"}
        </Button>
      )}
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

export default function Home() {
  return <Suspense fallback={<p>Открываем HooD…</p>}><Survey /></Suspense>;
}
