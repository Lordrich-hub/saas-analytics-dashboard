/// <reference types="cypress" />

declare namespace Cypress {
  interface Chainable {
    loginByFirebase(email: string, password: string): Chainable<void>;
  }
}

Cypress.Commands.add('loginByFirebase', (email: string, password: string) => {
  // Stub auth for e2e: set a fake token in localStorage
  cy.window().then((win) => {
    win.localStorage.setItem('__cypress_user__', JSON.stringify({ email }));
  });
  cy.intercept('GET', '**/metrics/dashboard', { fixture: 'metrics.json' }).as('getDashboard');
});
