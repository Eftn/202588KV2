describe('Interactive Charts and Visualizations', () => {
    beforeEach(() => {
        cy.visit('/');
        // Login
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');
        cy.get('[data-testid="login-button"]').click();
        cy.url().should('include', '/dashboard');
    });

    it('should handle chart clicks and show drill-down data', () => {
        // Click on a bar in the claims chart
        cy.get('[data-testid="claims-by-status-chart"]').should('be.visible');
        cy.get('[data-testid="claims-by-status-chart"] canvas').click(150, 200);

        // Should show drill-down modal
        cy.get('[data-testid="drill-down-modal"]').should('be.visible');
        cy.get('[data-testid="drill-down-title"]').should('contain', 'Claims Details');
        cy.get('[data-testid="drill-down-table"]').should('be.visible');

        // Close modal
        cy.get('[data-testid="modal-close"]').click();
        cy.get('[data-testid="drill-down-modal"]').should('not.exist');
    });

    it('should update charts in real-time via WebSocket', () => {
        // Check initial value
        cy.get('[data-testid="real-time-metric"]').invoke('text').then((initialValue) => {
            // Wait for WebSocket update
            cy.wait(5000);

            // Value should have changed
            cy.get('[data-testid="real-time-metric"]').invoke('text').should('not.equal', initialValue);
        });

        // Check animation on update
        cy.get('[data-testid="real-time-metric"]').should('have.class', 'updated');
    });

    it('should interact with the denial hotspot map', () => {
        // Navigate to map view
        cy.get('[data-testid="nav-analytics"]').click();
        cy.get('[data-testid="denial-hotspot-map"]').should('be.visible');

        // Click on a state
        cy.get('[data-testid="map-state-CA"]').click();

        // Should show state details
        cy.get('[data-testid="state-details-popup"]').should('be.visible');
        cy.get('[data-testid="state-name"]').should('contain', 'California');
        cy.get('[data-testid="denial-rate"]').should('be.visible');

        // Click on zoom controls
        cy.get('[data-testid="map-zoom-in"]').click();
        cy.get('[data-testid="map-zoom-out"]').click();
        cy.get('[data-testid="map-reset"]').click();
    });

    it('should filter and sort chart data', () => {
        // Apply date filter
        cy.get('[data-testid="date-filter"]').click();
        cy.get('[data-testid="date-last-30-days"]').click();

        // Charts should update
        cy.get('[data-testid="loading-spinner"]').should('be.visible');
        cy.get('[data-testid="loading-spinner"]').should('not.exist');

        // Apply status filter
        cy.get('[data-testid="status-filter"]').click();
        cy.get('[data-testid="filter-pending"]').click();

        // Verify filtered data
        cy.get('[data-testid="filtered-count"]').should('be.visible');
    });

    it('should export chart as image', () => {
        // Hover over chart to show export button
        cy.get('[data-testid="claims-trend-chart"]').trigger('mouseover');
        cy.get('[data-testid="export-chart-button"]').should('be.visible');

        // Click export
        cy.get('[data-testid="export-chart-button"]').click();
        cy.get('[data-testid="export-png"]').click();

        // Verify download started
        cy.get('[data-testid="download-toast"]').should('be.visible');
    });

    it('should show tooltips on hover', () => {
        // Hover over chart point
        cy.get('[data-testid="line-chart"] canvas').trigger('mousemove', 200, 150);

        // Tooltip should appear
        cy.get('.chart-tooltip').should('be.visible');
        cy.get('.chart-tooltip').should('contain', 'Claims');
        cy.get('.chart-tooltip').should('contain', 'Date');
    });

    it('should handle chart resize on window resize', () => {
        // Get initial chart size
        cy.get('[data-testid="responsive-chart"]').invoke('width').then((initialWidth) => {
            // Resize viewport
            cy.viewport(800, 600);

            // Chart should resize
            cy.get('[data-testid="responsive-chart"]').invoke('width').should('be.lessThan', initialWidth);

            // Restore viewport
            cy.viewport(1280, 720);
        });
    });
});