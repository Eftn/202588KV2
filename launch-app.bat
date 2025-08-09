@echo off
echo Starting ClaimIQ Application...
echo.
echo This will bypass TypeScript checking and launch the app directly.
echo.

REM Kill any existing Node processes on port 5173
echo Checking for processes on port 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5173" ^| find "LISTENING"') do (
    echo Killing process %%a
    taskkill /F /PID %%a 2>nul
)

REM Set environment variables
set NODE_ENV=development
set TS_NODE_TRANSPILE_ONLY=true

REM Start the development server
echo.
echo Starting Vite development server...
echo.
echo The application will open at http://localhost:5173
echo.
echo Press Ctrl+C to stop the server.
echo.

npm run dev

pause