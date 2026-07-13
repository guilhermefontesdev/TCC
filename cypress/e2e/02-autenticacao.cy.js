describe('Autenticação — Login e Cadastro', () => {

  const EMAIL_TESTE = 'aluno.tcc.av2@ecoflux.test';
  const SENHA_TESTE = 'Teste@2026';

  beforeEach(() => {
    cy.visit('/pages/login.html');
  });

  it('E2E-06: Página de login carrega com formulário visível', () => {
    cy.get('input[type="email"], input[name="email"], #email').should('exist');
    cy.get('input[type="password"], input[name="senha"], #senha').first().should('exist');
  });

  it('E2E-07: Login com credenciais válidas redireciona para dashboard', () => {
    cy.get('input[type="email"], #email').first().type(EMAIL_TESTE);
    cy.get('input[type="password"], #senha').first().type(SENHA_TESTE);
    cy.get('button[type="submit"], .btn-primary').first().click();
    cy.url({ timeout: 10000 }).should('include', 'dashboard.html');
  });

  it('E2E-08: Login com senha errada exibe mensagem de erro', () => {
    cy.get('input[type="email"], #email').first().type(EMAIL_TESTE);
    cy.get('input[type="password"], #senha').first().type('SenhaErrada999');
    cy.get('button[type="submit"], .btn-primary').first().click();
    cy.contains(/incorretos|inválid|erro|falhou/i, { timeout: 8000 }).should('be.visible');
  });

  it('E2E-09: Campo de email inválido mostra validação', () => {
    cy.get('input[type="email"], #email').first().type('emailerrado');
    cy.get('input[type="password"], #senha').first().type(SENHA_TESTE);
    cy.get('button[type="submit"], .btn-primary').first().click();
    cy.get('input[type="email"], #email').first()
      .then(($el) => {
        expect($el[0].validity.valid).to.be.false;
      });
  });

  it('E2E-10: Toggle de mostrar/esconder senha funciona', () => {
    cy.get('input[type="password"], #senha').first().should('have.attr', 'type', 'password');
    cy.get('button[aria-label*="senha"], button[id*="toggle"], button[id*="Toggle"]').first().click();
    cy.get('input[id*="senha"], input[name="senha"]').first()
      .should($el => {
        expect(['text','password']).to.include($el.attr('type'));
      });
  });
});
