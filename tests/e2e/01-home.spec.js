const { test, expect } = require('@playwright/test');

test.describe('Página Inicial — EcoFlux', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/home.html');
  });

  test('E2E-01: Carrega a página inicial corretamente', async ({ page }) => {
    await expect(page).toHaveTitle(/EcoFlux/i);
    await expect(page).toHaveURL(/home\.html/);
  });

  test('E2E-02: Exibe o nome da plataforma EcoFlux', async ({ page }) => {
    await expect(page.getByText('EcoFlux').first()).toBeVisible();
  });

  test('E2E-03: Botão de entrar / criar conta está visível', async ({ page }) => {
    await expect(page.locator('a[href*="login"]').first()).toBeVisible();
  });

  test('E2E-04: Página carrega sem erros críticos de layout', async ({ page }) => {
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('main, #main-content')).toBeVisible();
  });

  test('E2E-05: Link de navegação para login funciona', async ({ page }) => {
    await page.locator('a[href*="login"]').first().click();
    await expect(page).toHaveURL(/login\.html/);
  });
});
