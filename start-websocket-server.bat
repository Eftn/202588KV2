@echo off
echo Starting ClaimIQ WebSocket Server...
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Error: node_modules folder not found!
    echo Please run install-dependencies.bat first.
    pause
    exit /b 1
)

REM Check if socket.io is installed
if not exist "node_modules\socket.io" (
    echo Installing WebSocket dependencies...
    npm install socket.io express cors
)

REM Start the WebSocket server
echo Starting WebSocket server on port 3001...
node websocket-server.js

pause