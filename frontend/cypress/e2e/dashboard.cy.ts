describe('Dashboard', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/metrics/dashboard', { fixture: 'metrics.json' }).as('metrics');
    cy.intercept('GET', '**/metrics/revenue*', { body: { data: [] } }).as('revenue');
    // Visit dashboard directly (auth guard bypassed in dev with proper token setup)
    cy.visit('/dashboard');
  });

  it('shows KPI cards when metrics load', () => {
    cy.wait('@metrics');
    cy.get('.kpi-card').should('have.length', 4);
    cy.get('.kpi-card__label').first().should('contain', 'Revenue');
  });
});
