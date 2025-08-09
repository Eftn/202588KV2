// Custom Cypress commands

// Login command
Cypress.Commands.add('login', (username = 'admin', password = 'admin123') => {
    cy.get('[data-testid="username-input"]').type(username);
    cy.get('[data-testid="password-input"]').type(password);
    cy.get('[data-testid="login-button"]').click();
    cy.url().should('include', '/dashboard');
});

// Logout command
Cypress.Commands.add('logout', () => {
    cy.get('[data-testid="user-menu"]').click();
    cy.get('[data-testid="logout-button"]').click();
    cy.url().should('eq', Cypress.config().baseUrl + '/');
});

// Switch persona command
Cypress.Commands.add('switchPersona', (persona) => {
    cy.get('[data-testid="persona-switcher"]').click();
    cy.get(`[data-testid="persona-${persona}"]`).click();
    cy.get('[data-testid="persona-indicator"]').should('contain', persona);
});

// Wait for loading to complete
Cypress.Commands.add('waitForLoadingToComplete', () => {
    cy.get('[data-testid="loading-spinner"]', { timeout: 10000 }).should('not.exist');
    cy.get('[data-testid="skeleton-loader"]', { timeout: 10000 }).should('not.exist');
});

// Check toast message
Cypress.Commands.add('checkToast', (message, type = 'success') => {
    cy.get(`[data-testid="toast-${type}"]`)
        .should('be.visible')
        .and('contain', message);
});

// Click chart at coordinates
Cypress.Commands.add('clickChart', (chartTestId, coordinates = { x: 100, y: 100 }) => {
    cy.get(`[data-testid="${chartTestId}"]`)
        .find('canvas')
        .click(coordinates.x, coordinates.y);
});

// Edit table cell
Cypress.Commands.add('editTableCell', (rowIndex, columnIndex, newValue) => {
    cy.get('tbody tr').eq(rowIndex).find('td').eq(columnIndex).dblclick();
    cy.get('input').clear().type(`${newValue}{enter}`);
});

// Execute use case
Cypress.Commands.add('executeUseCase', (useCaseId) => {
    cy.get(`[data-testid="use-case-card-${useCaseId}"]`).click();
    cy.get('[data-testid="execute-use-case"]').click();
    cy.get('[data-testid="execution-progress"]').should('be.visible');
});

// Export report
Cypress.Commands.add('exportReport', (format) => {
    cy.get('[data-testid="export-button"]').click();
    cy.get(`[data-testid="export-${format}"]`).click();
    cy.get('[data-testid="download-toast"]').should('be.visible');
});

// Reset application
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
    cy.get('[data-testid="final-confirm"]').click();
});

// Check WebSocket connection
Cypress.Commands.add('checkWebSocketConnection', () => {
    cy.window().its('socket').should('exist');
    cy.window().its('socket.connected').should('be.true');
});

// Mock API error
Cypress.Commands.add('mockApiError', (endpoint, statusCode) => {
    cy.intercept('GET', endpoint, {
        statusCode,
        body: { error: `Mocked error with status ${statusCode}` }
    }).as('apiError');
});