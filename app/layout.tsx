import { BudgetProvider } from "@/components/budget-provider";
import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "HooD · Подбор района",
  description: "Выбор района для переезда в Санкт-Петербург.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body><BudgetProvider>{children}</BudgetProvider></body>
    </html>
  );
}
