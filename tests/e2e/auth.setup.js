const { test: setup } = require('@playwright/test');

const BASE = 'https://ecoflux-tcc.vercel.app';
const EMAIL = 'aluno.tcc.av2@ecoflux.test';
const SENHA = 'Teste@2026';

setup('autenticar usuario de teste', async ({ page }) => {
  const res = await page.request.post(`${BASE}/api/auth/login`, {
    data: { email: EMAIL, senha: SENHA },
  });

  if (!res.ok()) {
    // Registrar usuário se não existir
    await page.request.post(`${BASE}/api/auth/register`, {
      data: { nome: 'Aluno TCC AV2', email: EMAIL, senha: SENHA },
    });
    const res2 = await page.request.post(`${BASE}/api/auth/login`, {
      data: { email: EMAIL, senha: SENHA },
    });
    const body = await res2.json();
    await page.addInitScript((data) => {
      localStorage.setItem('eco_token', data.token);
      localStorage.setItem('eco_user', JSON.stringify(data.user));
    }, body);
  } else {
    const body = await res.json();
    await page.addInitScript((data) => {
      localStorage.setItem('eco_token', data.token);
      localStorage.setItem('eco_user', JSON.stringify(data.user));
    }, body);
  }

  await page.goto(`${BASE}/pages/dashboard.html`);
  await page.context().storageState({ path: 'tests/e2e/.auth.json' });
});
