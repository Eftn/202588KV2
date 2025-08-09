describe('Persona Switching', () => {
    beforeEach(() => {
        cy.visit('/');
        // Login
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');
        cy.get('[data-testid="login-button"]').click();
        cy.url().should('include', '/dashboard');
    });

    it('should switch between personas and load appropriate data', () => {
        // Start with Executive persona (default)
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Executive');
        cy.get('[data-testid="executive-dashboard"]').should('be.visible');

        // Switch to Manager
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-manager"]').click();
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Manager');
        cy.get('[data-testid="manager-dashboard"]').should('be.visible');

        // Verify data changed
        cy.get('[data-testid="metrics-card"]').first().should('not.contain', 'Executive View');

        // Switch to Analyst
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-analyst"]').click();
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Analyst');
        cy.get('[data-testid="analyst-dashboard"]').should('be.visible');

        // Switch to Operator
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-operator"]').click();
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Operator');
        cy.get('[data-testid="operator-dashboard"]').should('be.visible');
    });

    it('should persist persona selection on page reload', () => {
        // Switch to Manager
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-manager"]').click();
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Manager');

        // Reload page
        cy.reload();

        // Should still be Manager
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Manager');
        cy.get('[data-testid="manager-dashboard"]').should('be.visible');
    });

    it('should show persona-specific features', () => {
        // Executive should see high-level metrics
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Executive');
        cy.get('[data-testid="use-case-cards"]').should('be.visible');
        cy.get('[data-testid="executive-metrics"]').should('be.visible');

        // Switch to Operator
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-operator"]').click();

        // Operator should see operational tools
        cy.get('[data-testid="agent-simulator"]').should('be.visible');
        cy.get('[data-testid="claims-processing"]').should('be.visible');
    });

    it('should update navigation based on persona', () => {
        // Check Executive navigation
        cy.get('[data-testid="nav-executive-dashboard"]').should('be.visible');

        // Switch to Analyst
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-analyst"]').click();

        // Check Analyst navigation
        cy.get('[data-testid="nav-analytics-dashboard"]').should('be.visible');
        cy.get('[data-testid="nav-reports"]').should('be.visible');
    });

    it('should handle persona switching errors gracefully', () => {
        // Intercept API call to simulate error
        cy.intercept('GET', '**/api/personas/manager', {
            statusCode: 500,
            body: { error: 'Server error' }
        });

        // Try to switch to Manager
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-manager"]').click();

        // Should show error message
        cy.get('[data-testid="error-toast"]').should('be.visible');
        cy.get('[data-testid="error-toast"]').should('contain', 'Failed to switch persona');

        // Should remain on current persona
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Executive');
    });
});