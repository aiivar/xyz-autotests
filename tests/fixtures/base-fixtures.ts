import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { ManagerPage } from '../pages/ManagerPage';
import { CustomerPage } from '../pages/CustomerPage';
import { OperationsPage } from '../pages/OperationsPage';

/**
 * Extended fixtures with page objects
 */
export const test = base.extend<{
  homePage: HomePage;
  managerPage: ManagerPage;
  customerPage: CustomerPage;
  operationsPage: OperationsPage;
}>({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },
  managerPage: async ({ page }, use) => {
    const managerPage = new ManagerPage(page);
    await use(managerPage);
  },
  customerPage: async ({ page }, use) => {
    const customerPage = new CustomerPage(page);
    await use(customerPage);
  },
  operationsPage: async ({ page }, use) => {
    const operationsPage = new OperationsPage(page);
    await use(operationsPage);
  },
});

export { expect } from '@playwright/test';

