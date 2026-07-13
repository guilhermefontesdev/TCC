describe('Equipamentos — Gerenciamento de Aparelhos', () => {

  beforeEach(() => {
    cy.loginApi();
    cy.visit('/pages/equipamentos.html');
  });

  it('E2E-17: Página de equipamentos carrega corretamente', () => {
    cy.url().should('include', 'equipamentos.html');
    cy.contains(/equipamento|aparelho/i, { timeout: 8000 }).should('be.visible');
  });

  it('E2E-18: Botão de adicionar equipamento está visível', () => {
    cy.get('button, a').contains(/adicionar|novo|add/i, { timeout: 8000 })
      .should('be.visible');
  });

  it('E2E-19: Campo de busca de aparelhos existe', () => {
    cy.get('input[type="search"], input[placeholder*="buscar"], input[placeholder*="modelo"], input[placeholder*="aparelho"]', { timeout: 8000 })
      .should('exist');
  });

  it('E2E-20: Busca por "geladeira" retorna resultados', () => {
    cy.get('input[type="search"], input[placeholder*="buscar"], input[placeholder*="modelo"]', { timeout: 8000 })
      .first()
      .type('geladeira');
    cy.get('[class*="result"], [class*="item"], [class*="card"]', { timeout: 6000 })
      .should('have.length.greaterThan', 0);
  });

  it('E2E-21: Badge de status Tuya é exibido', () => {
    cy.contains(/tuya|integração|iot|monitoramento/i, { timeout: 8000 })
      .should('exist');
  });
});
