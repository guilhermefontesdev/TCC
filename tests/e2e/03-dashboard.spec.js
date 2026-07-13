const { test, expect } = require('@playwright/test');

test.describe('Dashboard — Monitoramento de Consumo', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/dashboard.html');
    await page.waitForLoadState('domcontentloaded');
  });

  test('E2E-11: Dashboard carrega após login via token', async ({ page }) => {
    await expect(page).toHaveURL(/dashboard\.html/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('E2E-12: Cards de métricas (KPIs) estão visíveis', async ({ page }) => {
    // KPI cards têm label com classe kpi-label
    const kpiLabel = page.locator('.kpi-label, .kpi-value').first();
    await expect(kpiLabel).toBeVisible({ timeout: 10000 });
    const count = await page.locator('.kpi-label').count();
    expect(count).toBeGreaterThan(0);
  });

  test('E2E-13: Gráfico de consumo é renderizado', async ({ page }) => {
    const canvas = page.locator('canvas');
    await expect(canvas.first()).toBeVisible({ timeout: 10000 });
  });

  test('E2E-14: Navbar está visível com links de navegação', async ({ page }) => {
    await expect(page.locator('#navbar, nav, header').first()).toBeVisible();
    const links = page.locator('a[href*=".html"]');
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
  });

  test('E2E-15: Toggle de modo escuro altera o tema', async ({ page }) => {
    const toggle = page.locator(
      'button[aria-label*="tema"], button[aria-label*="escuro"], button[aria-label*="dark"], #themeToggle'
    ).first();
    await toggle.click({ force: true });
    const htmlClass = await page.locator('html').getAttribute('class');
    expect(htmlClass).toContain('dark');
  });

  test('E2E-16: Título da página contém Dashboard ou EcoFlux', async ({ page }) => {
    await expect(page).toHaveTitle(/dashboard|ecoflux/i);
    await expect(page.getByText(/dashboard|consumo|monitoramento/i).first()).toBeVisible();
  });
});
