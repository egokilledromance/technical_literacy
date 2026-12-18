import { test, expect } from "@playwright/test";

test("От бюджета до подходящего района, отзыва и поиска жилья", async ({page}) => {
  await page.setViewportSize({width:375, height:812});
  const click = (name:string) => page.getByRole("button",{name,exact:true}).click();
  await page.goto("/");
  await click("Подобрать район");
  await click("35 000 ₽");
  await click("Продолжить");
  await page.getByText("+ Добавить точку").click();
  await page.getByLabel("Адрес").fill("Азбука Вкуса · Невский просп., 114-116");
  await click("Добавить");
  await expect(page.getByText(/Азбука Вкуса/)).toBeVisible();
  await click("Продолжить");
  await page.getByLabel("О себе").fill("Хожу пешком");
  await click("выбрать из списка →");
  await click("Возвращение домой поздней ночью");
  await click("Выбрать");
  await expect(page.getByText("Возвращение домой поздней ночью")).toBeVisible();
  await expect(page.getByLabel("О себе")).toHaveValue("Хожу пешком");
  await click("Продолжить");
  const cards = page.locator("details");
  await expect(cards).toHaveCount(7);
  const first = cards.first();
  await expect(first).toContainText("Фрунзенский район");
  await expect(first).toContainText(/32\s000 ₽/);
  await first.locator("summary").click();
  await expect(first.getByText(/В пределах бюджета/)).toBeVisible();
  await expect(first.getByText(/Магазины рядом/)).toBeVisible();
  await expect(first.getByText("Искать квартиру ↗")).toHaveAttribute("href",
    "https://spb.cian.ru/snyat-kvartiru-sankt-peterburg-frunzenskiy-04134/");
  await first.getByText("К избранному →").click();
  await expect(page.getByRole("heading",{name:"Мой выбор"})).toBeVisible();
  expect(new URL(page.url()).searchParams.get("area")).toBe("Фрунзенский");
  // Только браузерный тест. Ответы Supabase заменены локальными примерами.
  const user = { id: "mover", email: "mover@example.invalid" };
  const district = {id:"1",name:"Фрунзенский",rent:32000,
    search_url:"https://spb.cian.ru/snyat-kvartiru-sankt-peterburg-frunzenskiy-04134/"};
  let saved = false;
  await page.route("https://*.supabase.co/**", async route => {
    const req = route.request();
    const path = new URL(req.url()).pathname;
    const respond = (json:unknown) => route.fulfill({ json });
    if (path === "/auth/v1/token") return respond({ user, expires_in:3600,
      access_token:"fixture", refresh_token:"fixture", token_type:"bearer" });
    if (path === "/auth/v1/user") return respond(user);
    if (path === "/rest/v1/profiles") return respond({role:"mover"});
    if (path === "/rest/v1/districts") return respond([district]);
    if (path === "/rest/v1/favorites") {
      if (req.method() === "POST") {
        expect(req.postDataJSON()).toEqual({district_id:district.id});
        saved = true;
        return respond({district_id:district.id});
      }
      return respond(saved ? [{district_id:district.id}] : []);
    }
    return route.abort();
  });
  await page.getByLabel("Электронная почта").fill(user.email);
  await page.getByLabel("Пароль").fill("fixture");
  await click("Войти");
  await click("В избранное");
  await expect(page.getByText("Убрать из избранного")).toBeVisible();
  await page.reload();
  await click("Избранное");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article h2")).toHaveText(district.name);
  await page.locator("summary").click();
  await expect(page.getByText("Искать квартиру ↗")).toHaveAttribute("href", district.search_url);
});