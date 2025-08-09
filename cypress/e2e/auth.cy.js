describe('Authentication Flow', () => {
    beforeEach(() => {
        cy.visit('/');
    });

    it('should login successfully with valid credentials', () => {
        // Check if login form is visible
        cy.get('[data-testid="login-form"]').should('be.visible');

        // Enter credentials
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');

        // Submit form
        cy.get('[data-testid="login-button"]').click();

        // Verify successful login
        cy.url().should('include', '/dashboard');
        cy.get('[data-testid="user-menu"]').should('be.visible');
        cy.get('[data-testid="user-name"]').should('contain', 'Admin User');
    });

    it('should show error with invalid credentials', () => {
        // Enter invalid credentials
        cy.get('[data-testid="username-input"]').type('invalid');
        cy.get('[data-testid="password-input"]').type('wrong');

        // Submit form
        cy.get('[data-testid="login-button"]').click();

        // Verify error message
        cy.get('[data-testid="error-message"]').should('be.visible');
        cy.get('[data-testid="error-message"]').should('contain', 'Invalid credentials');
    });

    it('should logout successfully', () => {
        // Login first
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');
        cy.get('[data-testid="login-button"]').click();

        // Wait for dashboard
        cy.url().should('include', '/dashboard');

        // Click user menu
        cy.get('[data-testid="user-menu"]').click();

        // Click logout
        cy.get('[data-testid="logout-button"]').click();

        // Verify redirect to login
        cy.url().should('eq', Cypress.config().baseUrl + '/');
        cy.get('[data-testid="login-form"]').should('be.visible');
    });

    it('should persist session on page reload', () => {
        // Login
        cy.get('[data-testid="username-input"]').type('admin');
        cy.get('[data-testid="password-input"]').type('admin123');
        cy.get('[data-testid="login-button"]').click();

        // Wait for dashboard
        cy.url().should('include', '/dashboard');

        // Reload page
        cy.reload();

        // Should still be logged in
        cy.url().should('include', '/dashboard');
        cy.get('[data-testid="user-menu"]').should('be.visible');
    });

    it('should redirect to login when accessing protected routes without auth', () => {
        // Try to access dashboard directly
        cy.visit('/dashboard');

        // Should redirect to login
        cy.url().should('eq', Cypress.config().baseUrl + '/');
        cy.get('[data-testid="login-form"]').should('be.visible');
    });
});