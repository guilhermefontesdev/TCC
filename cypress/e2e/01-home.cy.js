describe('Página Inicial — EcoFlux', () => {

  beforeEach(() => {
    cy.visit('/pages/home.html');
  });

  it('E2E-01: Carrega a página inicial corretamente', () => {
    cy.title().should('include', 'EcoFlux');
    cy.url().should('include', 'home.html');
  });

  it('E2E-02: Exibe o nome da plataforma EcoFlux', () => {
    cy.contains('EcoFlux').should('be.visible');
  });

  it('E2E-03: Botão de entrar / criar conta está visível', () => {
    cy.get('a[href*="login"]').first().should('be.visible');
  });

  it('E2E-04: Página carrega sem erros críticos de layout', () => {
    cy.get('body').should('be.visible');
    cy.get('main, #main-content').should('exist');
  });

  it('E2E-05: Link de navegação para login funciona', () => {
    cy.get('a[href*="login"]').first().click();
    cy.url().should('include', 'login.html');
  });
});
