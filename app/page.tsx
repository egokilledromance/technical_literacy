"use client";

import { Suspense } from "react";
import Image from "next/image";
import { useBudget, useAnswers } from "@/components/budget-provider";
import { useRouter, useSearchParams } from "next/navigation";
import { Match, steps } from "@/components/match";
import "./match.css";
import { Places } from "@/components/places";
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
  const router = useRouter();
  const params = useSearchParams();
  const state = params.get("state");
  const visits = params.get("screen") === "places";
  const survey = visits || params.get("screen") === "budget";
  const {places, setPlaces} = useAnswers();
  const openPlaces = (view: string) => go("/?screen=places&state=" + view);
  const [limit, setLimit] = useBudget();
  const screen = params.get("screen") ?? "";
  const matching = steps.includes(screen);
  const home = () => go("/");
  const choose = () => go("/?screen=budget");

  return (
    <main className="phone">
      <div className="status" aria-hidden="true">9:41<span><i /><i /><i /></span></div>
      {matching ? <Match step={screen} go={go} limit={Number(limit.replace(" ", ""))} places={places} /> : <>
      <header>
        {survey && <button onClick={visits ? choose : home}>‹&nbsp; Назад</button>}
        <button className="wordmark" onClick={home}>HooD</button>
        {!survey && <span>Санкт-Петербург</span>}
      </header>
      <section key={params.get("screen")} className="scroll" aria-labelledby="title">
        <div className="intro" aria-live="polite">
          <p>{survey ? "Подбор района" : "Мой переезд"}</p>
          <h1 id="title">{visits ? "Куда ездишь?" : survey ? "Сколько на аренду?" : "С чего начнём?"}</h1>
          {visits ? <p className="places-hint">Ты можешь добавить места, в которых бываешь регулярно, с помощью ввода адреса или выбором точки на карте.</p> : survey && <p>Для примера смотрим долгосрочную аренду в Санкт-Петербурге.</p>}
        </div>
        {visits ? (
          <Places state={state} places={places} onChange={setPlaces} open={openPlaces} />
        ) : survey ? (
          <Budget limit={limit} state={state} onSelect={amount => {
            setLimit(amount);
            if (state) choose();
          }} />
        ) : <Start choose={choose} />}
      </section>
      {visits ? (
        <Button variant="outline" className="continue" disabled={(state !== null && state !== "success") || !places.length} onClick={() => go("/?screen=about")}>Продолжить</Button>
      ) : survey && (
        <Button variant="outline" className="continue" onClick={() => openPlaces("success")}>
          {state === "error" ? "Повторить" : "Продолжить"}
        </Button>
      )}
      </>}
      {(!matching || screen === "results") && <nav aria-label="Основная навигация">
        {tabs.map(([icon, label]) => (
          <button key={icon} aria-current={icon === (survey || matching ? "areas" : "home") ? "page" : undefined}
            disabled={icon === "collection"}
            onClick={icon === "profile" ? () => router.push("/districts") : icon === "home" ? home : choose}>
            <span><Icon name={icon} /></span>{(survey || matching) && icon === "collection" ? "Квартиры" : label}
          </button>
        ))}
      </nav>}
    </main>
  );
}

export default function Home() {
  return <Suspense fallback={<p>Открываем HooD…</p>}><Survey /></Suspense>;
}
