import { useState } from "react";
import { fields, limits, ratings, validate, type District, type Draft } from "@/lib/districts";

export function DistrictForm({ district, save, cancel, busy, error }: {
  district?: District; save: (data: Draft) => void; cancel: () => void;
  busy: boolean; error: string;
}) {
  const [warning, setWarning] = useState("");
  return <form className="space-y-3" noValidate onChange={() => setWarning("")}
    onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const data = Object.fromEntries([...values].map(([key, value]) =>
        [key, key in fields ? String(value).trim() : Number(value)])) as Draft;
      const issue = validate(data);
      setWarning(issue);
      if (!issue) save(data);
    }}>
    <h2 className="text-xl font-semibold">{district ? "Изменить район" : "Новый район"}</h2>
    {(Object.keys(fields) as (keyof typeof fields)[]).map(key =>
      <label key={key} className="block">{fields[key]}
        {key === "name" || key === "search_url"
          ? <input name={key} required maxLength={limits[key]} defaultValue={district?.[key]}
              placeholder={key === "search_url" ? "https://spb.cian.ru/…" : "Например, Приморский"} />
          : <textarea name={key} required maxLength={limits[key]} defaultValue={district?.[key]} />}
      </label>)}
    <label className="block">Средняя аренда в месяц, ₽
      <input type="number" inputMode="numeric" name="rent" required min={1} max={1000000} defaultValue={district?.rent} />
    </label>
    <fieldset className="space-y-2"><legend>Оценки от 1 до 5</legend>
      {(Object.keys(ratings) as (keyof typeof ratings)[]).map(key =>
        <label key={key} className="grid grid-cols-[1fr_80px] items-center">{ratings[key]}
          <select name={key} required defaultValue={district?.[key] ?? ""}>
            <option value="">—</option>
            {[1,2,3,4,5].map(n => <option key={n}>{n}</option>)}
          </select>
        </label>)}
    </fieldset>
    {(warning || error) && <p role="alert" className="text-danger">{warning || error}</p>}
    <div className="flex gap-2">
      <button disabled={busy} className="grow bg-lime">Сохранить</button>
      <button disabled={busy} type="button" onClick={cancel}>Отмена</button>
    </div>
  </form>;
}
