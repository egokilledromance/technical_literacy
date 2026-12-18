import { useEffect, useState } from "react";
import { useAnswers } from "./budget-provider";
import Link from "next/link";
import { habits, rank } from "@/lib/match";
import { Button } from "@/components/ui/button";

export const steps = ["about", "habits", "confirm", "loading", "results"];
export function Match({ step, go, limit, places }: {
  step: string; go: (path: string) => void; limit: number; places: string[];
}) {
  const {selected, setSelected, note, setNote} = useAnswers();
  const [draft, setDraft] = useState(selected);
  const open = (screen: string) => go("/?screen=" + screen);
  const back = step === "about" ? "places" : step === "habits" && !selected.length ? "about" : "confirm";
  useEffect(() => {
    if (step !== "loading") return;
    const id = setTimeout(() => window.history.replaceState(null, "", "/?screen=results"), 650);
    return () => clearTimeout(id);
  }, [step]);
  const answers = rank(limit, places, selected, note);
  const edit = () => { setDraft(selected); open("habits"); };
  const confirmation = step === "confirm";
  const results = step === "results";
  return <>
    <header>
      <button onClick={() => open(confirmation ? "about" : back)}>‹ Назад</button>
      {step === "loading" && <button className="wordmark" onClick={() => go("/")}>HooD</button>}
    </header>
    <section key={step} className="scroll match">
      {step === "loading" ? <p role="status" className="my-44 text-center">Подбираем районы для тебя…</p> :
      results ? <>
        <h1>Районы для тебя</h1>
        <p>Первые три — рекомендации. Учебные цены, время и отзывы. Оценка по бюджету, маршруту и привычкам.</p>
        {answers.map(d => <details key={d.name}>
          <summary>
            <strong>{d.name} район <span>{d.score}%</span></strong>
            <div>маршрут от учёбы до метро <span>{d.minutes ? d.minutes + " мин" : "нет данных"}</span></div>
            <div>парки, сады, скверы <span>{d.parks} зон</span></div>
            <div>м. {d.metro} <span>{d.rent.toLocaleString("ru-RU")} ₽ / мес.</span></div>
          </summary>
          <p><b>Почему подходит</b> · {d.rent <= limit ? "В пределах бюджета" : "Выше бюджета"}.
            {" "}{d.matches.map(i => habits[i]).join(". ") || "Совпадений по привычкам пока нет."}</p>
          <p><b>Обрати внимание</b> · {d.caution}.</p>
          <p><b>Пример отзыва</b> · «{d.review}»</p>
          <Link href={"/districts?area=" + encodeURIComponent(d.name)}>К избранному →</Link>
          <a href={d.url} target="_blank" rel="noopener noreferrer">Искать квартиру ↗</a>
        </details>)}
      </> : step === "habits" ? <>
        <h1>Выбери привычки</h1>
        <p>Что из прежней жизни тебе особенно хочется сохранить? Выбери примеры, которые близки к твоей жизни.</p>
        {habits.map((text, i) => <button key={text} aria-pressed={draft.includes(i)}
          onClick={() => setDraft(draft.includes(i) ? draft.filter(v => v !== i) : [...draft, i])}>{text}</button>)}
      </> : <>
        <h1>{confirmation ? "Приятно познакомиться!" : "Расскажи о себе"}</h1>
        <p>{confirmation ? "Нам приятно узнать тебя лучше! Проверь выбранные тобой привычки или дополни недостающие." :
          "Что из прежней жизни тебе особенно хочется сохранить? Выбери из списка примеров привычек или напиши пару слов о себе."}</p>
        <textarea value={note} onChange={e => setNote(e.target.value)} aria-label="О себе" maxLength={500}
          placeholder="Напиши пару строк. Например, про свой распорядок дня" />
        <button className="pick" onClick={edit}>выбрать из списка →</button>
        <div className="bubbles">{selected.map(i => <span key={i}>{habits[i]}</span>)}</div>
      </>}
    </section>
    {step === "habits" && <Button variant="outline" className="continue" disabled={!draft.length && !note.trim()}
      onClick={() => {setSelected(draft); open("confirm");}}>Выбрать</Button>}
    {(confirmation || (step === "about" && !!(note.trim() || selected.length))) &&
      <Button variant="outline" className="continue" disabled={!selected.length && !note.trim()}
        onClick={() => open(confirmation ? "loading" : "confirm")}>Продолжить</Button>}
  </>;
}
