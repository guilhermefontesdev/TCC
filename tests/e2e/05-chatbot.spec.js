const { test, expect } = require('@playwright/test');

test.describe('Assistente IA — EcoBot', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/pages/chatbot.html');
    await page.waitForLoadState('domcontentloaded');
  });

  test('E2E-22: Página do chatbot carrega corretamente', async ({ page }) => {
    await expect(page).toHaveURL(/chatbot\.html/);
    await expect(page.getByText(/ecobot|assistente|chat/i).first()).toBeVisible({ timeout: 10000 });
  });

  test('E2E-23: Campo de input de mensagem está visível', async ({ page }) => {
    const input = page.locator(
      'input[type="text"], textarea, [placeholder*="mensagem"], [placeholder*="pergunta"], [placeholder*="escreva"], [placeholder*="diga"]'
    ).first();
    await expect(input).toBeVisible({ timeout: 10000 });
  });

  test('E2E-24: Botão de enviar mensagem existe', async ({ page }) => {
    const btn = page.locator(
      'button[type="submit"], button[aria-label*="enviar"], #sendBtn, button[id*="send"]'
    ).first();
    await expect(btn).toBeVisible({ timeout: 10000 });
  });

  test('E2E-25: Enviar mensagem retorna resposta do EcoBot', async ({ page }) => {
    const input = page.locator(
      'input[type="text"], textarea, [placeholder*="mensagem"], [placeholder*="escreva"]'
    ).first();
    await input.fill('Como posso economizar energia?');
    const btn = page.locator(
      'button[type="submit"], button[aria-label*="enviar"], #sendBtn'
    ).first();
    await btn.click();
    const botMsg = page.locator('[class*="message"], [class*="chat"], [class*="reply"], [class*="bot"]');
    await expect(botMsg.nth(1)).toBeVisible({ timeout: 20000 });
  });

  test('E2E-26: Chips de sugestão de tópicos existem', async ({ page }) => {
    const chips = page.locator('[class*="chip"], [class*="suggestion"], [class*="topic"], [class*="pill"]').first();
    await expect(chips).toBeVisible({ timeout: 10000 });
  });
});
