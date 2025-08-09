// ***********************************************************
// This file is processed and loaded automatically before your test files.
// You can change the location of this file or turn off processing
// cypress/support/e2e.js
// ***********************************************************

// Import commands
import './commands';

// Global error handling
Cypress.on('uncaught:exception', (err, runnable) => {
    // Returning false here prevents Cypress from failing the test
    console.error('Uncaught exception:', err);
    return false;
});

// Before each test
beforeEach(() => {
    // Clear local storage and session storage
    cy.clearLocalStorage();
    cy.clearAllSessionStorage();

    // Set up common interceptors
    cy.intercept('GET', '**/api/health', { statusCode: 200, body: { status: 'ok' } }).as('health');
    cy.intercept('POST', '**/api/auth/login', {
        statusCode: 200,
        body: {
            token: 'test-token',
            user: { id: 1, username: 'admin', role: 'admin' }
        }
    }).as('login');

    // Visit the app
    cy.visit('/');
});

// After each test
afterEach(() => {
    // Take screenshot if test failed
    if (Cypress.currentTest.state === 'failed') {
        cy.screenshot(`failed-${Cypress.currentTest.title}`);
    }
});