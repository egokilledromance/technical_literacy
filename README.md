# H∞D (HooD) · Техническая грамотность

Учебный проект о выборе района для переезда. Для локального запуска не нужны база данных, авторизация, ключи модели или файл `.env`. Сценарий продукта описан в [PRODUCT.md](PRODUCT.md).

## Первые пять минут
Понадобятся Git и Node.js 24 LTS с npm. Проверьте `node -v` (ожидается `v24.x.x`). При первом запуске из родительской папки выполните:

```text
git clone https://github.com/egokilledromance/technical_literacy.git
cd technical_literacy
```

Если проект уже есть, откройте терминал в папке с `package.json` и пропустите клонирование. Установите зависимости по файлу блокировки и запустите сервер:

```text
npm ci
npm run dev
```

Откройте адрес из терминала (обычно http://localhost:3000). Для проверки сервера добавьте к адресу `/api/health`. В ответе должно быть `"ok":true`. Чтобы остановить сервер, нажмите Ctrl+C. При повторном запуске достаточно `npm run dev`, если зависимости не менялись.

### Проверка мобильной версии после добавления функции выбора бюджета

1. На экране «С чего начнём?» нажмите «Подобрать район».
2. На экране «Сколько на аренду?» выберите 35 000 ₽. В поле «Ваш предел в месяц» должно появиться «До 35 000 ₽».
3. Нажмите «Назад», затем снова откройте подбор. Выбранная сумма сохраняется до перезагрузки страницы.

В PowerShell при блокировке скриптов используйте `npm.cmd` и `npx.cmd` из установки Node.js 24. Для Git откройте второй терминал. Изменения заголовка в `app/page.tsx` и цвета `--color-primary` в `app/globals.css` зафиксированы в коммите `6939304`.

## Проверки
Остановите сервер разработки перед проверками, чтобы второй экземпляр Next.js не занял тот же каталог сборки.
```text
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

CI запускает эти же проверки на push/PR. E2E поднимает свой сервер на 3100. Smoke-тест — пример инструмента, не закрывает будущий сценарий КТ-4.

## Карта
- app/page.tsx — старт; app/api/health/route.ts — серверный маршрут для Network.
- components/course-card.tsx — компонент с props для МЗ-2, не button.tsx.
- components/ui/button.tsx — локальная адаптация shadcn/ui на Radix с asChild.
- app/globals.css — токены Tailwind 4 через @theme.
- PRODUCT.md, CLAUDE.md, DESIGN.md, DECISIONS.md — описание продукта, правила агента, дизайн и журнал решений.
- tests/unit и tests/e2e, .github/workflows/ci.yml — работающие примеры проверок.
- docs и supabase/migrations — заготовки следующей работы.

## Путь по курсу
Пара 1: запуск и PRODUCT. Пара 2: свои правила, спецификация/план/фича/коммит, git revert и решения. Пары 3–4: экраны и свой UI-kit. Пары 5–6: схема, CRUD, роли, RLS, аудит. Пары 7–8: сценарные тесты, PR, деплой/откат/мониторинг. Пары 9–10: LLM/evals и передача.

Не коммитить реальные .env, ключи и тестовые пароли. .env.example содержит только имена. Публикация репозитория на GitHub не заменяет деплой на Vercel. Баллы и сроки — по выданному силлабусу.

## КТ-2 · Подобрать район

[Ручная правка главной — eaab4a4](https://github.com/egokilledromance/technical_literacy/commit/eaab4a49ba0fadaace49eba81cba4673ba377343). Расстояние между карточками увеличено с 4 до 5 px. В Chromium на ширинах 375, 768 и 1440 px оба промежутка составляют 5 px.

Запустите сервер по инструкции выше. Каждая ссылка открывается отдельно. Для сравнения со снимком откройте ссылку в новой вкладке. Высота окна 812 px. [Правила и источник дизайна](DESIGN.md) · [План](docs/specs/kt2-picker.md).

| Экран и состояние | Адрес | Скриншоты по ширине, px |
| --- | --- | --- |
| Главная · обычный вид | [`/`](http://localhost:3000/) | [375](docs/screens/home-success-375.png) · [768](docs/screens/home-success-768.png) · [1440](docs/screens/home-success-1440.png) |
| Бюджет · выбор | [`/?screen=budget`](http://localhost:3000/?screen=budget) | [375](docs/screens/budget-choice-375.png) · [768](docs/screens/budget-choice-768.png) · [1440](docs/screens/budget-choice-1440.png) |
| Бюджет · ошибка, нажать «Повторить» | [`/?screen=budget&state=error`](http://localhost:3000/?screen=budget&state=error) | [375](docs/screens/budget-error-375.png) |
| Бюджет · сумма принята | [`/?screen=budget&state=success`](http://localhost:3000/?screen=budget&state=success) | [375](docs/screens/budget-success-375.png) · [768](docs/screens/budget-success-768.png) · [1440](docs/screens/budget-success-1440.png) |
| Точки · успешная загрузка или добавление | [`/?screen=places&state=success`](http://localhost:3000/?screen=places&state=success) | [375](docs/screens/places-success-375.png) · [768](docs/screens/places-success-768.png) · [1440](docs/screens/places-success-1440.png) |
| Точки · ошибка, нажать «Повторить» | [`/?screen=places&state=error`](http://localhost:3000/?screen=places&state=error) | [375](docs/screens/places-error-375.png) |
| Точки · пусто, добавить место | [`/?screen=places&state=empty`](http://localhost:3000/?screen=places&state=empty) | [375](docs/screens/places-empty-375.png) |
| Точки · загрузка | [`/?screen=places&state=loading`](http://localhost:3000/?screen=places&state=loading) | [375](docs/screens/places-loading-375.png) |
| Точки · ввод адреса | [`/?screen=places&state=add`](http://localhost:3000/?screen=places&state=add) | [375](docs/screens/places-add-375.png) |
| Точки · ошибка формы, ввести адрес | [`/?screen=places&state=invalid`](http://localhost:3000/?screen=places&state=invalid) | [375](docs/screens/places-invalid-375.png) |

Главная содержит постоянные действия без запроса и формы. Загрузка, пустота и ошибка отправки здесь неприменимы. Варианты бюджета встроены в приложение, поэтому у них нет загрузки и пустой выдачи. «Продолжить» при успехе сразу открывает места поездок. Для проверки подтверждения бюджета есть отдельный адрес.

На шаге поездок используются примеры из макета. Состояния загрузки и ошибки зафиксированы параметром для проверки без сервера данных. Успех добавления виден в списке. Введите вымышленный адрес, нажмите «Добавить» и проверьте новую строку. Бюджет и введённые места остаются в памяти вкладки до перезагрузки. В адресной строке только названия шага и состояния.

КТ-2 ограничена началом анкеты. Проверка адреса, срочный переезд, карта, следующие вопросы и остальные разделы не подключены. Неактивные кнопки показывают их расположение в макете.

Для повторного получения PNG в PowerShell остановите локальный сервер, затем выполните в папке проекта под Node.js 24:

```powershell
$env:HOOD_SHOTS = "1"
npm.cmd run test:e2e
Remove-Item Env:HOOD_SHOTS
```
Обычный запуск тестов не обновляет снимки.
