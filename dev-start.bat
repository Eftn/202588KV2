@echo off
echo Starting development server with optimized memory settings...
echo.
set NODE_OPTIONS=--max-old-space-size=4096
echo Memory allocation set to 4GB
echo.
echo Starting Vite development server...
npm run dev