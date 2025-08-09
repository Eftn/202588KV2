// ***********************************************************
// This file is processed and loaded automatically before your test files.
// You can change the location of this file or turn off processing
// cypress/support/e2e.ts
// ***********************************************************

import './commands';

// Alternatively you can use CommonJS syntax:
// require('./commands')

declare global {
    namespace Cypress {
        interface Chainable {
            login(username?: string, password?: string): Chainable<void>;
            logout(): Chainable<void>;
            switchPersona(persona: 'executive' | 'manager' | 'analyst' | 'operator'): Chainable<void>;
            waitForApiResponse(alias: string, timeout?: number): Chainable<void>;
            clickChart(chartTestId: string, coordinates?: { x: number; y: number }): Chainable<void>;
            editTableCell(rowIndex: number, columnIndex: number, newValue: string): Chainable<void>;
            executeUseCase(useCaseId: string): Chainable<void>;
            checkWebSocketConnection(): Chainable<void>;
            exportReport(format: 'pdf' | 'markdown' | 'html'): Chainable<void>;
            resetApplication(options?: string[]): Chainable<void>;
            checkAccessibility(): Chainable<void>;
            interceptApiCalls(): Chainable<void>;
            mockApiError(endpoint: string, statusCode: number): Chainable<void>;
            dragAndDrop(subject: string, target: string): Chainable<void>;
            checkToast(message: string, type?: 'success' | 'error' | 'info'): Chainable<void>;
            waitForLoadingToComplete(): Chainable<void>;
            checkPerformanceMetrics(): Chainable<void>;
        }
    }
}

// Prevent TypeScript from reading file as legacy script
export { };

// Global error handling
Cypress.on('uncaught:exception', (err, runnable) => {
    // Returning false here prevents Cypress from failing the test
    // We'll log the error but continue
    console.error('Uncaught exception:', err);
    return false;
});

// Before each test
beforeEach(() => {
    // Clear local storage and session storage
    cy.clearLocalStorage();
    cy.clearAllSessionStorage();

    // Set up API interceptors
    cy.interceptApiCalls();

    // Visit the app
    cy.visit('/');

    // Wait for app to load
    cy.get('[data-testid="app-container"]', { timeout: 10000 }).should('be.visible');
});

// After each test
afterEach(() => {
    // Take screenshot if test failed
    if (Cypress.currentTest.state === 'failed') {
        cy.screenshot(`failed-${Cypress.currentTest.title}`);
    }
});