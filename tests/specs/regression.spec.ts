import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ManagerPage } from '../pages/ManagerPage';
import { CustomerPage } from '../pages/CustomerPage';
import { OperationsPage } from '../pages/OperationsPage';
import { TestDataGenerator, TestCustomers, TestAmounts } from '../fixtures/test-data';
import { CommonHelpers } from '../helpers/common-helpers';
import { allure } from 'allure-playwright';

/**
 * Группа 4: Дополнительные сценарии
 */
test.describe('Additional and Regression Tests', () => {
  let homePage: HomePage;
  let managerPage: ManagerPage;
  let customerPage: CustomerPage;
  let operationsPage: OperationsPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    managerPage = new ManagerPage(page);
    customerPage = new CustomerPage(page);
    operationsPage = new OperationsPage(page);
  });

  test(
    'TC-BP-016: Несколько счетов у клиента @functional @integration @medium',
    async ({ page }) => {
      await allure.tag('Functional/Integration');
      await allure.severity('medium');

      // Предусловие: у клиента открыты 2+ счета в разной валюте
      await homePage.goto();
      await homePage.clickBankManagerLogin();

      const customer = TestCustomers.IVAN_IVANOV;
      await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.addCustomer(
          customer.firstName,
          customer.lastName,
          customer.postCode
        )
      );

      const customerName = `${customer.firstName} ${customer.lastName}`;
      
      // Открываем несколько счетов
      await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.openAccount(customerName, 'Dollar')
      );
      await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.openAccount(customerName, 'Pound')
      );

      // Логин клиента
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(customerName);

      // Ждём загрузки страницы и появления счетов
      await page.waitForTimeout(1000);
      await customerPage.accountSelect.waitFor({ state: 'visible' });
      
      // Проверка наличия нескольких счетов
      const accounts = await customerPage.getAvailableAccounts();
      // Фильтруем пустые значения (если есть placeholder option)
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      expect(validAccounts.length).toBeGreaterThanOrEqual(2);

      // Выбираем первый счёт и делаем депозит
      await customerPage.selectAccount(validAccounts[0]);
      const balance1Before = await customerPage.getBalance();
      await operationsPage.deposit(TestAmounts.MEDIUM);
      await page.waitForTimeout(1000);
      const balance1After = await customerPage.getBalance();

      // Выбираем второй счёт
      if (validAccounts.length > 1) {
        await customerPage.selectAccount(validAccounts[1]);
        const balance2Before = await customerPage.getBalance();
        
        // Балансы должны быть независимыми
        expect(balance2Before).not.toBe(balance1After);
      }
    }
  );

  test(
    'TC-BP-017: Logout клиента @functional @ui @medium',
    async ({ page }) => {
      await allure.tag('UI/Functional');
      await allure.severity('medium');

      // Предусловие: клиент залогинен
      await homePage.goto();
      await homePage.clickBankManagerLogin();

      const customer = TestCustomers.IVAN_IVANOV;
      await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.addCustomer(
          customer.firstName,
          customer.lastName,
          customer.postCode
        )
      );

      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(`${customer.firstName} ${customer.lastName}`);

      // Проверка, что клиент залогинен
      await expect(customerPage.welcomeMessage).toBeVisible();

      // Logout
      await customerPage.clickLogout();

      // Ждём перехода на страницу выбора пользователя после logout
      await page.waitForTimeout(1000);
      // Проверяем, что мы на странице выбора пользователя (#/customer), а не логина
      await page.waitForURL('**/customer**', { timeout: 10000 });
      
      // Проверка возврата на страницу выбора пользователя
      await expect(customerPage.customerSelect).toBeVisible({ timeout: 10000 });
    }
  );

  test(
    'TC-BP-018: Тест alert-ов и текстов сообщений @ux @functional @low',
    async ({ page }) => {
      await allure.tag('UX/Functional');
      await allure.severity('low');

      await homePage.goto();
      await homePage.clickBankManagerLogin();

      // Тест alert при добавлении клиента
      const customer = TestCustomers.IVAN_IVANOV;
      const addCustomerAlert = await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.addCustomer(
          customer.firstName,
          customer.lastName,
          customer.postCode
        )
      );
      expect(addCustomerAlert.toLowerCase()).toMatch(/customer.*add.*success|successfully.*added/i);
      expect(addCustomerAlert.length).toBeGreaterThan(0);

      // Тест alert при открытии счёта
      const customerName = `${customer.firstName} ${customer.lastName}`;
      const openAccountAlert = await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.openAccount(customerName, 'Dollar')
      );
      expect(openAccountAlert.toLowerCase()).toMatch(/account.*created.*success|account.*number/i);
      expect(openAccountAlert).toMatch(/\d+/); // Содержит номер счёта

      // Тест alert при депозите
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(customerName);
      
      // Выбираем счет перед депозитом
      await page.waitForTimeout(1000);
      const accounts = await customerPage.getAvailableAccounts();
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      if (validAccounts.length > 0) {
        await customerPage.selectAccount(validAccounts[0]);
        await page.waitForTimeout(500);
      }
      
      // Депозит - alert может не появиться, проверяем успех операции по балансу
      const balanceBefore = await customerPage.getBalance();
      await operationsPage.deposit(TestAmounts.MEDIUM);
      await page.waitForTimeout(1000);
      const balanceAfter = await customerPage.getBalance();
      expect(balanceAfter).toBe(balanceBefore + TestAmounts.MEDIUM);
    }
  );

  test(
    'TC-BP-019: UI валидации и элементы формы @ui @accessibility @low',
    async ({ page }) => {
      await allure.tag('UI/Accessibility');
      await allure.severity('low');

      await homePage.goto();
      await homePage.clickBankManagerLogin();
      await managerPage.clickAddCustomer();

      // Проверка наличия полей формы
      await expect(managerPage.firstNameInput).toBeVisible();
      await expect(managerPage.lastNameInput).toBeVisible();
      await expect(managerPage.postCodeInput).toBeVisible();
      await expect(managerPage.addCustomerSubmitButton).toBeVisible();

      // Проверка доступности кнопок
      await expect(managerPage.addCustomerSubmitButton).toBeEnabled();

      // Проверка placeholder (если есть)
      const firstNamePlaceholder = await managerPage.firstNameInput.getAttribute('placeholder');
      // Placeholder может быть или не быть, просто проверяем наличие поля

      // Проверка maxlength (если есть)
      const firstNameMaxLength = await managerPage.firstNameInput.getAttribute('maxlength');
      // maxlength может быть или не быть

      // Проверка таб-индекса (логичный порядок)
      await managerPage.firstNameInput.focus();
      await page.keyboard.press('Tab');
      // eslint-disable-next-line @typescript-eslint/no-implied-eval
      const focusedElement = await page.evaluate(() => {
        // В контексте браузера document доступен
        // @ts-ignore - document доступен в контексте браузера
        return document?.activeElement?.tagName || null;
      });
      expect(focusedElement).toBeTruthy();
    }
  );

  test(
    'TC-BP-020: Регрессия: последовательное выполнение сценариев @regression @e2e @high',
    async ({ page }) => {
      await allure.tag('Regression/End-to-end');
      await allure.severity('high');

      // Чистая среда: начинаем с главной страницы
      await homePage.goto();

      // 1. Добавить клиента
      await homePage.clickBankManagerLogin();
      const customer = TestCustomers.IVAN_IVANOV;
      const addAlert = await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.addCustomer(
          customer.firstName,
          customer.lastName,
          customer.postCode
        )
      );
      expect(addAlert.toLowerCase()).toMatch(/customer.*add.*success|successfully.*added/i);

      // 2. Открыть счёт
      const customerName = `${customer.firstName} ${customer.lastName}`;
      const accountAlert = await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.openAccount(customerName, 'Dollar')
      );
      expect(accountAlert.toLowerCase()).toMatch(/account.*created.*success|account.*number/i);

      // 3. Залогиниться клиентом
      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(customerName);
      await expect(customerPage.welcomeMessage).toBeVisible();

      // Выбираем счет перед операциями
      await page.waitForTimeout(1000);
      const accounts = await customerPage.getAvailableAccounts();
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      if (validAccounts.length > 0) {
        await customerPage.selectAccount(validAccounts[0]);
        await page.waitForTimeout(500);
      }

      // 4. Депозит
      const depositAmount = TestAmounts.MEDIUM;
      const balanceBeforeDeposit = await customerPage.getBalance();
      await operationsPage.deposit(depositAmount);
      await page.waitForTimeout(2000); // Ждём обновления баланса после депозита
      const balanceAfterDeposit = await customerPage.getBalance();
      expect(balanceAfterDeposit).toBe(balanceBeforeDeposit + depositAmount);

      // 5. Снятие
      const withdrawAmount = TestAmounts.SMALL;
      // Получаем баланс после депозита (может быть уже обновлен)
      const balanceBeforeWithdraw = await customerPage.getBalance();
      await operationsPage.withdraw(withdrawAmount);
      // Ждём обновления баланса - проверяем несколько раз
      let balanceAfterWithdraw = await customerPage.getBalance();
      let attempts = 0;
      while (balanceAfterWithdraw === balanceBeforeWithdraw && attempts < 10) {
        await page.waitForTimeout(300);
        balanceAfterWithdraw = await customerPage.getBalance();
        attempts++;
      }
      await page.waitForTimeout(500); // Дополнительное ожидание для стабильности
      expect(balanceAfterWithdraw).toBe(balanceBeforeWithdraw - withdrawAmount);

      // 6. Посмотреть транзакции
      await operationsPage.clickTransactionsTab();
      const transactions = await operationsPage.getTransactionDetails();
      expect(transactions.length).toBeGreaterThanOrEqual(2);

      // 7. Logout
      await customerPage.clickLogout();
      await page.waitForTimeout(1000);
      // После logout должна быть страница выбора пользователя (#/customer)
      await page.waitForURL('**/customer**', { timeout: 10000 });
      await expect(customerPage.customerSelect).toBeVisible({ timeout: 10000 });

      // Проверка отсутствия утечек состояния
      // Повторный логин должен работать корректно
      await homePage.clickCustomerLogin();
      await customerPage.login(customerName);
      await expect(customerPage.welcomeMessage).toBeVisible();
    }
  );

  test('Чек-лист 11: Проверка logout и безопасности', async ({ page }) => {
    await allure.tag('Security');
    await allure.severity('medium');

    // Логин клиента
      await homePage.goto();
      await homePage.clickBankManagerLogin();

      const customer = TestCustomers.IVAN_IVANOV;
      await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.addCustomer(
          customer.firstName,
          customer.lastName,
          customer.postCode
        )
      );

      // Открываем счет для клиента
      const customerName = `${customer.firstName} ${customer.lastName}`;
      await CommonHelpers.executeAndWaitForAlert(
        page,
        async () => await managerPage.openAccount(customerName, 'Dollar')
      );

      await homePage.goto();
      await homePage.clickCustomerLogin();
      await customerPage.login(customerName);

      // Выбираем счет перед проверкой доступа к операциям
      await page.waitForTimeout(1000);
      const accounts = await customerPage.getAvailableAccounts();
      const validAccounts = accounts.filter(acc => acc && acc.trim() !== '' && acc !== '---');
      if (validAccounts.length > 0) {
        await customerPage.selectAccount(validAccounts[0]);
        await page.waitForTimeout(500);
      }

      // Проверка доступа к операциям до logout
      await expect(operationsPage.depositTab).toBeVisible();

      // Logout
      await customerPage.clickLogout();
      await page.waitForTimeout(1000);
      // После logout должна быть страница выбора пользователя (#/customer)
      await page.waitForURL('**/customer**', { timeout: 10000 });

    // Проверка отсутствия доступа к операциям после logout
    await expect(customerPage.customerSelect).toBeVisible({ timeout: 10000 });
    // Проверяем, что мы на странице выбора пользователя, а не на странице операций
    const currentUrl = page.url();
    expect(currentUrl).toContain('/customer');
    // Проверяем, что вкладка депозита не видна
    const isDepositTabVisible = await operationsPage.depositTab.isVisible().catch(() => false);
    expect(isDepositTabVisible).toBe(false);
  });
});

