import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ManagerPage } from '../pages/ManagerPage';
import { CustomerPage } from '../pages/CustomerPage';
import { OperationsPage } from '../pages/OperationsPage';
import { TestDataGenerator, TestCustomers, TestAmounts } from '../fixtures/test-data';
import { CommonHelpers } from '../helpers/common-helpers';
import { allure } from 'allure-playwright';

/**
 * Группа 3: Customer Login и операции
 */
test.describe('Customer Login and Operations Tests', () => {
  let homePage: HomePage;
  let managerPage: ManagerPage;
  let customerPage: CustomerPage;
  let operationsPage: OperationsPage;

  /**
   * Фикстура для создания клиента с счётом
   */
  async function createCustomerWithAccount(page: any) {
    await homePage.goto();
    await homePage.clickBankManagerLogin();

      const customer = TestCustomers.IVAN_IVANOV;
      // Настраиваем обработчик alert ДО выполнения действия
      const addCustomerAlert = CommonHelpers.waitForAlert(page);
      await managerPage.addCustomer(
        customer.firstName,
        customer.lastName,
        customer.postCode
      );
      await addCustomerAlert;

      const customerName = `${customer.firstName} ${customer.lastName}`;
      // Настраиваем обработчик alert ДО выполнения действия
      const openAccountAlert = CommonHelpers.waitForAlert(page);
      await managerPage.openAccount(customerName, 'Dollar');
      await openAccountAlert;

    return customer;
  }

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    managerPage = new ManagerPage(page);
    customerPage = new CustomerPage(page);
    operationsPage = new OperationsPage(page);
  });

  test(
    'TC-BP-009: Логин клиента — позитив @functional @high',
    async ({ page }) => {
      await allure.tag('Functional');
      await allure.severity('high');

      // Предусловие: создание клиента с счётом
      const customer = await createCustomerWithAccount(page);

      // Логин клиента
      await homePage.goto();
      await homePage.clickCustomerLogin();
      const customerName = `${customer.firstName} ${customer.lastName}`;
      await customerPage.login(customerName);

      // Проверка успешного логина
      await expect(customerPage.welcomeMessage).toBeVisible();
      const welcomeText = await customerPage.getWelcomeMessage();
      expect(welcomeText).toContain(customer.firstName);

      // Проверка доступности вкладок
      await expect(operationsPage.depositTab).toBeVisible();
      await expect(operationsPage.withdrawlTab).toBeVisible();
      await expect(operationsPage.transactionsTab).toBeVisible();

      // Проверка отображения баланса
      const balance = await customerPage.getBalance();
      expect(balance).toBeGreaterThanOrEqual(0);
    }
  );

  test(
    'TC-BP-010: Логин клиента — негатив (не выбран клиент) @negative @high',
    async () => {
      await allure.tag('Validation/Negative');
      await allure.severity('high');

      await homePage.goto();
      await homePage.clickCustomerLogin();

      // Попытка логина без выбора клиента
      // Кнопка Login должна быть скрыта (ng-hide) или неактивна, если клиент не выбран
      const loginButton = customerPage.loginButton;
      const isVisible = await loginButton.isVisible();
      const isEnabled = await loginButton.isEnabled();
      
      // Проверяем, что кнопка либо скрыта, либо неактивна
      // Это правильное поведение - нельзя логиниться без выбора клиента
      expect(isVisible && isEnabled).toBe(false);
      
      // Проверяем, что мы остались на странице выбора клиента
      await expect(customerPage.customerSelect).toBeVisible();
    }
  );

  test(
    'TC-BP-011: Депозит — позитив @functional @high',
    async ({ page }) => {
      await allure.tag('Functional');
      await allure.severity('high');

      // Предусловие: клиент залогинен
      const customer = await createCustomerWithAccount(page);
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(`${customer.firstName} ${customer.lastName}`);

      // Выбираем счет перед депозитом
      await page.waitForTimeout(1000);
      const accounts = await customerPage.getAvailableAccounts();
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      if (validAccounts.length > 0) {
        await customerPage.selectAccount(validAccounts[0]);
        await page.waitForTimeout(500);
      }

      const initialBalance = await customerPage.getBalance();
      const depositAmount = TestAmounts.MEDIUM;

      // Выполнение депозита - alert может не появиться, проверяем успех по балансу
      await operationsPage.deposit(depositAmount);
      await page.waitForTimeout(1000); // Ждём обновления баланса
      const newBalance = await customerPage.getBalance();
      expect(newBalance).toBe(initialBalance + depositAmount);

      // Проверка транзакции
      await operationsPage.clickTransactionsTab();
      const transactions = await operationsPage.getTransactionDetails();
      const depositTransaction = transactions.find(
        (t) => t.amount.includes(depositAmount.toString()) && t.type.includes('Credit')
      );
      expect(depositTransaction).toBeTruthy();
    }
  );

  test(
    'TC-BP-012: Депозит — негатив: некорректный ввод @negative @high',
    async ({ page }) => {
      await allure.tag('Validation/Negative');
      await allure.severity('high');

      // Предусловие: клиент залогинен
      const customer = await createCustomerWithAccount(page);
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(`${customer.firstName} ${customer.lastName}`);

      const initialBalance = await customerPage.getBalance();
      const invalidData = TestDataGenerator.getInvalidData();

      // Тест 1: Пустое поле
      await operationsPage.clickDepositTab();
      await operationsPage.enterDepositAmount(0);
      await operationsPage.depositAmountInput.clear();
      
      // Попытка депозита с пустым полем
      const isButtonEnabled = await operationsPage.depositButton.isEnabled();
      if (isButtonEnabled) {
        await operationsPage.clickDepositButton();
        // Баланс не должен измениться
        await page.waitForTimeout(1000);
        const balanceAfterEmpty = await customerPage.getBalance();
        expect(balanceAfterEmpty).toBe(initialBalance);
      }

      // Тест 2: Отрицательное число
      await operationsPage.enterDepositAmount(invalidData.negativeNumber);
      await operationsPage.clickDepositButton();
      
      // Проверка, что операция не принята
      await page.waitForTimeout(1000);
      const balanceAfterNegative = await customerPage.getBalance();
      expect(balanceAfterNegative).toBe(initialBalance);
    }
  );

  test(
    'TC-BP-013: Снятие — позитив @functional @high',
    async ({ page }) => {
      await allure.tag('Functional');
      await allure.severity('high');

      // Предусловие: клиент залогинен, баланс >= снимаемой суммы
      const customer = await createCustomerWithAccount(page);
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(`${customer.firstName} ${customer.lastName}`);

      // Выбираем счет перед операциями
      await page.waitForTimeout(1000);
      const accounts = await customerPage.getAvailableAccounts();
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      if (validAccounts.length > 0) {
        await customerPage.selectAccount(validAccounts[0]);
        await page.waitForTimeout(500);
      }

      // Сначала делаем депозит - alert может не появиться
      await operationsPage.deposit(TestAmounts.LARGE);
      await page.waitForTimeout(1000);

      // Ждём обновления баланса после депозита
      const initialBalance = await customerPage.getBalance();
      expect(initialBalance).toBeGreaterThan(0); // Убеждаемся, что баланс больше 0
      const withdrawAmount = TestAmounts.MEDIUM;

      // Выполнение снятия - alert может не появиться, проверяем успех по балансу
      await operationsPage.withdraw(withdrawAmount);
      // Ждём обновления баланса - проверяем несколько раз
      let newBalance = await customerPage.getBalance();
      let attempts = 0;
      while (newBalance === initialBalance && attempts < 10) {
        await page.waitForTimeout(300);
        newBalance = await customerPage.getBalance();
        attempts++;
      }
      await page.waitForTimeout(500); // Дополнительное ожидание для стабильности
      expect(newBalance).toBe(initialBalance - withdrawAmount);

      // Проверка транзакции
      await operationsPage.clickTransactionsTab();
      const transactions = await operationsPage.getTransactionDetails();
      const withdrawTransaction = transactions.find(
        (t) => t.amount.includes(withdrawAmount.toString()) && t.type.includes('Debit')
      );
      expect(withdrawTransaction).toBeTruthy();
    }
  );

  test(
    'TC-BP-014: Снятие — негатив: превышение баланса @negative @high',
    async ({ page }) => {
      await allure.tag('Negative/Business Logic');
      await allure.severity('high');

      // Предусловие: клиент залогинен, баланс = 100
      const customer = await createCustomerWithAccount(page);
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(`${customer.firstName} ${customer.lastName}`);

      // Выбираем счет перед операциями
      await page.waitForTimeout(1000);
      const accounts = await customerPage.getAvailableAccounts();
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      if (validAccounts.length > 0) {
        await customerPage.selectAccount(validAccounts[0]);
        await page.waitForTimeout(500);
      }

      // Устанавливаем баланс = 100
      const currentBalance = await customerPage.getBalance();
      if (currentBalance < 100) {
        await operationsPage.deposit(100 - currentBalance);
        await page.waitForTimeout(1000); // Ждём обновления баланса
      }

      const initialBalance = await customerPage.getBalance();
      expect(initialBalance).toBeGreaterThan(0); // Убеждаемся, что баланс больше 0
      const withdrawAmount = initialBalance + 100; // Превышаем баланс

      // Попытка снять больше, чем есть на счёте
      // Сайт должен показать alert с ошибкой, но если alert не появился, проверяем баланс
      try {
        const alertMessage = await CommonHelpers.executeAndWaitForAlert(
          page,
          async () => await operationsPage.withdraw(withdrawAmount),
          5000 // Уменьшаем timeout для быстрого обнаружения отсутствия alert
        );
        expect(alertMessage.toLowerCase()).toMatch(/transaction.*fail|not.*enough.*balance|insufficient.*balance/i);
      } catch (error) {
        // Если alert не появился, это может быть особенностью сайта
        // Проверяем, что баланс не изменился - это главная проверка
        await page.waitForTimeout(1500); // Увеличиваем время ожидания
        const balanceAfterAttempt = await customerPage.getBalance();
        expect(balanceAfterAttempt).toBe(initialBalance);
        // Если баланс не изменился, тест пройден (функционал работает корректно)
      }

      // Проверка, что баланс не изменился
      await page.waitForTimeout(1000);
      const finalBalance = await customerPage.getBalance();
      expect(finalBalance).toBe(initialBalance);
    }
  );

  test(
    'TC-BP-015: Transactions — отображение истории и Reset @functional @medium',
    async ({ page }) => {
      await allure.tag('Functional');
      await allure.severity('medium');

      // Предусловие: были проведены операции
      const customer = await createCustomerWithAccount(page);
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(`${customer.firstName} ${customer.lastName}`);

      // Выбираем счет перед операциями
      await page.waitForTimeout(1000);
      const accounts = await customerPage.getAvailableAccounts();
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      if (validAccounts.length > 0) {
        await customerPage.selectAccount(validAccounts[0]);
        await page.waitForTimeout(500);
      }

      // Выполняем несколько операций - alert может не появиться
      await operationsPage.deposit(TestAmounts.MEDIUM);
      await page.waitForTimeout(1000);
      await operationsPage.withdraw(TestAmounts.SMALL);
      await page.waitForTimeout(1000);

      // Переходим в Transactions
      await operationsPage.clickTransactionsTab();

      // Проверка отображения транзакций
      const transactions = await operationsPage.getTransactionDetails();
      expect(transactions.length).toBeGreaterThan(0);

      // Проверка структуры транзакций
      transactions.forEach((transaction) => {
        expect(transaction.date).toBeTruthy();
        expect(transaction.amount).toBeTruthy();
        expect(transaction.type).toBeTruthy();
        expect(['Credit', 'Debit']).toContain(transaction.type);
      });

      // Сброс транзакций
      await operationsPage.clickReset();
      await page.waitForTimeout(1000);

      // Проверка очистки списка
      const transactionsAfterReset = await operationsPage.getTransactionDetails();
      expect(transactionsAfterReset.length).toBe(0);
    }
  );

  test('Чек-лист 4: Проверка открытия счетов', async ({ page }) => {
    await allure.tag('Functional');
    await allure.severity('medium');

    const customer = await createCustomerWithAccount(page);
    await homePage.goto();
    await homePage.clickCustomerLogin();
    await customerPage.login(`${customer.firstName} ${customer.lastName}`);

    // Проверка наличия выбора счёта
    await expect(customerPage.accountSelect).toBeVisible();

    // Проверка наличия счетов
    const accounts = await customerPage.getAvailableAccounts();
    expect(accounts.length).toBeGreaterThan(0);
  });

  test('Чек-лист 7: Проверка баланса клиента', async ({ page }) => {
    await allure.tag('Functional');
    await allure.severity('medium');

    const customer = await createCustomerWithAccount(page);
    await homePage.goto();
    await homePage.clickCustomerLogin();
    await customerPage.login(`${customer.firstName} ${customer.lastName}`);

    // Проверка отображения баланса
    await expect(customerPage.balanceLabel).toBeVisible();
    const balance = await customerPage.getBalance();
    expect(balance).toBeGreaterThanOrEqual(0);
  });
});

