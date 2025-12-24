# Быстрый старт

## 🚀 За 5 минут до первого запуска

### 1. Установка зависимостей

```bash
npm install
```

### 2. Установка браузеров

```bash
npm run install:browsers
```

### 3. Настройка окружения

Создайте файл `.env` (опционально, есть значения по умолчанию):

```bash
BASE_URL=https://www.globalsqa.com/angularJs-protractor/BankingProject
```

### 4. Запуск первого теста

```bash
# Запуск всех тестов
npm test

# Или запуск с UI
npm run test:ui
```

## 📋 Основные команды

```bash
# Запуск тестов
npm test                    # Все тесты
npm run test:smoke          # Только smoke
npm run test:headed         # С видимым браузером
npm run test:ui             # С UI режимом

# Отчёты
npm run report:generate     # Генерация Allure отчёта
npm run report:open         # Открыть отчёт

# Линтинг
npm run lint                # Проверка кода
npm run format              # Форматирование
```

## 🎯 Запуск конкретных тестов

```bash
# По файлу
npx playwright test tests/specs/navigation.spec.ts

# По названию
npx playwright test -g "TC-BP-001"

# По тегу
npx playwright test --grep "@smoke"
```

## 🐳 Docker

```bash
# Сборка
docker build -t banking-autotests .

# Запуск
docker run --rm banking-autotests
```

## 📊 Просмотр отчётов

После запуска тестов:

```bash
# HTML отчёт Playwright
npx playwright show-report

# Allure отчёт
npm run report:open
```

## ⚠️ Troubleshooting

**Проблема**: Браузеры не установлены
```bash
npx playwright install --force
```

**Проблема**: Тесты падают с таймаутом
- Увеличьте timeout в `playwright.config.ts`
- Проверьте доступность BASE_URL

**Проблема**: Ошибки импорта
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📚 Дополнительно

- Полная документация: [README.md](./README.md)
- Примеры кода: [EXAMPLES.md](./EXAMPLES.md)
- Руководство по разработке: [CONTRIBUTING.md](./CONTRIBUTING.md)

