import { expect, test } from "@playwright/test";

const views = [
  ["home","success","/","С чего начнём?"],
  ["budget","choice","/?screen=budget","Ваш предел в месяц"],
  ["budget","error","/?screen=budget&state=error","Не удалось применить бюджет"],
  ["budget","success","/?screen=budget&state=success","Бюджет принят"],
  ["places","success","/?screen=places&state=success","ИТМО · Ломоносова 9"],
  ["places","error","/?screen=places&state=error","Не удалось загрузить"],
  ["places","empty","/?screen=places&state=empty","Пока нет мест"],
  ["places","loading","/?screen=places&state=loading","Загружаем места"],
  ["places","add","/?screen=places&state=add","Адрес"],
  ["places","invalid","/?screen=places&state=invalid","Введите адрес"]
] as const;

for (const width of [375, 768, 1440]) {
  test(`КТ-2 · состояния при ширине ${width}`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 812 });
    for (const [screen, state, url, text] of views) {
      await page.goto(url);
      await expect(page.getByText(text, { exact: false }).first()).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll("html, main, main *")]
          .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
          .map(el => el.tagName + "." + el.className));
      expect(overflow, url).toEqual([]);
      const collisions = await page.locator("main").evaluate(main =>
        [main, ...main.querySelectorAll(".scroll, .actions, .places")].some(container =>
          [...container.children].some((el, i, all) =>
            i > 0 && el.getBoundingClientRect().top < all[i-1].getBoundingClientRect().bottom - 1)));
      expect(collisions, url).toBe(false);
      if (process.env.HOOD_SHOTS === "1" && (width === 375 || state === "success" || state === "choice")) {
        await page.screenshot({ path: `docs/screens/${screen}-${state}-${width}.png` });
      }
    }
  });
}

test("Бюджет → точки → назад, повтор и ввод адреса", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name });
  await page.goto("/?screen=budget&state=error");
  await button("Повторить").click();
  await expect(page.getByText("Точка 1")).toBeVisible();
  await button("Назад").click();
  await button("35 000 ₽").click();
  await button("Продолжить").click();
  await button("Назад").click();
  await expect(page.locator("output")).toHaveText("До 35 000 ₽");
  await page.goto("/?screen=places&state=error");
  await button("Повторить").click();
  await expect(page.getByText("Точка 2")).toBeVisible();
  await page.goto("/?screen=places&state=empty");
  await button("Добавить точку").click();
  await button("Добавить").click();
  const error = page.locator("form").getByRole("alert");
  await expect(error).toBeVisible();
  await expect(error).toHaveText("Введите адрес, чтобы добавить точку.");
  await page.getByLabel("Адрес").fill("Учебная улица, 5");
  await button("Добавить").click();
  await expect(page.getByText("Учебная улица, 5")).toBeVisible();
  await expect(page.getByText("Точка 2")).toHaveCount(0);
});
