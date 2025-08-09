describe('Data Editing and Table Interactions', () => {
    beforeEach(() => {
        cy.visit('/');
        // Login
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');
        cy.get('[data-testid="login-button"]').click();
        cy.url().should('include', '/dashboard');
    });

    it('should edit table cells inline', () => {
        // Navigate to claims table
        cy.get('[data-testid="nav-claims"]').click();
        cy.get('[data-testid="claims-table"]').should('be.visible');

        // Double-click on editable cell
        cy.get('[data-testid="table-row"]').first().within(() => {
            cy.get('[data-testid="editable-cell-amount"]').dblclick();
        });

        // Edit the value
        cy.get('input[type="number"]').clear().type('5000');
        cy.get('input[type="number"]').type('{enter}');

        // Verify value was saved
        cy.get('[data-testid="success-toast"]').should('be.visible');
        cy.get('[data-testid="table-row"]').first().within(() => {
            cy.get('[data-testid="editable-cell-amount"]').should('contain', '$5,000');
        });
    });

    it('should validate input during editing', () => {
        // Navigate to claims table
        cy.get('[data-testid="nav-claims"]').click();

        // Try to enter invalid data
        cy.get('[data-testid="table-row"]').first().within(() => {
            cy.get('[data-testid="editable-cell-amount"]').dblclick();
        });

        cy.get('input[type="number"]').clear().type('-100');
        cy.get('input[type="number"]').type('{enter}');

        // Should show validation error
        cy.get('[data-testid="validation-error"]').should('be.visible');
        cy.get('[data-testid="validation-error"]').should('contain', 'Amount must be positive');
    });

    it('should cancel editing with Escape key', () => {
        // Navigate to appeals table
        cy.get('[data-testid="nav-appeals"]').click();

        // Get original value
        cy.get('[data-testid="table-row"]').first().within(() => {
            cy.get('[data-testid="editable-cell-status"]').invoke('text').then((originalValue) => {
                // Start editing
                cy.get('[data-testid="editable-cell-status"]').dblclick();

                // Type new value but cancel
                cy.get('select').select('Approved');
                cy.get('select').type('{esc}');

                // Value should remain unchanged
                cy.get('[data-testid="editable-cell-status"]').should('contain', originalValue);
            });
        });
    });

    it('should bulk edit multiple rows', () => {
        // Navigate to claims table
        cy.get('[data-testid="nav-claims"]').click();

        // Select multiple rows
        cy.get('[data-testid="select-all-checkbox"]').click();

        // Open bulk actions menu
        cy.get('[data-testid="bulk-actions"]').should('be.visible');
        cy.get('[data-testid="bulk-edit"]').click();

        // Select field to edit
        cy.get('[data-testid="bulk-edit-field"]').select('status');
        cy.get('[data-testid="bulk-edit-value"]').select('Approved');
        cy.get('[data-testid="apply-bulk-edit"]').click();

        // Confirm action
        cy.get('[data-testid="confirm-dialog"]').should('be.visible');
        cy.get('[data-testid="confirm-button"]').click();

        // Verify all rows updated
        cy.get('[data-testid="success-toast"]').should('contain', 'Updated');
        cy.get('[data-testid="table-row"]').each(($row) => {
            cy.wrap($row).find('[data-testid="cell-status"]').should('contain', 'Approved');
        });
    });

    it('should add new rows to tables', () => {
        // Navigate to agents table
        cy.get('[data-testid="nav-agents"]').click();

        // Click add new button
        cy.get('[data-testid="add-new-agent"]').click();

        // Fill form
        cy.get('[data-testid="agent-name"]').type('New Test Agent');
        cy.get('[data-testid="agent-type"]').select('Claims Processor');
        cy.get('[data-testid="agent-status"]').select('Active');
        cy.get('[data-testid="save-agent"]').click();

        // Verify agent was added
        cy.get('[data-testid="success-toast"]').should('contain', 'Agent added');
        cy.get('[data-testid="agents-table"]').should('contain', 'New Test Agent');
    });

    it('should delete rows with confirmation', () => {
        // Navigate to claims table
        cy.get('[data-testid="nav-claims"]').click();

        // Click delete on first row
        cy.get('[data-testid="table-row"]').first().within(() => {
            cy.get('[data-testid="delete-button"]').click();
        });

        // Confirm deletion
        cy.get('[data-testid="delete-confirm-dialog"]').should('be.visible');
        cy.get('[data-testid="confirm-delete"]').click();

        // Verify row was deleted
        cy.get('[data-testid="success-toast"]').should('contain', 'Deleted successfully');
    });

    it('should sort table columns', () => {
        // Navigate to claims table
        cy.get('[data-testid="nav-claims"]').click();

        // Click on amount column header to sort
        cy.get('[data-testid="column-header-amount"]').click();

        // Verify ascending sort
        cy.get('[data-testid="sort-indicator-asc"]').should('be.visible');

        // Click again for descending sort
        cy.get('[data-testid="column-header-amount"]').click();
        cy.get('[data-testid="sort-indicator-desc"]').should('be.visible');

        // Verify data is sorted
        let previousValue = Infinity;
        cy.get('[data-testid="cell-amount"]').each(($cell) => {
            const value = parseFloat($cell.text().replace(/[$,]/g, ''));
            expect(value).to.be.at.most(previousValue);
            previousValue = value;
        });
    });

    it('should filter table data', () => {
        // Navigate to appeals table
        cy.get('[data-testid="nav-appeals"]').click();

        // Open filter panel
        cy.get('[data-testid="filter-button"]').click();

        // Apply status filter
        cy.get('[data-testid="filter-status"]').select('Pending');
        cy.get('[data-testid="apply-filters"]').click();

        // Verify filtered results
        cy.get('[data-testid="table-row"]').each(($row) => {
            cy.wrap($row).find('[data-testid="cell-status"]').should('contain', 'Pending');
        });

        // Clear filters
        cy.get('[data-testid="clear-filters"]').click();
        cy.get('[data-testid="table-row"]').should('have.length.greaterThan', 5);
    });

    it('should paginate table data', () => {
        // Navigate to claims table
        cy.get('[data-testid="nav-claims"]').click();

        // Check pagination controls
        cy.get('[data-testid="pagination"]').should('be.visible');
        cy.get('[data-testid="page-info"]').should('contain', 'Page 1');

        // Go to next page
        cy.get('[data-testid="next-page"]').click();
        cy.get('[data-testid="page-info"]').should('contain', 'Page 2');

        // Go to specific page
        cy.get('[data-testid="page-input"]').clear().type('5{enter}');
        cy.get('[data-testid="page-info"]').should('contain', 'Page 5');

        // Change page size
        cy.get('[data-testid="page-size"]').select('50');
        cy.get('[data-testid="table-row"]').should('have.length', 50);
    });
});