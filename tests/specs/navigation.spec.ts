import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { allure } from 'allure-playwright';

/**
 * Группа 1: Главная страница и навигация
 * TC-BP-001 — Главная страница — доступность
 */
test.describe('Navigation and Home Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Автоматически закрываем любые alert'ы, которые могут появиться при загрузке
    page.on('dialog', async (dialog) => {
      await dialog.accept();
    });
    const homePage = new HomePage(page);
    await homePage.goto();
  });

  test(
    'TC-BP-001: Главная страница — доступность @smoke @high',
    async ({ page }) => {
      await allure.tag('UI/Smoke');
      await allure.severity('high');

      const homePage = new HomePage(page);

      // Проверка загрузки страницы
      await expect(page).toHaveTitle(/.*XYZ Bank.*/);

      // Проверка видимости кнопок
      await expect(homePage.customerLoginButton).toBeVisible();
      await expect(homePage.bankManagerLoginButton).toBeVisible();

      // Проверка кликабельности кнопок
      await expect(homePage.customerLoginButton).toBeEnabled();
      await expect(homePage.bankManagerLoginButton).toBeEnabled();
    }
  );

  test('Проверка кликабельности кнопки Customer Login', async ({ page }) => {
    await allure.tag('UI');
    await allure.severity('medium');

    const homePage = new HomePage(page);

    await homePage.clickCustomerLogin();

    // Проверка перехода на страницу выбора клиента
    await expect(page.locator('select#userSelect')).toBeVisible();
  });

  test('Проверка кликабельности кнопки Bank Manager Login', async ({ page }) => {
    await allure.tag('UI');
    await allure.severity('medium');

    const homePage = new HomePage(page);

    await homePage.clickBankManagerLogin();

    // Проверка появления кнопок менеджера
    await expect(page.locator('button:has-text("Add Customer")')).toBeVisible();
    await expect(page.locator('button:has-text("Open Account")')).toBeVisible();
    await expect(page.locator('button:has-text("Customers")')).toBeVisible();
  });

  test('Проверка перехода между страницами', async ({ page }) => {
    await allure.tag('UI');
    await allure.severity('low');

    const homePage = new HomePage(page);

    // Переход на страницу менеджера
    await homePage.clickBankManagerLogin();
    await expect(page.locator('button:has-text("Add Customer")')).toBeVisible();

    // Возврат на главную
    await homePage.clickHome();
    await expect(homePage.customerLoginButton).toBeVisible();
    await expect(homePage.bankManagerLoginButton).toBeVisible();
  });
});

