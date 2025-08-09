@echo off
echo Installing ClaimIQ Dashboard Dependencies...
echo.

echo Installing visualization libraries...
npm install d3@^7.8.5 recharts@^2.8.0 react-window@^1.8.9 --save

echo.
echo Installing utility libraries...
npm install jspdf@^2.5.1 xlsx@^0.18.5 file-saver@^2.0.5 --save

echo.
echo Installing security libraries...
npm install crypto-js@^4.2.0 --save

echo.
echo Installing persistence libraries...
npm install zustand@^4.4.1 immer@^10.0.3 --save

echo.
echo Installing WebSocket libraries...
npm install socket.io-client@^4.5.4 --save

echo.
echo Installing date utilities...
npm install date-fns@^2.30.0 --save

echo.
echo Installing form libraries...
npm install react-hook-form@^7.47.0 --save

echo.
echo Installing additional UI libraries...
npm install react-hot-toast@^2.4.1 react-select@^5.8.0 --save

echo.
echo Installing development dependencies...
npm install @types/d3@^7.4.3 @types/crypto-js@^4.2.1 @types/file-saver@^2.0.7 --save-dev

echo.
echo All dependencies installed successfully!
pause