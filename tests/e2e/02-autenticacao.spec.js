const { test, expect } = require('@playwright/test');

const EMAIL_TESTE = 'aluno.tcc.av2@ecoflux.test';
const SENHA_TESTE = 'Teste@2026';

test.describe('Autenticação — Login e Cadastro', () => {

  test.use({ storageState: { cookies: [], origins: [] } }); // sem estado salvo

  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/login.html');
    await page.waitForLoadState('domcontentloaded');
  });

  test('E2E-06: Página de login carrega com formulário visível', async ({ page }) => {
    await expect(page.locator('input[type="email"], input[name="email"], #email').first()).toBeVisible();
    await expect(page.locator('input[type="password"], input[name="senha"], #senha').first()).toBeVisible();
  });

  test('E2E-07: Login com credenciais válidas redireciona para dashboard', async ({ page }) => {
    await page.locator('input[type="email"], #email').first().fill(EMAIL_TESTE);
    await page.locator('input[type="password"], #senha').first().fill(SENHA_TESTE);
    await page.locator('button[type="submit"], .btn-primary').first().click();
    await expect(page).toHaveURL(/dashboard\.html/, { timeout: 12000 });
  });

  test('E2E-08: Login com senha errada exibe mensagem de erro', async ({ page }) => {
    await page.locator('input[type="email"], #email').first().fill(EMAIL_TESTE);
    await page.locator('input[type="password"], #senha').first().fill('SenhaErrada999');
    await page.locator('button[type="submit"], .btn-primary').first().click();
    await expect(page.getByText(/incorretos|inválid|erro|falhou/i).first()).toBeVisible({ timeout: 8000 });
  });

  test('E2E-09: Campo de email inválido mostra validação HTML5', async ({ page }) => {
    await page.locator('input[type="email"], #email').first().fill('emailerrado');
    await page.locator('input[type="password"], #senha').first().fill(SENHA_TESTE);
    await page.locator('button[type="submit"], .btn-primary').first().click();
    const emailInput = page.locator('input[type="email"], #email').first();
    const isValid = await emailInput.evaluate(el => el.validity.valid);
    expect(isValid).toBe(false);
  });

  test('E2E-10: Toggle de mostrar/esconder senha funciona', async ({ page }) => {
    await expect(page.locator('#loginSenha')).toHaveAttribute('type', 'password');
    await page.locator('#toggleLoginSenha').click();
    const type = await page.locator('#loginSenha').getAttribute('type');
    expect(type).toBe('text');
  });
});
