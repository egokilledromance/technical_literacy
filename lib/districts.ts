export const ratings = {
  transport: "Транспорт", safety: "Безопасность", prices: "Цены",
  greenery: "Зелень", infrastructure: "Инфраструктура",
};
export const fields = {
  name: "Название района", description: "Описание", pros: "Плюсы",
  cons: "Минусы", search_url: "Ссылка на поиск квартиры",
};
export const limits = { name: 80, description: 1000, pros: 500, cons: 500, search_url: 2048 };
export type Draft = Record<keyof typeof fields, string> &
  Record<keyof typeof ratings | "rent", number>;
export type District = Draft & { id: string; city: string };

export function validate(data: Draft) {
  for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
    if (!data[key].trim()) return "Заполни поле «" + fields[key] + "».";
    if (data[key].length > limits[key]) return "Сократи поле «" + fields[key] + "».";
  }
  if (!Number.isInteger(data.rent) || data.rent < 1 || data.rent > 1000000)
    return "Укажи аренду от 1 до 1 000 000 ₽ целыми рублями.";
  for (const key of Object.keys(ratings) as (keyof typeof ratings)[]) {
    if (![1, 2, 3, 4, 5].includes(data[key])) return "Выбери все оценки от 1 до 5.";
  }
  if (!/^https:\/\/(www\.|spb\.)?(avito|cian)\.ru\/\S*$/.test(data.search_url))
    return "Вставь ссылку на поиск с https://www.avito.ru/ или https://spb.cian.ru/.";
  return "";
}

export function message(code?: string) {
  switch (code) {
    case "23505": return "Такой район уже есть. Проверь название или обнови список.";
    case "23503": return "Район связан с избранным. Убери его из своего списка. Если его сохранил кто-то ещё, удалить район нельзя.";
    case "23514": return "Проверь цену, оценки и ссылку на поиск.";
    case "42501": return "Недостаточно прав. Проверь, под какой ролью ты вошёл.";
    case "PGRST116": return "Запись недоступна. Обнови список и проверь права.";
    default: return "Не удалось получить ответ. Проверь подключение и повтори попытку.";
  }
}
