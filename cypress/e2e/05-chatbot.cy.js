describe('Assistente IA — EcoBot', () => {

  beforeEach(() => {
    cy.loginApi();
    cy.visit('/pages/chatbot.html');
  });

  it('E2E-22: Página do chatbot carrega corretamente', () => {
    cy.url().should('include', 'chatbot.html');
    cy.contains(/ecobot|assistente|chat/i, { timeout: 8000 }).should('be.visible');
  });

  it('E2E-23: Campo de input de mensagem está visível', () => {
    cy.get('input[type="text"], textarea, [placeholder*="mensagem"], [placeholder*="pergunta"]', { timeout: 8000 })
      .first()
      .should('be.visible');
  });

  it('E2E-24: Botão de enviar mensagem existe', () => {
    cy.get('button[type="submit"], button[aria-label*="enviar"], button[id*="send"]', { timeout: 8000 })
      .first()
      .should('exist');
  });

  it('E2E-25: Enviar mensagem retorna resposta do EcoBot', () => {
    cy.get('input[type="text"], textarea, [placeholder*="mensagem"]', { timeout: 8000 })
      .first()
      .type('Como posso economizar energia?');
    cy.get('button[type="submit"], button[aria-label*="enviar"], #sendBtn', { timeout: 8000 })
      .first()
      .click();
    cy.get('[class*="message"], [class*="chat"], [class*="reply"], [class*="bot"]', { timeout: 15000 })
      .should('have.length.greaterThan', 1);
  });

  it('E2E-26: Chips de sugestão de tópicos existem', () => {
    cy.get('[class*="chip"], [class*="suggestion"], [class*="topic"]', { timeout: 8000 })
      .should('have.length.greaterThan', 0);
  });
});
