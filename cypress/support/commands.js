const BASE = 'https://ecoflux-tcc.vercel.app';

Cypress.Commands.add('loginApi', (email = 'aluno.tcc.av2@ecoflux.test', senha = 'Teste@2026') => {
  cy.request('POST', `${BASE}/api/auth/login`, { email, senha }).then((res) => {
    window.localStorage.setItem('eco_token', res.body.token);
    window.localStorage.setItem('eco_user', JSON.stringify(res.body.user));
  });
});
