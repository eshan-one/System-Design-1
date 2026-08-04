// server.js
// Run: node server.js

const express = require('express');
const { createRateLimiter } = require('./rateLimiter');

const app = express();

// Book's own example uses bucket size 4, refill rate 4/minute. Here we
// use a faster refill so burst + throttle + recovery is visible in
// seconds rather than minutes.
const limiter = createRateLimiter({ capacity: 5, refillRate: 1 }); // burst of 5, then 1 token/sec

app.get('/api/data', limiter, (req, res) => {
  res.json({ message: 'Here is your data', servedAt: new Date().toISOString() });
});

app.get('/api/unlimited', (req, res) => {
  res.json({ message: 'No rate limit on this one', servedAt: new Date().toISOString() });
});

app.listen(3000, () => {
  console.log('Rate limiter demo running on http://localhost:3000');
});
