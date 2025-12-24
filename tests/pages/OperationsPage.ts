import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Customer Operations (Deposit, Withdraw, Transactions)
 */
export class OperationsPage {
  readonly page: Page;
  readonly depositTab: Locator;
  readonly withdrawlTab: Locator;
  readonly transactionsTab: Locator;
  readonly depositAmountInput: Locator;
  readonly depositButton: Locator;
  readonly withdrawAmountInput: Locator;
  readonly withdrawButton: Locator;
  readonly transactionsTable: Locator;
  readonly resetButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    this.page = page;
    // Вкладки операций (AngularJS ng-click)
    this.depositTab = page.locator('button[ng-click="deposit()"]');
    this.withdrawlTab = page.locator('button[ng-click="withdrawl()"]');
    this.transactionsTab = page.locator('button[ng-click="transactions()"]');
    // Поля ввода суммы (ng-model="amount")
    // Используем first/last для различения, так как на странице одновременно видна только одна форма
    this.depositAmountInput = page.locator('input[ng-model="amount"]').first();
    this.depositButton = page.locator('button[type="submit"]:has-text("Deposit")');
    this.withdrawAmountInput = page.locator('input[ng-model="amount"]').first(); // Используем first, так как после клика на вкладку это будет единственное видимое поле
    this.withdrawButton = page.locator('button[type="submit"]:has-text("Withdraw")');
    // Таблица транзакций
    this.transactionsTable = page.locator('table.table-bordered');
    this.resetButton = page.locator('button:has-text("Reset")');
    this.backButton = page.locator('button:has-text("Back")');
  }

  /**
   * Click Deposit tab
   */
  async clickDepositTab(): Promise<void> {
    await this.depositTab.click();
  }

  /**
   * Enter deposit amount
   */
  async enterDepositAmount(amount: number): Promise<void> {
    await this.depositAmountInput.fill(amount.toString());
  }

  /**
   * Click Deposit button
   */
  async clickDepositButton(): Promise<void> {
    await this.depositButton.click();
  }

  /**
   * Perform deposit operation
   */
  async deposit(amount: number): Promise<void> {
    await this.clickDepositTab();
    await this.page.waitForTimeout(500); // Ждём появления поля ввода
    await this.depositAmountInput.waitFor({ state: 'visible' });
    await this.enterDepositAmount(amount);
    await this.clickDepositButton();
  }

  /**
   * Click Withdrawl tab
   */
  async clickWithdrawlTab(): Promise<void> {
    await this.withdrawlTab.click();
  }

  /**
   * Enter withdraw amount
   */
  async enterWithdrawAmount(amount: number): Promise<void> {
    // Очищаем поле перед заполнением
    await this.withdrawAmountInput.clear();
    await this.page.waitForTimeout(100);
    await this.withdrawAmountInput.fill(amount.toString());
    await this.page.waitForTimeout(100);
  }

  /**
   * Click Withdraw button
   */
  async clickWithdrawButton(): Promise<void> {
    await this.withdrawButton.click();
  }

  /**
   * Perform withdraw operation
   */
  async withdraw(amount: number): Promise<void> {
    await this.clickWithdrawlTab();
    // Ждём, пока форма полностью загрузится
    await this.page.waitForTimeout(500);
    await this.withdrawButton.waitFor({ state: 'visible' });
    
    // Находим поле ввода заново после переключения вкладки
    // Это гарантирует, что мы работаем с правильным полем
    const withdrawInput = this.page.locator('input[ng-model="amount"]').first();
    await withdrawInput.waitFor({ state: 'visible' });
    await withdrawInput.waitFor({ state: 'attached' });
    
    // Очищаем поле и заполняем заново
    await withdrawInput.click(); // Фокусируемся на поле
    await this.page.waitForTimeout(100);
    await withdrawInput.clear();
    await this.page.waitForTimeout(100);
    
    // Заполняем поле посимвольно для надежности
    const amountStr = amount.toString();
    await withdrawInput.fill(amountStr);
    await this.page.waitForTimeout(200);
    
    // Проверяем, что значение введено правильно
    const inputValue = await withdrawInput.inputValue();
    const enteredAmount = parseInt(inputValue, 10);
    
    if (isNaN(enteredAmount) || enteredAmount !== amount) {
      // Если значение не совпадает, пробуем еще раз с более агрессивной очисткой
      await withdrawInput.click({ clickCount: 3 }); // Выделяем весь текст
      await this.page.keyboard.press('Delete');
      await this.page.waitForTimeout(100);
      await withdrawInput.fill(amountStr);
      await this.page.waitForTimeout(200);
      
      // Финальная проверка
      const finalValue = await withdrawInput.inputValue();
      const finalAmount = parseInt(finalValue, 10);
      if (isNaN(finalAmount) || finalAmount !== amount) {
        throw new Error(`Failed to enter withdraw amount. Expected: ${amount}, Got: ${finalAmount}`);
      }
    }
    
    await this.clickWithdrawButton();
    // Ждём немного после клика, чтобы операция обработалась
    await this.page.waitForTimeout(300);
  }

  /**
   * Click Transactions tab
   */
  async clickTransactionsTab(): Promise<void> {
    await this.transactionsTab.click();
  }

  /**
   * Get transaction count
   */
  async getTransactionCount(): Promise<number> {
    const rows = await this.page.locator('table.table-bordered tbody tr').count();
    return rows;
  }

  /**
   * Get transaction details
   * Формат таблицы: Date-Time | Amount | Transaction Type
   */
  async getTransactionDetails(): Promise<Array<{ date: string; amount: string; type: string }>> {
    const transactions: Array<{ date: string; amount: string; type: string }> = [];
    // Ждём появления таблицы
    await this.transactionsTable.waitFor({ state: 'visible' });
    const rows = await this.page.locator('table tbody tr').all();

    for (const row of rows) {
      const cells = await row.locator('td').all();
      if (cells.length >= 3) {
        const date = (await cells[0].textContent()) || '';
        const amount = (await cells[1].textContent()) || '';
        const type = (await cells[2].textContent()) || '';
        transactions.push({ date: date.trim(), amount: amount.trim(), type: type.trim() });
      }
    }

    return transactions;
  }

  /**
   * Click Reset button to clear transactions
   */
  async clickReset(): Promise<void> {
    await this.resetButton.click();
  }

  /**
   * Click Back button
   */
  async clickBack(): Promise<void> {
    await this.backButton.click();
  }

  /**
   * Check if deposit input is visible
   */
  async isDepositInputVisible(): Promise<boolean> {
    return await this.depositAmountInput.isVisible();
  }

  /**
   * Check if withdraw input is visible
   */
  async isWithdrawInputVisible(): Promise<boolean> {
    return await this.withdrawAmountInput.isVisible();
  }
}

