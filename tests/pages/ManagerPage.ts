import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for Bank Manager page
 */
export class ManagerPage {
  readonly page: Page;
  readonly addCustomerButton: Locator;
  readonly openAccountButton: Locator;
  readonly customersButton: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postCodeInput: Locator;
  readonly addCustomerSubmitButton: Locator;
  readonly customerSelect: Locator;
  readonly currencySelect: Locator;
  readonly processButton: Locator;
  readonly searchInput: Locator;
  readonly customersTable: Locator;
  readonly deleteButtons: Locator;

  constructor(page: Page) {
    this.page = page;
    // Кнопки менеджера банка
    this.addCustomerButton = page.locator('button:has-text("Add Customer")');
    this.openAccountButton = page.locator('button:has-text("Open Account")');
    this.customersButton = page.locator('button:has-text("Customers")');
    // Поля формы добавления клиента (AngularJS ng-model)
    this.firstNameInput = page.locator('input[ng-model="fName"]');
    this.lastNameInput = page.locator('input[ng-model="lName"]');
    this.postCodeInput = page.locator('input[ng-model="postCd"]');
    this.addCustomerSubmitButton = page.locator('button[type="submit"]:has-text("Add Customer")');
    // Селекторы для открытия счёта
    this.customerSelect = page.locator('select#userSelect');
    this.currencySelect = page.locator('select#currency');
    this.processButton = page.locator('button[type="submit"]:has-text("Process")');
    // Поиск и список клиентов
    this.searchInput = page.locator('input[ng-model="searchCustomer"]');
    this.customersTable = page.locator('table.table-bordered');
    this.deleteButtons = page.locator('button:has-text("Delete")');
  }

  /**
   * Click Add Customer button
   */
  async clickAddCustomer(): Promise<void> {
    // Используем first() так как на странице может быть две кнопки "Add Customer"
    await this.addCustomerButton.first().click();
  }

  /**
   * Fill customer form
   */
  async fillCustomerForm(firstName: string, lastName: string, postCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postCodeInput.fill(postCode);
  }

  /**
   * Submit customer form
   */
  async submitCustomerForm(): Promise<void> {
    await this.addCustomerSubmitButton.click();
  }

  /**
   * Add a new customer
   */
  async addCustomer(firstName: string, lastName: string, postCode: string): Promise<void> {
    await this.clickAddCustomer();
    await this.fillCustomerForm(firstName, lastName, postCode);
    await this.submitCustomerForm();
  }

  /**
   * Click Open Account button
   */
  async clickOpenAccount(): Promise<void> {
    await this.openAccountButton.click();
  }

  /**
   * Select customer from dropdown
   */
  async selectCustomer(customerName: string): Promise<void> {
    await this.customerSelect.waitFor({ state: 'visible' });
    // Формат может быть "First Last" или "First Last PostCode"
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
   * Select currency from dropdown
   */
  async selectCurrency(currency: 'Dollar' | 'Pound' | 'Rupee'): Promise<void> {
    await this.currencySelect.waitFor({ state: 'visible' });
    // Пробуем выбрать по value или label
    try {
      await this.currencySelect.selectOption({ label: currency });
    } catch {
      await this.currencySelect.selectOption(currency);
    }
    // Ждём обновления после выбора
    await this.page.waitForTimeout(500);
  }

  /**
   * Process account opening
   */
  async processAccountOpening(): Promise<void> {
    await this.processButton.click();
  }

  /**
   * Open account for a customer
   */
  async openAccount(customerName: string, currency: 'Dollar' | 'Pound' | 'Rupee'): Promise<void> {
    await this.clickOpenAccount();
    await this.selectCustomer(customerName);
    await this.selectCurrency(currency);
    await this.processAccountOpening();
  }

  /**
   * Click Customers button
   */
  async clickCustomers(): Promise<void> {
    await this.customersButton.click();
  }

  /**
   * Search for customer in the list
   */
  async searchCustomer(searchTerm: string): Promise<void> {
    await this.searchInput.fill(searchTerm);
  }

  /**
   * Get customer count in the table
   */
  async getCustomerCount(): Promise<number> {
    const rows = await this.page.locator('table.table-bordered tbody tr').count();
    return rows;
  }

  /**
   * Check if customer exists in the list
   */
  async isCustomerInList(firstName: string, lastName: string, postCode: string): Promise<boolean> {
    // Ждём появления таблицы
    await this.customersTable.waitFor({ state: 'visible', timeout: 5000 });
    
    // Ищем клиента по имени и фамилии (посткод может быть в отдельной колонке)
    const customerName = `${firstName} ${lastName}`;
    const rows = await this.page.locator('table.table-bordered tbody tr').all();
    
    for (const row of rows) {
      const rowText = await row.textContent();
      if (rowText && rowText.includes(firstName) && rowText.includes(lastName) && rowText.includes(postCode)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Delete customer by index
   */
  async deleteCustomer(index: number): Promise<void> {
    const deleteButtons = await this.deleteButtons.all();
    if (deleteButtons[index]) {
      await deleteButtons[index].click();
    }
  }

  /**
   * Delete customer by name
   */
  async deleteCustomerByName(firstName: string, lastName: string): Promise<void> {
    const customerRow = this.page.locator('table.table-bordered tbody tr', {
      hasText: `${firstName} ${lastName}`,
    });
    const deleteButton = customerRow.locator('button:has-text("Delete")');
    await deleteButton.click();
  }

  /**
   * Get alert message text
   */
  async getAlertMessage(): Promise<string> {
    // Wait for alert dialog
    this.page.on('dialog', async (dialog) => {
      return dialog.message();
    });
    // For AngularJS apps, alerts are usually handled differently
    // This might need adjustment based on actual implementation
    return '';
  }

  /**
   * Check if buttons are visible after manager login
   */
  async areManagerButtonsVisible(): Promise<boolean> {
    try {
      // Ждём появления кнопок
      await this.addCustomerButton.waitFor({ state: 'visible', timeout: 10000 });
      await this.openAccountButton.waitFor({ state: 'visible', timeout: 10000 });
      await this.customersButton.waitFor({ state: 'visible', timeout: 10000 });
      return true;
    } catch {
      return false;
    }
  }
}

