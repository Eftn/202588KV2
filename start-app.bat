@echo off
echo Starting ClaimIQ Dashboard...
echo.
echo Step 1: Installing dependencies...
call npm install --force
echo.
echo Step 2: Starting the application on http://localhost:5173...
call npm run dev
echo.
echo If the browser doesn't open automatically, please navigate to:
echo http://localhost:5173
echo.
echo Press Ctrl+C to stop the server when you're done.