import { test, expect } from "@playwright/test";

for (const width of [375, 1280]) {
  test(`Главная → бюджет → назад при ширине ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const phone = page.getByRole("main");
    await expect(phone).toHaveCSS("width", "375px");
    expect((await phone.boundingBox())!.x).toBeCloseTo((width - 375) / 2);
    const title = page.getByRole("heading", { name: "С чего начнём?" });
    await expect(title).toBeVisible();
    await page.getByRole("button", { name: "Подобрать район" }).click();
    await expect(page.getByRole("heading", { name: "Сколько на аренду?" })).toBeVisible();
    const limit = page.locator("output");
    await expect(limit).toHaveText("До 40 000 ₽");
    for (const amount of ["30 000", "40 000", "35 000"]) {
      await page.getByRole("button", { name: amount + " ₽" }).click();
      await expect(limit).toHaveText("До " + amount + " ₽");
    }
    await page.getByRole("button", { name: "Назад" }).click();
    await expect(title).toBeVisible();
    await page.getByRole("button", { name: "Районы", exact: true }).click();
    await expect(limit).toHaveText("До 35 000 ₽");
    await page.getByRole("button", { name: "Главная" }).click();
    await expect(title).toBeVisible();
  });
}

test("сервер доступен без ключей", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ ok: true });
});
