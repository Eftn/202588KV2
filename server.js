const express = require('express');
const path = require('path');
const app = express();
const PORT = 5173;

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Serve the index.html file for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`You can now view the ClaimIQ Dashboard in your browser.`);
  console.log(`Press Ctrl+C to stop the server.`);
});