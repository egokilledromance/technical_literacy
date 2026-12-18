# H∞D (HooD) · Подбор района в Санкт-Петербурге

[Приложение на Render](https://hood-itmo.onrender.com/) · [Описание продукта](PRODUCT.md) · [Дизайн](DESIGN.md) · [Журнал решений](DECISIONS.md)

HooD помогает выбрать район для долгосрочной аренды с учётом бюджета, регулярных поездок и личных предпочтений. Анкета работает локально без регистрации и подключения к базе. Для входа, каталога и избранного требуется Supabase.

В учебной версии цены и время в пути приведены для примера. Карта, голосовой ввод и языковая модель (LLM) не подключены.

## Установка и запуск

Требования — Git, Node.js 24 LTS и npm. Команда `node -v` должна вернуть версию `v24.x.x`.

Клонирование при отсутствии локальной копии:

```sh
git clone https://github.com/egokilledromance/technical_literacy.git
cd technical_literacy
```

Установка зависимостей по `package-lock.json` и запуск из каталога с `package.json`:

```sh
npm ci
npm run dev
```

Адрес приложения выводится в терминале, по умолчанию — [localhost:3000](http://localhost:3000/). Проверка доступности сервера — [GET /api/health](http://localhost:3000/api/health). Ожидаемый ответ содержит `"ok":true`.

Остановка сервера — `Ctrl+C`. Для повторного запуска без изменения зависимостей достаточно `npm run dev`. Если PowerShell блокирует скрипты, доступны команды `npm.cmd` и `npx.cmd` из установки Node.js 24.

## Переменные окружения

Для локальной анкеты файл окружения не требуется. Настройки Supabase для локального запуска хранятся в `.env.local` по образцу [.env.example](.env.example). После изменения настроек требуется перезапуск сервера. Файлы с заполненными значениями, пароли и секретные ключи исключаются из публикации.

| Переменная | Назначение |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Адрес проекта Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Публичный ключ для подключения из браузера |
| `ANTHROPIC_API_KEY` | Серверный ключ модели, в текущей версии не используется |
| `ANTHROPIC_MODEL` | Название модели, в текущей версии не используется |

Служебные переменные тестов не требуют ручной настройки. `CI` обозначает автоматический запуск, `HOOD_TEST_PORT` задаёт порт, `HOOD_SHOTS` включает сохранение скриншотов. Значения `COURSE_DEMO` и `LLM_MODE` задаёт конфигурация Playwright.

## Проверки и сборка

Перед сборкой и браузерными тестами сервер разработки должен быть остановлен. Это исключает одновременную запись в каталог сборки Next.js. Для браузерных тестов нужен Chromium и свободный порт 3100.

| Команда | Назначение |
| --- | --- |
| `npm run typecheck` | Проверка типов TypeScript |
| `npm test` | Модульные тесты Vitest |
| `npm run build` | Сборка приложения |
| `npx playwright install chromium` | Установка браузера перед первым запуском тестов |
| `npm run test:e2e` | Проверка пользовательских сценариев в Chromium |
| `npm run start` | Запуск готовой сборки после `npm run build` |

[GitHub Actions](.github/workflows/ci.yml) запускает проверки при отправке изменений и создании pull request. Playwright запускает отдельный сервер. В тесте подбора ответы каталога имитируются, поэтому права доступа проверяются отдельно на реальных учётных записях Supabase.

## Структура проекта

| Путь | Назначение |
| --- | --- |
| [app/page.tsx](app/page.tsx) · [app/globals.css](app/globals.css) | Главная страница и токены оформления Tailwind 4 в `@theme` |
| [app/districts/page.tsx](app/districts/page.tsx) · [app/api/health/route.ts](app/api/health/route.ts) | Вход и каталог районов, серверная проверка доступности |
| [components](components) | Экраны бюджета, точек поездок, подбора и форма района |
| [course-card.tsx](components/course-card.tsx) · [button.tsx](components/ui/button.tsx) | Пример передачи свойств (props) для МЗ-2 и адаптация кнопки shadcn/ui на Radix с `asChild` |
| [tests/unit](tests/unit) · [tests/e2e](tests/e2e) | Модульные и браузерные тесты |
| [docs](docs) · [supabase/migrations](supabase/migrations) | Спецификации, проверки и изменения схемы базы данных |
| [CLAUDE.md](CLAUDE.md) · [AGENTS.md](AGENTS.md) | Правила работы с проектом |

## КТ-1 · Выбор бюджета

На главной странице действие «Подобрать район» открывает экран «Сколько на аренду?». При выборе 35 000 ₽ поле «Ваш предел в месяц» показывает «До 35 000 ₽». После возврата на главную и повторного открытия анкеты сумма сохраняется до перезагрузки страницы.

Изменения заголовка в `app/page.tsx` и цвета `--color-primary` в `app/globals.css` отражены в [коммите 6939304](https://github.com/egokilledromance/technical_literacy/commit/69393045ca947cd33694428b8cb3cca1f3973dfd).

## КТ-2 · Экраны и состояния анкеты

[Правила и источник дизайна](DESIGN.md) · [План](docs/specs/kt2-picker.md) · [Ручная правка главной — eaab4a4](https://github.com/egokilledromance/technical_literacy/commit/eaab4a49ba0fadaace49eba81cba4673ba377343)

Расстояние между карточками увеличено с 4 до 5 px. В Chromium на ширинах 375, 768 и 1440 px оба промежутка составляют 5 px. Высота окна для сравнения со скриншотами — 812 px. Ссылки в таблице открывают экраны HooD на Render без локального запуска.

| Экран и состояние | Адрес | Скриншоты по ширине, px |
| --- | --- | --- |
| Главная · обычный вид | [`/`](https://hood-itmo.onrender.com/) | [375](docs/screens/home-success-375.png) · [768](docs/screens/home-success-768.png) · [1440](docs/screens/home-success-1440.png) |
| Бюджет · выбор | [`/?screen=budget`](https://hood-itmo.onrender.com/?screen=budget) | [375](docs/screens/budget-choice-375.png) · [768](docs/screens/budget-choice-768.png) · [1440](docs/screens/budget-choice-1440.png) |
| Бюджет · ошибка, нажать «Повторить» | [`/?screen=budget&state=error`](https://hood-itmo.onrender.com/?screen=budget&state=error) | [375](docs/screens/budget-error-375.png) |
| Бюджет · сумма принята | [`/?screen=budget&state=success`](https://hood-itmo.onrender.com/?screen=budget&state=success) | [375](docs/screens/budget-success-375.png) · [768](docs/screens/budget-success-768.png) · [1440](docs/screens/budget-success-1440.png) |
| Точки · успешная загрузка или добавление | [`/?screen=places&state=success`](https://hood-itmo.onrender.com/?screen=places&state=success) | [375](docs/screens/places-success-375.png) · [768](docs/screens/places-success-768.png) · [1440](docs/screens/places-success-1440.png) |
| Точки · ошибка, нажать «Повторить» | [`/?screen=places&state=error`](https://hood-itmo.onrender.com/?screen=places&state=error) | [375](docs/screens/places-error-375.png) |
| Точки · пусто, добавить место | [`/?screen=places&state=empty`](https://hood-itmo.onrender.com/?screen=places&state=empty) | [375](docs/screens/places-empty-375.png) |
| Точки · загрузка | [`/?screen=places&state=loading`](https://hood-itmo.onrender.com/?screen=places&state=loading) | [375](docs/screens/places-loading-375.png) |
| Точки · ввод адреса | [`/?screen=places&state=add`](https://hood-itmo.onrender.com/?screen=places&state=add) | [375](docs/screens/places-add-375.png) |
| Точки · ошибка формы, ввести адрес | [`/?screen=places&state=invalid`](https://hood-itmo.onrender.com/?screen=places&state=invalid) | [375](docs/screens/places-invalid-375.png) |

На главной странице нет формы и сетевого запроса. Варианты бюджета встроены в приложение, поэтому состояния загрузки и пустой выдачи для них не предусмотрены. Кнопка «Продолжить» открывает шаг поездок. Подтверждение бюджета доступно по отдельной ссылке.

На экране поездок используются примеры из макета. Параметры адреса задают шаг и состояние, включая загрузку и ошибку без обращения к серверу. После добавления тестового адреса в списке появляется новая строка. Бюджет и места хранятся в памяти вкладки до перезагрузки.

Повторное создание скриншотов в PowerShell при остановленном сервере разработки:

```powershell
$env:HOOD_SHOTS = "1"
npm.cmd run test:e2e
Remove-Item Env:HOOD_SHOTS
```

Обычный запуск тестов не обновляет снимки.

## КТ-3 · Каталог и избранное

Раздел «Мой выбор» открывает [каталог районов](https://hood-itmo.onrender.com/districts). Без настроек Supabase раздел сообщает об отсутствии подключения. Главная страница и анкета остаются доступны.

Для нового проекта Supabase требуется согласованное однократное применение [миграции](supabase/migrations) по [схеме данных](docs/schema.md). Для проверки ролей нужны две учётные записи Supabase Auth. По умолчанию профиль получает роль `mover`. Владелец проекта назначает второй записи роль `moderator` в таблице `profiles`. В браузере используется только публичный ключ.

| Сценарий | Ожидаемый результат |
| --- | --- |
| Создание района модератором, обновление страницы и изменение цены | Район сохраняется в каталоге, новая цена доступна после повторного чтения |
| Вход обычного пользователя | Кнопки редактирования отсутствуют, избранное у каждой учётной записи своё |
| Удаление района, сохранённого в избранном | База отклоняет удаление, пока существует хотя бы одна связанная запись |
| Удаление тестового района после снятия всех отметок | Модератор может удалить район из каталога |

Дополнительные проверки охватывают пустой ответ базы, ошибку формы, ошибку сервера и выход из аккаунта. [Результаты проверок доступа](docs/security.md).

## КТ-4 · Подбор района

[HooD на Render](https://hood-itmo.onrender.com/) · [Критерии приёмки](docs/acceptance.md) · [Журнал ошибок](docs/bugs.md)

1. **Бюджет.** «Подобрать район» → 35 000 ₽ → «Продолжить».
2. **Поездки.** Подтверждение точек → описание поездок → выбор из списка → «Возвращение домой поздней ночью» → «Выбрать» → «Продолжить».
3. **Результат.** Карточка первого района содержит объяснение рекомендации. Действие «К избранному» открывает каталог, где выбранный район стоит первым.
4. **Сохранение.** После входа и нажатия «В избранное» район остаётся в разделе «Избранное» при обновлении страницы.
5. **Поиск жилья.** Из избранного доступен переход «Подробнее о районе» → «Искать квартиру».
