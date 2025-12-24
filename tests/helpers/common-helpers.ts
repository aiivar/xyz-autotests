import { Page } from '@playwright/test';

/**
 * Common helper functions for tests
 */
export class CommonHelpers {
  /**
   * Handle alert dialog and return message
   * Для AngularJS приложений alert может быть как browser alert, так и AngularJS alert
   */
  static async handleAlert(page: Page): Promise<string> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Alert timeout - no dialog appeared'));
      }, 5000);

      page.once('dialog', async (dialog) => {
        clearTimeout(timeout);
        const message = dialog.message();
        await dialog.accept();
        resolve(message);
      });
    });
  }

  /**
   * Wait for alert and get message
   * Для сайта XYZ Bank используется browser alert
   * Этот метод настраивает обработчик и ждёт alert
   * ВАЖНО: Обработчик должен быть установлен ДО выполнения действия, которое вызывает alert
   */
  static async waitForAlert(page: Page, timeout: number = 15000): Promise<string> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        page.removeListener('dialog', dialogHandler);
        reject(new Error(`Alert timeout after ${timeout}ms`));
      }, timeout);

      const dialogHandler = async (dialog: any) => {
        clearTimeout(timer);
        page.removeListener('dialog', dialogHandler);
        const message = dialog.message();
        await dialog.accept();
        resolve(message);
      };

      // Настраиваем обработчик ПЕРЕД выполнением действия
      // Используем once, чтобы не перехватывать другие alert'ы
      page.once('dialog', dialogHandler);
    });
  }

  /**
   * Execute action and wait for alert
   * Удобный метод для выполнения действия и ожидания alert
   * Правильный порядок: сначала настраиваем обработчик, потом выполняем действие
   */
  static async executeAndWaitForAlert(
    page: Page,
    action: () => Promise<void>,
    timeout: number = 15000
  ): Promise<string> {
    // Сначала настраиваем обработчик alert
    const alertPromise = this.waitForAlert(page, timeout);
    // Потом выполняем действие, которое вызовет alert
    await action();
    return await alertPromise;
  }

  /**
   * Extract account number from alert message
   */
  static extractAccountNumber(alertMessage: string): string | null {
    const match = alertMessage.match(/Account created successfully with account Number :(\d+)/);
    return match ? match[1] : null;
  }

  /**
   * Wait for page to be fully loaded
   */
  static async waitForPageLoad(page: Page): Promise<void> {
    await page.waitForLoadState('networkidle');
    await page.waitForLoadState('domcontentloaded');
  }

  /**
   * Take screenshot with timestamp
   */
  static async takeScreenshot(page: Page, name: string): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    await page.screenshot({ path: `test-results/screenshots/${name}-${timestamp}.png` });
  }

  /**
   * Clear all form fields
   */
  static async clearForm(page: Page, selectors: string[]): Promise<void> {
    for (const selector of selectors) {
      await page.locator(selector).clear();
    }
  }

  /**
   * Wait for element to be visible with retry
   */
  static async waitForElementVisible(
    page: Page,
    selector: string,
    timeout: number = 10000
  ): Promise<void> {
    await page.waitForSelector(selector, { state: 'visible', timeout });
  }

  /**
   * Check if element exists
   */
  static async elementExists(page: Page, selector: string): Promise<boolean> {
    const count = await page.locator(selector).count();
    return count > 0;
  }
}

