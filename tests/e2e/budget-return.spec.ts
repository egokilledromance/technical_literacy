import { expect, test } from "@playwright/test";

test("Мой выбор сохраняет бюджет при возврате через главную", async ({ page }) => {
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await expect(async () => {
    await button("Подобрать район").click({ timeout: 1500 });
    await expect(page.locator("output")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 8000 });
  await button("35 000 ₽").click();
  await button("Продолжить").click();
  await expect(page.getByRole("heading", { name: "Куда ездишь?" })).toBeVisible();
  await button("Мой выбор").click();
  await page.getByRole("link", { name: /Главная/ }).click();
  await expect(async () => {
    await button("Подобрать район").click({ timeout: 1500 });
    await expect(page.locator("output")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 8000 });
  await expect(page.locator("output")).toHaveText("До 35 000 ₽");
});
