export const habits = [
  "Утренняя пробежка в парке", "Возвращение домой поздней ночью",
  "Встречи с друзьями рядом с домом", "Живописный пеший маршрут от университета до дома",
  "Прогулка пешком от бара до дома", "Поход в картинную галерею на выходных",
  "Шоппинг на выходных", "Жизнь рядом с природой", "Жизнь рядом с водой",
  "Маршрут от дома до учёбы меньше 30 минут пешком", "Рядом есть ветеринарный магазин",
];

export const areas = [
  ["Центральный","Владимирская",37000,11,11,[1,2,3,4,5,9],"Вечером шумно","Иду на занятия пешком, а на выходных заглядываю в галереи.","centralnyy-04133"],
  ["Адмиралтейский","Технологический институт",39000,12,17,[2,3,5,8,9],"Много туристов","Люблю гулять вдоль каналов после работы.","admiralteyskiy-04150"],
  ["Фрунзенский","Волковская",32000,5,23,[1,2,6,9,10],"Проверь расстояние до метро","Магазины рядом, до центра добираюсь на метро.","frunzenskiy-04134"],
  ["Калининский","Академическая",39000,12,31,[0,6,7,10],"Дольше ехать в центр","По утрам бегаю в парке.","kalininskiy-04147"],
  ["Петроградский","Спортивная",39000,12,21,[0,2,3,5,8],"Проверь стоимость аренды","Часто гуляю у воды.","petrogradskiy-04138"],
  ["Василеостровский","Василеостровская",32000,12,28,[0,3,5,8],"Уточни ночной маршрут","На острове много мест для прогулок.","vasileostrovskiy-04149"],
  ["Выборгский","Лесная",32000,12,34,[0,6,7,10],"Далеко до центра пешком","До парка можно дойти пешком.","vyborgskiy-04148"]
] as const;

export function rank(limit: number, places: string[], selected: number[], note: string) {
  const central = places.some(p => /невский|ломоносова|итмо/i.test(p));
  const walking = /пеш|ходить/i.test(note) || selected.includes(9);
  return areas.map(([name, metro, rent, parks, time, tags, caution, review, slug]) => {
    const matches = selected.filter(id => tags.some(tag => tag === id));
    const minutes = central ? time : null;
    const cost = rent <= limit ? 50 : Math.max(0, 30 - (rent - limit) / 500);
    const fit = selected.length ? 30 * matches.length / selected.length : 15;
    const travel = minutes ? Math.max(0, 20 - minutes / (walking ? 1.5 : 3)) : 0;
    return { url: `https://spb.cian.ru/snyat-kvartiru-sankt-peterburg-${slug}/`, name, metro, rent, parks, minutes, matches, caution, review,
      score: Math.round(cost + fit + travel) };
  }).sort((a,b) => b.score - a.score || a.rent - b.rent);
}
