describe('Dashboard — Monitoramento de Consumo', () => {

  beforeEach(() => {
    cy.loginApi();
    cy.visit('/pages/dashboard.html');
  });

  it('E2E-11: Dashboard carrega após login via token', () => {
    cy.url().should('include', 'dashboard.html');
    cy.get('body').should('be.visible');
  });

  it('E2E-12: Cards de métricas (KPIs) estão visíveis', () => {
    cy.get('.card, [class*="kpi"], [class*="metric"]', { timeout: 8000 })
      .should('have.length.greaterThan', 2);
  });

  it('E2E-13: Gráfico de consumo é renderizado', () => {
    cy.get('canvas', { timeout: 8000 }).should('have.length.greaterThan', 0);
  });

  it('E2E-14: Navbar está visível com links de navegação', () => {
    cy.get('#navbar, nav, header').should('be.visible');
    cy.get('a[href*=".html"]').should('have.length.greaterThan', 2);
  });

  it('E2E-15: Toggle de modo escuro altera o tema', () => {
    cy.get('button[aria-label*="tema"], button[aria-label*="escuro"], button[aria-label*="dark"], #themeToggle')
      .first()
      .click({ force: true });
    cy.get('html').should('have.class', 'dark');
  });

  it('E2E-16: Título da página contém "Dashboard"', () => {
    cy.title().should('match', /dashboard|ecoflux/i);
    cy.contains(/dashboard|consumo|monitoramento/i).should('be.visible');
  });
});
