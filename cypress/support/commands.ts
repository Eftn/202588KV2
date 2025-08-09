/// <reference types="cypress" />

// Custom command to login
Cypress.Commands.add('login', (username = 'admin', password = 'admin123') => {
    cy.request('POST', `${Cypress.env('apiUrl')}/auth/login`, {
        username,
        password
    }).then((response) => {
        window.localStorage.setItem('authToken', response.body.token);
        window.localStorage.setItem('user', JSON.stringify(response.body.user));
    });
});

// Custom command to logout
Cypress.Commands.add('logout', () => {
    window.localStorage.removeItem('authToken');
    window.localStorage.removeItem('user');
    cy.visit('/');
});

// Custom command to switch persona
Cypress.Commands.add('switchPersona', (persona: 'executive' | 'manager' | 'analyst' | 'operator') => {
    cy.get('[data-testid="persona-switcher"]').click();
    cy.get(`[data-testid="persona-${persona}"]`).click();
    cy.wait('@personaData');
});

// Custom command to wait for API response
Cypress.Commands.add('waitForApiResponse', (alias: string, timeout = 10000) => {
    cy.wait(`@${alias}`, { timeout });
});

// Custom command to click on charts
Cypress.Commands.add('clickChart', (chartTestId: string, coordinates = { x: 100, y: 100 }) => {
    cy.get(`[data-testid="${chartTestId}"]`)
        .find('canvas')
        .click(coordinates.x, coordinates.y);
});

// Custom command to edit table cells
Cypress.Commands.add('editTableCell', (rowIndex: number, columnIndex: number, newValue: string) => {
    cy.get('tbody tr').eq(rowIndex).find('td').eq(columnIndex).dblclick();
    cy.get('input[type="text"]').clear().type(`${newValue}{enter}`);
});

// Custom command to execute use cases
Cypress.Commands.add('executeUseCase', (useCaseId: string) => {
    cy.get(`[data-testid="use-case-${useCaseId}"]`).click();
    cy.get('[data-testid="execute-button"]').click();
    cy.wait('@executeUseCase');
});

// Custom command to check WebSocket connection
Cypress.Commands.add('checkWebSocketConnection', () => {
    cy.window().its('socket').should('exist');
    cy.window().its('socket.connected').should('be.true');
});

// Custom command to export reports
Cypress.Commands.add('exportReport', (format: 'pdf' | 'markdown' | 'html') => {
    cy.get('[data-testid="export-button"]').click();
    cy.get(`[data-testid="export-${format}"]`).click();
    cy.wait('@exportReport');
});

// Custom command to reset application
Cypress.Commands.add('resetApplication', (options = []) => {
    cy.get('[data-testid="reset-manager"]').click();

    if (options.length > 0) {
        options.forEach(option => {
            cy.get(`[data-testid="reset-${option}"]`).check();
        });
    } else {
        cy.get('[data-testid="reset-all"]').check();
    }

    cy.get('[data-testid="confirm-reset"]').click();
    cy.get('[data-testid="reset-confirm-dialog"] button').contains('Reset').click();
});

// Custom command to check accessibility
Cypress.Commands.add('checkAccessibility', () => {
    cy.injectAxe();
    cy.checkA11y();
});

// Custom command to intercept API calls
Cypress.Commands.add('interceptApiCalls', () => {
    // Auth endpoints
    cy.intercept('POST', '**/api/auth/login', { fixture: 'auth/login.json' }).as('login');
    cy.intercept('POST', '**/api/auth/logout').as('logout');

    // Dashboard endpoints
    cy.intercept('GET', '**/api/dashboard/**').as('dashboardData');
    cy.intercept('GET', '**/api/claims/**').as('claimsData');
    cy.intercept('GET', '**/api/appeals/**').as('appealsData');
    cy.intercept('GET', '**/api/agents/**').as('agentsData');
    cy.intercept('GET', '**/api/analytics/**').as('analyticsData');

    // Persona endpoints
    cy.intercept('GET', '**/api/personas/**').as('personaData');

    // Use case endpoints
    cy.intercept('POST', '**/api/use-cases/*/execute').as('executeUseCase');
    cy.intercept('GET', '**/api/use-cases/*/status').as('useCaseStatus');

    // Export endpoints
    cy.intercept('POST', '**/api/reports/export').as('exportReport');

    // WebSocket
    cy.intercept('GET', '**/socket.io/**').as('websocket');
});

// Custom command to mock API errors
Cypress.Commands.add('mockApiError', (endpoint: string, statusCode: number) => {
    cy.intercept('GET', endpoint, {
        statusCode,
        body: { error: `Mocked error with status ${statusCode}` }
    }).as('apiError');
});

// Custom command for drag and drop
Cypress.Commands.add('dragAndDrop', (subject: string, target: string) => {
    cy.get(subject).trigger('dragstart');
    cy.get(target).trigger('drop');
});

// Custom command to check toast messages
Cypress.Commands.add('checkToast', (message: string, type = 'success') => {
    cy.get(`[data-testid="toast-${type}"]`)
        .should('be.visible')
        .and('contain', message);
});

// Custom command to wait for loading to complete
Cypress.Commands.add('waitForLoadingToComplete', () => {
    cy.get('[data-testid="loading-spinner"]').should('not.exist');
    cy.get('[data-testid="skeleton-loader"]').should('not.exist');
});

// Custom command to check performance metrics
Cypress.Commands.add('checkPerformanceMetrics', () => {
    cy.window().then((win) => {
        const performance = win.performance;
        const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

        expect(navigationTiming.loadEventEnd - navigationTiming.fetchStart).to.be.lessThan(3000);
        expect(navigationTiming.domContentLoadedEventEnd - navigationTiming.fetchStart).to.be.lessThan(2000);

        cy.task('log', {
            'Page Load Time': `${navigationTiming.loadEventEnd - navigationTiming.fetchStart}ms`,
            'DOM Content Loaded': `${navigationTiming.domContentLoadedEventEnd - navigationTiming.fetchStart}ms`,
            'First Paint': `${performance.getEntriesByName('first-paint')[0]?.startTime || 'N/A'}ms`
        });
    });
});

// Export to satisfy TypeScript
export { };