describe('Use Case Execution', () => {
    beforeEach(() => {
        cy.visit('/');
        // Login
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');
        cy.get('[data-testid="login-button"]').click();
        cy.url().should('include', '/dashboard');
    });

    it('should display use case cards on executive dashboard', () => {
        // Verify use case cards are visible
        cy.get('[data-testid="use-case-cards"]').should('be.visible');
        cy.get('[data-testid^="use-case-card-"]').should('have.length.at.least', 4);

        // Check card content
        cy.get('[data-testid="use-case-card-fraud-detection"]').within(() => {
            cy.get('[data-testid="use-case-title"]').should('contain', 'Fraud Detection');
            cy.get('[data-testid="use-case-status"]').should('be.visible');
            cy.get('[data-testid="use-case-metrics"]').should('be.visible');
        });
    });

    it('should execute a use case and show progress', () => {
        // Click on fraud detection use case
        cy.get('[data-testid="use-case-card-fraud-detection"]').click();

        // Modal should open
        cy.get('[data-testid="use-case-modal"]').should('be.visible');
        cy.get('[data-testid="use-case-details"]').should('be.visible');

        // Click execute button
        cy.get('[data-testid="execute-use-case"]').click();

        // Should show progress
        cy.get('[data-testid="execution-progress"]').should('be.visible');
        cy.get('[data-testid="progress-bar"]').should('be.visible');

        // Wait for completion
        cy.get('[data-testid="execution-complete"]', { timeout: 30000 }).should('be.visible');
        cy.get('[data-testid="execution-results"]').should('be.visible');
    });

    it('should show agent canvas during execution', () => {
        // Execute a use case
        cy.get('[data-testid="use-case-card-claims-triage"]').click();
        cy.get('[data-testid="execute-use-case"]').click();

        // Open agent canvas
        cy.get('[data-testid="view-agents"]').click();

        // Agent canvas should be visible
        cy.get('[data-testid="agent-canvas"]').should('be.visible');
        cy.get('[data-testid="agent-node"]').should('have.length.at.least', 3);

        // Agents should show activity
        cy.get('[data-testid="agent-active"]').should('exist');
        cy.get('[data-testid="agent-connections"]').should('be.visible');
    });

    it('should update use case status in real-time', () => {
        // Start monitoring a use case
        cy.get('[data-testid="use-case-card-appeals-processing"]').within(() => {
            cy.get('[data-testid="use-case-status"]').invoke('text').then((initialStatus) => {
                // Execute use case
                cy.get('[data-testid="quick-execute"]').click();

                // Status should change
                cy.get('[data-testid="use-case-status"]').should('not.contain', initialStatus);
                cy.get('[data-testid="use-case-status"]').should('contain', 'Running');
            });
        });

        // Check real-time updates in DemoBar
        cy.get('[data-testid="demo-bar"]').should('be.visible');
        cy.get('[data-testid="active-use-cases"]').should('contain', '1');
    });

    it('should handle use case execution errors', () => {
        // Mock API error
        cy.intercept('POST', '**/api/use-cases/*/execute', {
            statusCode: 500,
            body: { error: 'Execution failed' }
        });

        // Try to execute
        cy.get('[data-testid="use-case-card-fraud-detection"]').click();
        cy.get('[data-testid="execute-use-case"]').click();

        // Should show error
        cy.get('[data-testid="error-message"]').should('be.visible');
        cy.get('[data-testid="error-message"]').should('contain', 'Execution failed');

        // Should allow retry
        cy.get('[data-testid="retry-button"]').should('be.visible');
    });

    it('should show use case history and logs', () => {
        // Open use case details
        cy.get('[data-testid="use-case-card-claims-triage"]').click();

        // Switch to history tab
        cy.get('[data-testid="tab-history"]').click();

        // Should show execution history
        cy.get('[data-testid="execution-history"]').should('be.visible');
        cy.get('[data-testid="history-item"]').should('have.length.at.least', 1);

        // Click on a history item
        cy.get('[data-testid="history-item"]').first().click();

        // Should show logs
        cy.get('[data-testid="execution-logs"]').should('be.visible');
        cy.get('[data-testid="log-entry"]').should('have.length.at.least', 1);
    });

    it('should allow scheduling use cases', () => {
        // Open use case
        cy.get('[data-testid="use-case-card-fraud-detection"]').click();

        // Click schedule button
        cy.get('[data-testid="schedule-use-case"]').click();

        // Fill schedule form
        cy.get('[data-testid="schedule-frequency"]').select('daily');
        cy.get('[data-testid="schedule-time"]').type('09:00');
        cy.get('[data-testid="schedule-save"]').click();

        // Should show confirmation
        cy.get('[data-testid="schedule-saved"]').should('be.visible');

        // Should appear in scheduled list
        cy.get('[data-testid="tab-scheduled"]').click();
        cy.get('[data-testid="scheduled-item"]').should('contain', 'Daily at 09:00');
    });
});