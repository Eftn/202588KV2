@echo off
echo ========================================
echo ClaimIQ Auto-Launch Script
echo ========================================
echo.

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed

echo.
echo [2/4] Installing/Updating dependencies...
call npm install --legacy-peer-deps
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)
echo ✓ Dependencies installed

echo.
echo [3/4] Building the application...
call npm run build
if %errorlevel% neq 0 (
    echo WARNING: Build failed, but continuing with development mode...
)

echo.
echo [4/4] Starting ClaimIQ application...
echo.
echo ========================================
echo MONITORING SYSTEM FEATURES:
echo - Real-time dashboard monitoring
echo - Browser-compatible EventEmitter
echo - Global monitoring context
echo - Auto-refreshing dashboards
echo - Agent activity indicators
echo ========================================
echo.
echo Application starting at http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

:: Start the application
npm start