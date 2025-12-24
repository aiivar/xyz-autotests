import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Customer Login page
 */
export class CustomerPage {
  readonly page: Page;
  readonly customerSelect: Locator;
  readonly loginButton: Locator;
  readonly welcomeMessage: Locator;
  readonly accountSelect: Locator;
  readonly balanceLabel: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Селектор для выбора клиента
    this.customerSelect = page.locator('select#userSelect');
    // Кнопка входа
    this.loginButton = page.locator('button[type="submit"]:has-text("Login")');
    // Приветственное сообщение после входа
    this.welcomeMessage = page.locator('.fontBig.ng-binding');
    // Выбор счёта
    this.accountSelect = page.locator('select#accountSelect');
    // Баланс - используем контейнер с балансом для проверки видимости, а для получения значения используем отдельный метод
    this.balanceLabel = page.locator('div.center').filter({ hasText: /Balance/ });
    // Кнопка выхода
    this.logoutButton = page.locator('button.logout');
  }

  /**
   * Select customer from dropdown
   */
  async selectCustomer(customerName: string): Promise<void> {
    // Формат может быть "First Last" или "First Last PostCode"
    await this.customerSelect.waitFor({ state: 'visible' });
    // Пробуем выбрать по label, если не получится - по тексту
    try {
      await this.customerSelect.selectOption({ label: customerName });
    } catch {
      // Если не найдено по label, пробуем по тексту
      await this.customerSelect.selectOption({ text: customerName });
    }
    // Ждём обновления после выбора
    await this.page.waitForTimeout(500);
  }

  /**
   * Click Login button
   */
  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

  /**
   * Login as customer
   */
  async login(customerName: string): Promise<void> {
    await this.selectCustomer(customerName);
    await this.clickLogin();
  }

  /**
   * Get welcome message text
   */
  async getWelcomeMessage(): Promise<string> {
    return await this.welcomeMessage.textContent() || '';
  }

  /**
   * Check if customer is logged in
   */
  async isLoggedIn(): Promise<boolean> {
    return await this.welcomeMessage.isVisible();
  }

  /**
   * Select account from dropdown
   */
  async selectAccount(accountNumber: string): Promise<void> {
    await this.accountSelect.waitFor({ state: 'visible' });
    try {
      await this.accountSelect.selectOption({ value: accountNumber });
    } catch {
      // Если не найдено по value, пробуем по тексту
      await this.accountSelect.selectOption({ text: accountNumber });
    }
    await this.page.waitForTimeout(500);
  }

  /**
   * Get current balance
   */
  async getBalance(): Promise<number> {
    // Используем более надежный способ: находим div с текстом "Balance" и берем следующий strong
    const balanceContainer = this.page.locator('div.center').filter({ hasText: /Balance/ });
    await balanceContainer.waitFor({ state: 'visible' });
    
    // Находим все strong элементы в контейнере и берем тот, который содержит число баланса
    // Структура: Account Number : <strong>1016</strong>, Balance : <strong>0</strong>, Currency : <strong>Dollar</strong>
    // Нужен второй strong (индекс 1)
    const balanceElement = balanceContainer.locator('strong.ng-binding').nth(1);
    await balanceElement.waitFor({ state: 'visible' });
    const balanceText = await balanceElement.textContent();
    if (!balanceText) return 0;
    // Извлекаем число из текста
    const match = balanceText.trim().match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  /**
   * Get available accounts
   */
  async getAvailableAccounts(): Promise<string[]> {
    const options = await this.accountSelect.locator('option').all();
    const accounts: string[] = [];
    for (const option of options) {
      const value = await option.getAttribute('value');
      if (value) {
        accounts.push(value);
      }
    }
    return accounts;
  }

  /**
   * Click Logout button
   */
  async clickLogout(): Promise<void> {
    await this.logoutButton.click();
  }

  /**
   * Check if login button is enabled
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    return await this.loginButton.isEnabled();
  }
}

