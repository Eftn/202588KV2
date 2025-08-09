@echo off
echo Installing ML/AI Dependencies for ClaimIQ...
echo ==========================================

echo.
echo Installing TensorFlow.js...
npm install @tensorflow/tfjs @tensorflow/tfjs-node

echo.
echo Installing Brain.js for neural networks...
npm install brain.js

echo.
echo Installing Natural for NLP processing...
npm install natural

echo.
echo Installing additional ML/AI utilities...
npm install ml-matrix simple-statistics regression synaptic

echo.
echo Installing data processing libraries...
npm install papaparse xlsx

echo.
echo Installing visualization dependencies for ML...
npm install plotly.js react-plotly.js

echo.
echo Installing WebSocket dependencies...
npm install socket.io-client

echo.
echo Installing Redis client...
npm install redis ioredis

echo.
echo Installing database connectors...
npm install pg knex

echo.
echo Installing ElasticSearch client...
npm install @elastic/elasticsearch

echo.
echo Installing authentication libraries...
npm install passport passport-google-oauth20 passport-microsoft passport-saml
npm install speakeasy qrcode jsonwebtoken bcryptjs

echo.
echo Installing export libraries...
npm install file-saver html2canvas jspdf-autotable

echo.
echo Installing additional utilities...
npm install lodash date-fns uuid nanoid
npm install @sentry/react @sentry/tracing
npm install react-hook-form yup
npm install react-select react-datepicker
npm install recharts victory

echo.
echo ==========================================
echo ML/AI Dependencies Installation Complete!
echo ==========================================
pause