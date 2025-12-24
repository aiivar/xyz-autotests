import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Home/Login page
 */
export class HomePage {
  readonly page: Page;
  readonly customerLoginButton: Locator;
  readonly bankManagerLoginButton: Locator;
  readonly homeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Селекторы для кнопок на главной странице XYZ Bank
    this.customerLoginButton = page.locator('button:has-text("Customer Login")');
    this.bankManagerLoginButton = page.locator('button:has-text("Bank Manager Login")');
    this.homeButton = page.locator('button.home, button:has-text("Home")');
  }

  /**
   * Navigate to the home page
   */
  async goto(): Promise<void> {
    // Используем полный URL для приложения XYZ Bank
    // Важно: используем полный URL, чтобы избежать редиректов на главную страницу сайта
    const url = 'https://www.globalsqa.com/angularJs-protractor/BankingProject/#/login';
    // Используем глобальный navigationTimeout из конфига (60000ms)
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    
    // Проверяем, что мы на правильной странице (не редирект на главную)
    const currentUrl = this.page.url();
    if (!currentUrl.includes('BankingProject')) {
      throw new Error(`Wrong page loaded. Expected BankingProject, got: ${currentUrl}`);
    }
    
    // Ждём загрузки AngularJS приложения - ждём появления любой из кнопок
    // Используем более гибкое ожидание с увеличенным таймаутом (60 секунд)
    try {
      await this.customerLoginButton.waitFor({ state: 'visible', timeout: 60000 });
    } catch {
      // Если первая кнопка не появилась, пробуем вторую
      await this.bankManagerLoginButton.waitFor({ state: 'visible', timeout: 60000 });
    }
  }

  /**
   * Click Customer Login button
   */
  async clickCustomerLogin(): Promise<void> {
    await this.customerLoginButton.click();
  }

  /**
   * Click Bank Manager Login button
   */
  async clickBankManagerLogin(): Promise<void> {
    await this.bankManagerLoginButton.click();
  }

  /**
   * Check if Customer Login button is visible
   */
  async isCustomerLoginVisible(): Promise<boolean> {
    return await this.customerLoginButton.isVisible();
  }

  /**
   * Check if Bank Manager Login button is visible
   */
  async isBankManagerLoginVisible(): Promise<boolean> {
    return await this.bankManagerLoginButton.isVisible();
  }

  /**
   * Click Home button to return to home page
   */
  async clickHome(): Promise<void> {
    await this.homeButton.click();
  }
}

