import { Page } from '@playwright/test';

/**
 * Helper for handling browser alerts and dialogs
 */
export class AlertHandler {
  /**
   * Wait for and accept alert dialog
   */
  static async acceptAlert(page: Page, timeout: number = 5000): Promise<string> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Alert timeout'));
      }, timeout);

      page.once('dialog', async (dialog) => {
        clearTimeout(timer);
        const message = dialog.message();
        await dialog.accept();
        resolve(message);
      });
    });
  }

  /**
   * Wait for and dismiss alert dialog
   */
  static async dismissAlert(page: Page, timeout: number = 5000): Promise<string> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Alert timeout'));
      }, timeout);

      page.once('dialog', async (dialog) => {
        clearTimeout(timer);
        const message = dialog.message();
        await dialog.dismiss();
        resolve(message);
      });
    });
  }

  /**
   * Wait for confirm dialog and accept
   */
  static async acceptConfirm(page: Page, timeout: number = 5000): Promise<string> {
    return this.acceptAlert(page, timeout);
  }

  /**
   * Wait for confirm dialog and dismiss
   */
  static async dismissConfirm(page: Page, timeout: number = 5000): Promise<string> {
    return this.dismissAlert(page, timeout);
  }

  /**
   * Wait for prompt dialog, enter text and accept
   */
  static async acceptPrompt(
    page: Page,
    text: string,
    timeout: number = 5000
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Prompt timeout'));
      }, timeout);

      page.once('dialog', async (dialog) => {
        clearTimeout(timer);
        const message = dialog.message();
        await dialog.accept(text);
        resolve(message);
      });
    });
  }
}

