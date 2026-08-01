// load-balancer.js
// Round-robin load balancer with health checks, sitting in front of the
// backend pool. Distributes traffic, detects dead servers, and routes
// around them automatically (failover).
//
// Run: node load-balancer.js

const http = require('http');

const backends = [
  { url: 'http://localhost:4001', healthy: true },
  { url: 'http://localhost:4002', healthy: true },
  { url: 'http://localhost:4003', healthy: true },
];

let counter = 0;

function nextBackend() {
  const healthy = backends.filter((b) => b.healthy);
  if (healthy.length === 0) return null;
  const backend = healthy[counter % healthy.length];
  counter++;
  return backend;
}

async function checkHealth() {
  for (const backend of backends) {
    try {
      const res = await fetch(backend.url, { signal: AbortSignal.timeout(1000) });
      backend.healthy = res.ok;
    } catch {
      backend.healthy = false;
    }
  }
}

// Poll backend health every 3s, so a dead server is dropped from
// rotation and a recovered one rejoins automatically.
setInterval(checkHealth, 3000);
checkHealth();

const lb = http.createServer(async (req, res) => {
  const backend = nextBackend();

  if (!backend) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'No healthy backends available' }));
    return;
  }

  try {
    const backendRes = await fetch(backend.url);
    const data = await backendRes.json();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ...data, routedBy: 'load-balancer' }));
  } catch {
    // Mark unhealthy immediately rather than waiting for the next poll.
    backend.healthy = false;
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Backend failed', backend: backend.url }));
  }
});

lb.listen(3000, () => {
  console.log('Load balancer listening on port 3000');
});
