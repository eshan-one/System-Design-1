// backend.js
// One node in a horizontally scaled web tier.
// Run several copies on different ports to simulate multiple servers
// behind a load balancer: node backend.js 4001

const http = require('http');

const PORT = process.argv[2] || 4000;
const SERVER_ID = `server-${PORT}`;

const server = http.createServer((req, res) => {
  // Simulate variable processing time, like a real request would have.
  const delay = Math.random() * 200;

  setTimeout(() => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        handledBy: SERVER_ID,
        delayMs: Math.round(delay),
      })
    );
  }, delay);
});

server.listen(PORT, () => {
  console.log(`${SERVER_ID} listening on port ${PORT}`);
});
