const { test, expect } = require('@playwright/test');

test.describe('Equipamentos — Gerenciamento de Aparelhos', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/equipamentos.html');
    await page.waitForLoadState('domcontentloaded');
  });

  test('E2E-17: Página de equipamentos carrega corretamente', async ({ page }) => {
    await expect(page).toHaveURL(/equipamentos\.html/);
    await expect(page.getByText(/equipamento|aparelho|dispositivo/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('E2E-18: Botão de adicionar equipamento está visível', async ({ page }) => {
    const addBtn = page.locator('button, a').filter({ hasText: /adicionar|novo|add/i }).first();
    await expect(addBtn).toBeVisible({ timeout: 10000 });
  });

  test('E2E-19: Campo de busca de aparelhos existe', async ({ page }) => {
    const searchInput = page.locator(
      'input[type="search"], input[type="text"], input[placeholder*="buscar"], input[placeholder*="modelo"], input[placeholder*="aparelho"], input[placeholder*="pesquisar"]'
    ).first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
  });

  test('E2E-20: Busca por "geladeira" retorna resultados', async ({ page }) => {
    const searchInput = page.locator(
      'input[type="search"], input[type="text"], input[placeholder*="buscar"], input[placeholder*="modelo"]'
    ).first();
    await searchInput.fill('geladeira');
    const results = page.locator('[class*="result"], [class*="item"], [class*="card"], li').first();
    await expect(results).toBeVisible({ timeout: 8000 });
  });

  test('E2E-21: Indicador Tuya/Demo existe na página', async ({ page }) => {
    // O banner de demonstração ou opção Tuya sempre existe no DOM
    const tuya = page.locator('#tuyaBanner, [value="tuya"], [data-tuya]').first();
    await expect(tuya).toBeAttached({ timeout: 10000 });
  });
});
