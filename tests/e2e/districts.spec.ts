import { test, expect } from "@playwright/test";

test("Мой выбор открывается с главной и позволяет вернуться", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Мой выбор" }).click();
  await expect(page).toHaveURL(/\/districts$/);
  await expect(page.getByRole("heading", { name: "Мой выбор" })).toBeVisible();
  await expect(page.getByText(/База районов ещё не подключена|Войди, чтобы посмотреть/)).toBeVisible();
  await page.getByRole("link", { name: /Главная/ }).click();
  await expect(page.getByRole("heading", { name: "С чего начнём?" })).toBeVisible();
});
