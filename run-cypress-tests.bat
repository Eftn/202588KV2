@echo off
echo ========================================
echo ClaimIQ Dashboard - Cypress E2E Tests
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

REM Check if Cypress is installed
if not exist "node_modules\cypress" (
    echo Installing Cypress...
    call npm install cypress --save-dev
    call npm install @cypress/code-coverage --save-dev
    call npm install @types/cypress --save-dev
    echo.
)

REM Check if backend is running
echo Checking if backend is running...
curl -s http://localhost:3001/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo Backend is not running. Starting backend...
    start /B node server/dist/index.js
    echo Waiting for backend to start...
    timeout /t 5 /nobreak >nul
)

REM Check if frontend is running
echo Checking if frontend is running...
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% neq 0 (
    echo Frontend is not running. Starting frontend...
    start /B npm run dev
    echo Waiting for frontend to start...
    timeout /t 10 /nobreak >nul
)

echo.
echo Select test mode:
echo 1. Run tests in interactive mode (Cypress UI)
echo 2. Run tests in headless mode
echo 3. Run specific test file
echo 4. Exit
echo.

set /p choice="Enter your choice (1-4): "

if "%choice%"=="1" (
    echo.
    echo Opening Cypress Test Runner...
    call npx cypress open
) else if "%choice%"=="2" (
    echo.
    echo Running all tests in headless mode...
    call npx cypress run
    echo.
    echo Test results saved to:
    echo - Screenshots: cypress\screenshots\
    echo - Videos: cypress\videos\
) else if "%choice%"=="3" (
    echo.
    echo Available test files:
    echo 1. auth.cy.js - Authentication flows
    echo 2. personas.cy.js - Persona switching
    echo 3. interactive-charts.cy.js - Chart interactions
    echo 4. use-cases.cy.js - Use case execution
    echo 5. data-editing.cy.js - Table editing
    echo 6. demo-features.cy.js - Demo features
    echo.
    set /p testfile="Enter test number (1-6): "
    
    if "%testfile%"=="1" set filename=auth.cy.js
    if "%testfile%"=="2" set filename=personas.cy.js
    if "%testfile%"=="3" set filename=interactive-charts.cy.js
    if "%testfile%"=="4" set filename=use-cases.cy.js
    if "%testfile%"=="5" set filename=data-editing.cy.js
    if "%testfile%"=="6" set filename=demo-features.cy.js
    
    echo.
    echo Running %filename%...
    call npx cypress run --spec "cypress/e2e/%filename%"
) else if "%choice%"=="4" (
    echo.
    echo Exiting...
    exit /b 0
) else (
    echo.
    echo Invalid choice. Please try again.
    pause
    call %0
)

echo.
echo ========================================
echo Test execution completed!
echo ========================================
pause