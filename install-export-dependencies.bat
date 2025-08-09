@echo off
echo Installing export dependencies...
npm install xlsx jspdf jspdf-autotable html2canvas file-saver
npm install --save-dev @types/file-saver
echo Export dependencies installed successfully!
pause