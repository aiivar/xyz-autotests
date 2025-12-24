# Banking Application Automated Tests

Автоматизированные тесты для банковского веб-приложения на основе Playwright и TypeScript.

## 📋 Описание

Проект содержит полный набор автоматизированных тестов для банковского веб-приложения [XYZ Bank](https://www.globalsqa.com/angularJs-protractor/BankingProject/), покрывающий функциональность:
- Главная страница и навигация
- Функционал Bank Manager (добавление клиентов, открытие счетов)
- Логин клиента и операции (депозит, снятие, транзакции)
- Регрессионные и end-to-end сценарии

## 🛠 Технологический стек

- **Playwright** - фреймворк для E2E тестирования
- **TypeScript** - типизированный JavaScript
- **Allure Report** - генерация детальных отчётов
- **Faker.js** - генерация тестовых данных
- **Jest/Playwright Test Runner** - запуск тестов

## 📁 Структура проекта

```
autotests_project/
├── tests/
│   ├── pages/              # Page Object Models
│   │   ├── HomePage.ts
│   │   ├── ManagerPage.ts
│   │   ├── CustomerPage.ts
│   │   └── OperationsPage.ts
│   ├── specs/              # Тестовые сценарии
│   │   ├── navigation.spec.ts
│   │   ├── manager.spec.ts
│   │   ├── customer.spec.ts
│   │   └── regression.spec.ts
│   ├── fixtures/           # Тестовые данные
│   │   └── test-data.ts
│   ├── helpers/            # Хелперы и утилиты
│   │   ├── common-helpers.ts
│   │   └── api-helpers.ts
│   └── config/            # Конфигурации
│       └── environment.config.ts
├── playwright.config.ts   # Конфигурация Playwright
├── tsconfig.json          # Конфигурация TypeScript
├── package.json           # Зависимости проекта
├── Dockerfile             # Docker конфигурация
└── README.md              # Документация
```

## 🚀 Установка

### Предварительные требования

- Node.js 18+ 
- npm или yarn
- Git

### Шаги установки

1. Клонируйте репозиторий:
```bash
git clone <repository-url>
cd autotests_project
```

2. Установите зависимости:
```bash
npm install
```

3. Установите браузеры Playwright:
```bash
npm run install:browsers
```

4. Создайте файл `.env` на основе `.env.example`:
```bash
cp .env.example .env
```

5. Настройте переменные окружения в `.env`:
```env
BASE_URL=https://www.globalsqa.com/angularJs-protractor/BankingProject
ENVIRONMENT=dev
HEADLESS=true
```

## 🧪 Запуск тестов

### Основные команды

```bash
# Запуск всех тестов
npm test

# Запуск с UI режимом
npm run test:ui

# Запуск в debug режиме
npm run test:debug

# Запуск в headed режиме (с видимым браузером)
npm run test:headed

# Запуск для конкретного браузера
npm run test:chrome
npm run test:firefox
npm run test:safari

# Параллельный запуск
npm run test:parallel

# Запуск по тегам
npm run test:smoke          # Только smoke тесты
npm run test:regression     # Только регрессионные тесты
npm run test:functional     # Только функциональные тесты
npm run test:negative       # Только негативные тесты
```

### Запуск конкретных тестов

```bash
# Запуск конкретного файла
npx playwright test tests/specs/navigation.spec.ts

# Запуск теста по названию
npx playwright test -g "TC-BP-001"

# Запуск с фильтром
npx playwright test --grep "@smoke"
```

## 📊 Генерация отчётов

### Allure Report

```bash
# Генерация отчёта
npm run report:generate

# Открытие отчёта в браузере
npm run report:open

# Запуск локального сервера с отчётом
npm run report:serve
```

### HTML Report (Playwright)

После запуска тестов HTML отчёт автоматически генерируется в папке `playwright-report/`:
```bash
npx playwright show-report
```

## 🐳 Docker

### Сборка образа

```bash
docker build -t banking-autotests .
```

### Запуск тестов в контейнере

```bash
docker run --rm banking-autotests
```

### Запуск с переменными окружения

```bash
docker run --rm -e BASE_URL=<your-url> banking-autotests
```

## 🔄 CI/CD

Проект настроен для работы с GitHub Actions. Workflow автоматически запускается при:
- Push в ветки `main` и `develop`
- Создании Pull Request
- Ручном запуске (workflow_dispatch)

### Настройка секретов в GitHub

Добавьте секреты в настройках репозитория:
- `BASE_URL` - URL тестового окружения (опционально)

## 📝 Тестовые сценарии

### Группа 1: Главная страница и навигация
- ✅ TC-BP-001: Главная страница — доступность
- ✅ Проверка кликабельности кнопок
- ✅ Проверка перехода между страницами

### Группа 2: Bank Manager функционал
- ✅ TC-BP-002: Вход менеджера
- ✅ TC-BP-003: Добавление клиента (позитивный)
- ✅ TC-BP-004: Добавление клиента с пустыми полями
- ✅ TC-BP-005: Добавление дубликата клиента
- ✅ TC-BP-006: Открытие счёта (позитивный)
- ✅ TC-BP-007: Открытие счёта без выбора клиента/валюты
- ✅ TC-BP-008: Поиск и удаление клиента

### Группа 3: Customer Login и операции
- ✅ TC-BP-009: Логин клиента (позитивный)
- ✅ TC-BP-010: Логин без выбора клиента
- ✅ TC-BP-011: Депозит (позитивный)
- ✅ TC-BP-012: Депозит с некорректным вводом
- ✅ TC-BP-013: Снятие средств (позитивный)
- ✅ TC-BP-014: Снятие с превышением баланса
- ✅ TC-BP-015: Просмотр и сброс истории транзакций

### Группа 4: Дополнительные сценарии
- ✅ TC-BP-016: Несколько счетов у клиента
- ✅ TC-BP-017: Logout клиента
- ✅ TC-BP-018: Проверка alert-сообщений
- ✅ TC-BP-019: UI валидации форм
- ✅ TC-BP-020: Регрессионный end-to-end сценарий

## 🏷 Теги тестов

Тесты помечены тегами для удобной фильтрации:

- `@smoke` - Smoke тесты
- `@regression` - Регрессионные тесты
- `@functional` - Функциональные тесты
- `@negative` - Негативные тесты
- `@ui` - UI тесты
- `@high` - Высокий приоритет
- `@medium` - Средний приоритет
- `@low` - Низкий приоритет

## 🔧 Конфигурация

### Playwright Config

Основные настройки в `playwright.config.ts`:
- Браузеры: Chromium, Firefox, WebKit
- Retry: 2 попытки на CI, 0 локально
- Timeout: 30s для навигации, 15s для действий
- Репортеры: HTML, List, Allure, JSON

### Environment Config

Настройки окружения в `tests/config/environment.config.ts`:
- Base URL
- Timeouts
- Retry логика
- Workers (параллелизм)

## 📦 Зависимости

Основные зависимости:
- `@playwright/test` - Playwright тестовый фреймворк
- `@faker-js/faker` - Генерация тестовых данных
- `allure-playwright` - Интеграция с Allure
- `typescript` - TypeScript компилятор
- `dotenv` - Управление переменными окружения

## 🐛 Troubleshooting

### Проблемы с установкой браузеров

```bash
# Переустановка браузеров
npx playwright install --force
```

### Проблемы с зависимостями

```bash
# Очистка и переустановка
rm -rf node_modules package-lock.json
npm install
```

### Тесты падают из-за таймаутов

Увеличьте timeout в `playwright.config.ts`:
```typescript
use: {
  actionTimeout: 30000,
  navigationTimeout: 60000,
}
```

## 📚 Дополнительные ресурсы

- [Playwright Documentation](https://playwright.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Allure Report Documentation](https://docs.qameta.io/allure/)

## 👥 Авторы

Проект создан для автоматизации тестирования банковского веб-приложения.

## 📄 Лицензия

ISC

