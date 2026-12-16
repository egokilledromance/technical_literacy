import { expect, test } from "vitest";
import { validate, message } from "@/lib/districts";

const valid = {
  name: "Учебный", rent: 40000, description: "Проверка", pros: "Парк", cons: "Шум",
  search_url: "https://spb.cian.ru/cat.php", prices: 3, greenery: 5,
  infrastructure: 2, transport: 4, safety: 1,
};
test("допустимые поля района", () => expect(validate(valid)).toBe(""));
test.each([
  { name: " " }, { description: "\n" }, { rent: 0 }, { rent: 1.5 }, { rent: 1000001 },
  { transport: 6 }, { prices: 0 }, { cons: "я".repeat(501) },
  { search_url: "https://avito.ru.example.org/" }, { search_url: "javascript:void(0)" },
])("отклоняем неверное поле %o", patch => {
  expect(validate({ ...valid, ...patch })).not.toBe("");
});
test("ошибки объясняют следующее действие", () => {
  expect(message("23505")).toContain("название");
  expect(message("23503")).toContain("избранным");
  expect(message("PGRST116")).not.toContain("PGRST");
});
