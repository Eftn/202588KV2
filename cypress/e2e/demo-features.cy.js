describe('Demo Features and Session Management', () => {
    beforeEach(() => {
        cy.visit('/');
        // Login
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');
        cy.get('[data-testid="login-button"]').click();
        cy.url().should('include', '/dashboard');
    });

    it('should interact with DemoBar', () => {
        // DemoBar should be visible
        cy.get('[data-testid="demo-bar"]').should('be.visible');

        // Check active use cases counter
        cy.get('[data-testid="active-use-cases"]').should('contain', '0');

        // Execute a use case to update counter
        cy.get('[data-testid="use-case-card-fraud-detection"]').click();
        cy.get('[data-testid="execute-use-case"]').click();

        // Counter should update
        cy.get('[data-testid="active-use-cases"]').should('contain', '1');

        // Toggle DemoBar visibility
        cy.get('[data-testid="demo-bar-toggle"]').click();
        cy.get('[data-testid="demo-bar-content"]').should('not.be.visible');
        cy.get('[data-testid="demo-bar-toggle"]').click();
        cy.get('[data-testid="demo-bar-content"]').should('be.visible');
    });

    it('should use Agent Simulator', () => {
        // Open Agent Simulator
        cy.get('[data-testid="agent-simulator-toggle"]').click();
        cy.get('[data-testid="agent-simulator-panel"]').should('be.visible');

        // Select agent type
        cy.get('[data-testid="agent-type-select"]').select('Claims Processor');

        // Configure agent parameters
        cy.get('[data-testid="processing-speed"]').clear().type('100');
        cy.get('[data-testid="accuracy-rate"]').clear().type('95');

        // Start simulation
        cy.get('[data-testid="start-simulation"]').click();

        // Verify simulation is running
        cy.get('[data-testid="simulation-status"]').should('contain', 'Running');
        cy.get('[data-testid="processed-count"]').should('not.contain', '0');

        // Stop simulation
        cy.get('[data-testid="stop-simulation"]').click();
        cy.get('[data-testid="simulation-status"]').should('contain', 'Stopped');
    });

    it('should track session activity', () => {
        // Open Session Manager
        cy.get('[data-testid="session-manager-toggle"]').click();
        cy.get('[data-testid="session-manager"]').should('be.visible');

        // Check session info
        cy.get('[data-testid="session-duration"]').should('be.visible');
        cy.get('[data-testid="actions-count"]').should('be.visible');

        // Perform some actions
        cy.get('[data-testid="nav-claims"]').click();
        cy.get('[data-testid="nav-appeals"]').click();
        cy.get('[data-testid="nav-analytics"]').click();

        // Actions count should increase
        cy.get('[data-testid="actions-count"]').invoke('text').then((text) => {
            const count = parseInt(text);
            expect(count).to.be.greaterThan(3);
        });

        // Export session data
        cy.get('[data-testid="export-session"]').click();
        cy.get('[data-testid="export-format-json"]').click();
        cy.get('[data-testid="download-toast"]').should('be.visible');
    });

    it('should show audit logs', () => {
        // Open Audit Logger
        cy.get('[data-testid="audit-logger-toggle"]').click();
        cy.get('[data-testid="audit-logger-overlay"]').should('be.visible');

        // Perform actions to generate logs
        cy.get('[data-testid="nav-claims"]').click();
        cy.get('[data-testid="table-row"]').first().within(() => {
            cy.get('[data-testid="editable-cell-amount"]').dblclick();
        });
        cy.get('input[type="number"]').clear().type('3000{enter}');

        // Check audit logs
        cy.get('[data-testid="audit-log-entry"]').should('have.length.greaterThan', 0);
        cy.get('[data-testid="audit-log-entry"]').first().should('contain', 'Updated claim');

        // Filter logs
        cy.get('[data-testid="log-filter"]').type('claim');
        cy.get('[data-testid="audit-log-entry"]').each(($log) => {
            cy.wrap($log).should('contain', 'claim');
        });

        // Clear logs
        cy.get('[data-testid="clear-logs"]').click();
        cy.get('[data-testid="confirm-clear"]').click();
        cy.get('[data-testid="audit-log-entry"]').should('not.exist');
    });

    it('should reset application state', () => {
        // Make some changes first
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-manager"]').click();
        cy.get('[data-testid="nav-claims"]').click();

        // Open Reset Manager
        cy.get('[data-testid="reset-manager"]').click();
        cy.get('[data-testid="reset-dialog"]').should('be.visible');

        // Select what to reset
        cy.get('[data-testid="reset-persona"]').check();
        cy.get('[data-testid="reset-navigation"]').check();
        cy.get('[data-testid="reset-filters"]').check();

        // Confirm reset
        cy.get('[data-testid="confirm-reset"]').click();
        cy.get('[data-testid="reset-confirm-dialog"]').should('be.visible');
        cy.get('[data-testid="final-confirm"]').click();

        // Verify reset
        cy.get('[data-testid="success-toast"]').should('contain', 'Reset complete');
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Executive');
        cy.url().should('include', '/dashboard');
    });

    it('should export reports in multiple formats', () => {
        // Navigate to reports
        cy.get('[data-testid="nav-reports"]').click();

        // Generate a report
        cy.get('[data-testid="generate-report"]').click();
        cy.get('[data-testid="report-type"]').select('Executive Summary');
        cy.get('[data-testid="date-range"]').select('Last 30 days');
        cy.get('[data-testid="create-report"]').click();

        // Wait for report generation
        cy.get('[data-testid="report-ready"]', { timeout: 10000 }).should('be.visible');

        // Export as PDF
        cy.get('[data-testid="export-pdf"]').click();
        cy.get('[data-testid="download-toast"]').should('contain', 'PDF exported');

        // Export as Markdown
        cy.get('[data-testid="export-markdown"]').click();
        cy.get('[data-testid="download-toast"]').should('contain', 'Markdown exported');

        // Export as HTML
        cy.get('[data-testid="export-html"]').click();
        cy.get('[data-testid="download-toast"]').should('contain', 'HTML exported');
    });

    it('should handle WebSocket reconnection', () => {
        // Check initial connection
        cy.window().its('socket.connected').should('be.true');

        // Simulate disconnect
        cy.window().then((win) => {
            win.socket.disconnect();
        });

        // Should show disconnection warning
        cy.get('[data-testid="connection-warning"]').should('be.visible');

        // Should attempt reconnection
        cy.wait(5000);
        cy.window().its('socket.connected').should('be.true');
        cy.get('[data-testid="connection-warning"]').should('not.exist');
    });

    it('should maintain state across browser refresh', () => {
        // Set up some state
        cy.get('[data-testid="persona-switcher"]').click();
        cy.get('[data-testid="persona-analyst"]').click();
        cy.get('[data-testid="nav-analytics"]').click();

        // Apply some filters
        cy.get('[data-testid="date-filter"]').click();
        cy.get('[data-testid="date-last-7-days"]').click();

        // Refresh the page
        cy.reload();

        // State should be preserved
        cy.get('[data-testid="persona-indicator"]').should('contain', 'Analyst');
        cy.url().should('include', '/analytics');
        cy.get('[data-testid="active-filter"]').should('contain', 'Last 7 days');
    });
});