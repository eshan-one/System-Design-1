// test.js
// Run: node test.js  (with server.js already running in another terminal)
// Fires 10 rapid requests to /api/data to show burst, then throttle,
// then recovery as tokens refill.

async function run() {
  for (let i = 1; i <= 10; i++) {
    const res = await fetch('http://localhost:3000/api/data');
    const remaining = res.headers.get('x-ratelimit-remaining');
    const retryAfter = res.headers.get('x-ratelimit-retry-after');
    const suffix = retryAfter ? `, retry-after=${retryAfter}s` : '';
    console.log(`Request ${i}: status ${res.status}, remaining=${remaining}${suffix}`);
  }
}

run();
