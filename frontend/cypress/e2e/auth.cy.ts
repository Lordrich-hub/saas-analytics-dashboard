describe('Login Page', () => {
  beforeEach(() => cy.visit('/auth/login'));

  it('displays login form', () => {
    cy.get('h1').should('contain', 'AnalyticsSaaS');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('contain', 'Sign in');
  });

  it('shows validation errors for empty submit', () => {
    cy.get('button[type="submit"]').click();
    cy.get('.form-field__error').should('have.length.gte', 1);
  });

  it('shows validation error for invalid email', () => {
    cy.get('input[type="email"]').type('not-an-email').blur();
    cy.get('.form-field__error').should('contain', 'valid email');
  });

  it('shows error for short password', () => {
    cy.get('input[type="password"]').type('short').blur();
    cy.get('.form-field__error').should('contain', '8 characters');
  });
});
