import { useState } from "react";
import { Button } from "@/components/ui/button";

const examples = ["ИТМО · Ломоносова 9", "Spirit Fitness · Невский просп., 114-116"];

type PlacesProps = {
  state: string | null;
  places: string[];
  onChange: (places: string[]) => void;
  open: (state: string) => void;
};

export function Places({ state, places, onChange, open }: PlacesProps) {
  const [address, setAddress] = useState("");
  const points = state === "empty" ? [] : places;
  if (state === "loading") return <p role="status">Загружаем места поездок…</p>;
  if (state === "error") return (
    <>
      <p role="alert">Не удалось загрузить места поездок.</p>
      <Button variant="outline" onClick={() => open("success")}>Повторить</Button>
    </>
  );

  return (
    <div className="places">
      {!points.length && <p>Пока нет мест поездок. Добавьте первую точку.</p>}
      {points.map((point, index) => (
        <div className="limit" key={index}>
          Точка {index + 1}
          <strong>{point}</strong>
        </div>
      ))}
      {state === "add" || state === "invalid" ? (
        <form onSubmit={event => {
          event.preventDefault();
          if (!address.trim()) return open("invalid");
          onChange([...points, address.trim()]);
          setAddress("");
          open("success");
        }}>
          <label>Адрес
            <input autoFocus value={address} maxLength={120} placeholder="Улица и дом"
              onChange={event => setAddress(event.target.value)} />
          </label>
          {state === "invalid" && <p role="alert">Введите адрес, чтобы добавить точку.</p>}
          <Button type="submit" variant="outline">Добавить</Button>
          <Button type="button" variant="ghost" onClick={() => open(points.length ? "success" : "empty")}>Отмена</Button>
        </form>
      ) : (
        <button className="add-place" onClick={() => {
          onChange(points);
          setAddress("");
          open("add");
        }}>
          + Добавить точку
          <span>Спортзал, друзья, работа партнёра</span>
        </button>
      )}
      <button className="map" disabled>показать на карте</button>
    </div>
  );
}

export { examples };
