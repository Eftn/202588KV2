# Cypress E2E Tests for ClaimIQ Dashboard

## Overview

This directory contains end-to-end tests for the ClaimIQ Dashboard application using Cypress. The tests cover all major user flows and interactive features.

## Test Structure

```
cypress/
├── e2e/                    # Test specifications
│   ├── auth.cy.js         # Authentication flows
│   ├── personas.cy.js     # Persona switching
│   ├── interactive-charts.cy.js  # Chart interactions
│   ├── use-cases.cy.js    # Use case execution
│   ├── data-editing.cy.js # Table editing features
│   └── demo-features.cy.js # Demo bar, session management
├── fixtures/              # Test data
├── support/              # Custom commands and utilities
│   ├── commands.ts       # Custom Cypress commands
│   └── e2e.ts           # Global configuration
└── screenshots/          # Test failure screenshots
```

## Installation

```bash
npm install cypress --save-dev
npm install @cypress/code-coverage --save-dev
```

## Running Tests

### Interactive Mode (Cypress UI)
```bash
npm run cypress:open
```

### Headless Mode (CI/CD)
```bash
npm run cypress:run
```

### Run Specific Test File
```bash
npx cypress run --spec "cypress/e2e/auth.cy.js"
```

## Test Coverage

### Authentication (auth.cy.js)
- ✅ Login with valid credentials
- ✅ Login with invalid credentials
- ✅ Logout functionality
- ✅ Session persistence
- ✅ Protected route access

### Persona Management (personas.cy.js)
- ✅ Switch between personas
- ✅ Persona-specific data loading
- ✅ Persona persistence on reload
- ✅ Persona-specific features
- ✅ Navigation updates per persona
- ✅ Error handling

### Interactive Charts (interactive-charts.cy.js)
- ✅ Chart click interactions
- ✅ Drill-down functionality
- ✅ Real-time updates via WebSocket
- ✅ Map interactions
- ✅ Filtering and sorting
- ✅ Chart export
- ✅ Tooltips
- ✅ Responsive behavior

### Use Case Execution (use-cases.cy.js)
- ✅ Display use case cards
- ✅ Execute use cases
- ✅ Progress tracking
- ✅ Agent canvas visualization
- ✅ Real-time status updates
- ✅ Error handling
- ✅ History and logs
- ✅ Scheduling

### Data Editing (data-editing.cy.js)
- ✅ Inline cell editing
- ✅ Input validation
- ✅ Cancel editing (ESC key)
- ✅ Bulk editing
- ✅ Add new rows
- ✅ Delete with confirmation
- ✅ Column sorting
- ✅ Data filtering
- ✅ Pagination

### Demo Features (demo-features.cy.js)
- ✅ DemoBar interactions
- ✅ Agent Simulator
- ✅ Session tracking
- ✅ Audit logging
- ✅ Reset functionality
- ✅ Report export (PDF/MD/HTML)
- ✅ WebSocket reconnection
- ✅ State persistence

## Custom Commands

### Authentication
```javascript
cy.login(username, password)  // Login with credentials
cy.logout()                   // Logout current user
```

### Persona Management
```javascript
cy.switchPersona('executive') // Switch to specific persona
```

### API Interactions
```javascript
cy.interceptApiCalls()        // Set up API interceptors
cy.waitForApiResponse(alias)  // Wait for specific API call
cy.mockApiError(endpoint, status) // Mock API errors
```

### Chart Interactions
```javascript
cy.clickChart(testId, {x, y}) // Click on chart at coordinates
```

### Table Interactions
```javascript
cy.editTableCell(row, col, value) // Edit table cell
```

### Use Cases
```javascript
cy.executeUseCase(useCaseId)  // Execute a use case
```

### Utilities
```javascript
cy.checkWebSocketConnection() // Verify WebSocket is connected
cy.exportReport(format)       // Export report in format
cy.resetApplication(options)  // Reset app state
cy.checkAccessibility()       // Run accessibility checks
cy.checkPerformanceMetrics()  // Check performance
```

## Best Practices

1. **Test Isolation**: Each test should be independent and not rely on state from previous tests
2. **Data Attributes**: Use `data-testid` attributes for reliable element selection
3. **Explicit Waits**: Use Cypress commands that automatically wait instead of arbitrary timeouts
4. **API Mocking**: Mock external API calls for consistent test results
5. **Error Scenarios**: Test both success and failure paths
6. **Accessibility**: Include accessibility checks in critical user flows

## CI/CD Integration

### GitHub Actions Example
```yaml
name: E2E Tests
on: [push, pull_request]
jobs:
  cypress:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm ci
      - run: npm run build
      - run: npm start & npx wait-on http://localhost:5173
      - run: npm run cypress:run
      - uses: actions/upload-artifact@v2
        if: failure()
        with:
          name: cypress-screenshots
          path: cypress/screenshots
```

## Debugging

### Screenshots
- Automatically captured on test failure
- Located in `cypress/screenshots/`

### Videos
- Enabled by default in headless mode
- Located in `cypress/videos/`

### Debug Commands
```javascript
cy.debug()     // Pause execution
cy.pause()     // Pause and open debugger
cy.log()       // Log to Cypress command log
```

## Performance Testing

The tests include performance checks:
- Page load time < 3 seconds
- DOM content loaded < 2 seconds
- First paint metrics tracked

## Accessibility Testing

Install cypress-axe for accessibility testing:
```bash
npm install cypress-axe --save-dev
```

Then use in tests:
```javascript
cy.injectAxe()
cy.checkA11y()
```

## Troubleshooting

### Common Issues

1. **TypeScript Errors**: Ensure `@types/cypress` is installed
2. **Timeout Errors**: Increase timeout in cypress.config.ts
3. **Element Not Found**: Check data-testid attributes
4. **API Errors**: Verify backend is running

### Environment Variables

Set in `cypress.config.ts`:
```javascript
env: {
  apiUrl: 'http://localhost:3001/api',
  coverage: true
}
```

## Contributing

1. Write tests for new features
2. Ensure all tests pass locally
3. Update this README if adding new test patterns
4. Follow the existing test structure