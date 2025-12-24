# Примеры использования

## Пример 1: Простой тест с Page Object

```typescript
import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test('Пример: Проверка главной страницы', async ({ page }) => {
  const homePage = new HomePage(page);
  await homePage.goto();
  
  await expect(homePage.customerLoginButton).toBeVisible();
  await expect(homePage.bankManagerLoginButton).toBeVisible();
});
```

## Пример 2: Тест с использованием фикстур

```typescript
import { test } from '../fixtures/base-fixtures';
import { TestDataGenerator } from '../fixtures/test-data';

test('Пример: Добавление клиента с фикстурой', async ({ 
  homePage, 
  managerPage 
}) => {
  await homePage.goto();
  await homePage.clickBankManagerLogin();
  
  const customer = TestDataGenerator.generateCustomer();
  await managerPage.addCustomer(
    customer.firstName,
    customer.lastName,
    customer.postCode
  );
});
```

## Пример 3: Работа с alert-ами

```typescript
import { test, expect } from '@playwright/test';
import { CommonHelpers } from '../helpers/common-helpers';
import { ManagerPage } from '../pages/ManagerPage';

test('Пример: Обработка alert', async ({ page }) => {
  const managerPage = new ManagerPage(page);
  
  await managerPage.addCustomer('John', 'Doe', '12345');
  
  // Ожидание и получение текста alert
  const alertMessage = await CommonHelpers.waitForAlert(page);
  expect(alertMessage).toContain('Customer added successfully');
});
```

## Пример 4: Негативный тест

```typescript
import { test, expect } from '@playwright/test';
import { OperationsPage } from '../pages/OperationsPage';
import { TestDataGenerator } from '../fixtures/test-data';

test('Пример: Негативный тест депозита', async ({ page }) => {
  const operationsPage = new OperationsPage(page);
  
  // Попытка депозита с отрицательным числом
  const invalidData = TestDataGenerator.getInvalidData();
  await operationsPage.enterDepositAmount(invalidData.negativeNumber);
  
  // Проверка, что операция не выполняется
  const initialBalance = 100;
  // ... выполнение действий
  // ... проверка, что баланс не изменился
});
```

## Пример 5: End-to-end сценарий

```typescript
import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ManagerPage } from '../pages/ManagerPage';
import { CustomerPage } from '../pages/CustomerPage';
import { OperationsPage } from '../pages/OperationsPage';

test('Пример: Полный E2E сценарий', async ({ page }) => {
  const homePage = new HomePage(page);
  const managerPage = new ManagerPage(page);
  const customerPage = new CustomerPage(page);
  const operationsPage = new OperationsPage(page);
  
  // 1. Создание клиента
  await homePage.goto();
  await homePage.clickBankManagerLogin();
  await managerPage.addCustomer('Ivan', 'Ivanov', '12345');
  
  // 2. Открытие счёта
  await managerPage.openAccount('Ivan Ivanov', 'Dollar');
  
  // 3. Логин клиента
  await homePage.goto();
  await homePage.clickCustomerLogin();
  await customerPage.login('Ivan Ivanov');
  
  // 4. Депозит
  await operationsPage.deposit(100);
  
  // 5. Снятие
  await operationsPage.withdraw(50);
  
  // 6. Проверка транзакций
  await operationsPage.clickTransactionsTab();
  const transactions = await operationsPage.getTransactionDetails();
  expect(transactions.length).toBeGreaterThan(0);
});
```

## Пример 6: Параметризованный тест

```typescript
import { test, expect } from '@playwright/test';
import { ManagerPage } from '../pages/ManagerPage';
import { TestDataGenerator } from '../fixtures/test-data';

const currencies = ['Dollar', 'Pound', 'Rupee'] as const;

for (const currency of currencies) {
  test(`Пример: Открытие счёта в валюте ${currency}`, async ({ page }) => {
    const managerPage = new ManagerPage(page);
    // ... тест для каждой валюты
  });
}
```

## Пример 7: Использование Allure меток

```typescript
import { test, expect } from '@playwright/test';
import { allure } from 'allure-playwright';

test('Пример: Тест с Allure метками', async ({ page }) => {
  await allure.tag('Functional');
  await allure.severity('high');
  await allure.description('Проверка функциональности добавления клиента');
  
  // ... тест
});
```

## Пример 8: Ожидание с retry

```typescript
import { test, expect } from '@playwright/test';
import { CommonHelpers } from '../helpers/common-helpers';

test('Пример: Ожидание элемента с retry', async ({ page }) => {
  // Ожидание элемента с таймаутом
  await CommonHelpers.waitForElementVisible(page, 'button.submit', 10000);
  
  // Проверка существования элемента
  const exists = await CommonHelpers.elementExists(page, 'div.content');
  expect(exists).toBe(true);
});
```

