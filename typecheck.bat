@echo off
echo Running TypeScript type checking with increased memory...
set NODE_OPTIONS=--max-old-space-size=4096
npx tsc --noEmit
echo.
echo Type checking complete!
pause