# Rate limiter demo (Token bucket)

A minimal Express middleware implementing the Token Bucket algorithm from
_System Design Interview Vol. 1_, Ch. 5 — Design a Rate Limiter. Built to
make "burst tolerance, then throttle" a thing you watch happen, not just
read about.

```mermaid
flowchart LR
    C[Client request] --> M[Rate limiter middleware]
    M -->|token available| A[API route]
    M -->|no token| R["429 too many requests"]
```

## Rate limiting algorithms

Token bucket is the one implemented here, but it's one of five the book
covers. Worth knowing the trade-offs before picking one for a real system:

| Algorithm                      | How it decides                                                         | Pros                                              | Cons                                                                          | Used by                  |
| ------------------------------ | ---------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------ |
| **Token bucket** _(this repo)_ | Tokens refill at a fixed rate; each request consumes one               | Simple, memory-efficient, allows bursts           | Two params (capacity, refill rate) can be tricky to tune                      | Amazon, Stripe           |
| **Leaking bucket**             | Requests queue (FIFO), processed at a strictly fixed rate              | Smooths output to a steady rate, memory-efficient | Bursts fill the queue with old requests, delaying recent ones                 | Shopify                  |
| **Fixed window counter**       | Counts requests per fixed time slice, resets each window               | Simple, memory-efficient                          | Traffic spikes at window boundaries can let through ~2x the limit             | Common baseline          |
| **Sliding window log**         | Keeps a timestamp log per client, counts entries in the rolling window | Extremely accurate — never exceeds the limit      | Memory-heavy — stores every timestamp, even rejected ones                     | High-precision use cases |
| **Sliding window counter**     | Weighted blend of current + previous window counts                     | Smooths boundary spikes, memory-efficient         | An approximation, not perfectly precise (~0.003% error at Cloudflare's scale) | Cloudflare               |

**Why token bucket for this project:** it's the industry-recognized
default, its burst-then-throttle behavior is the easiest to observe and
explain, and its correctness is exact rather than an approximation —
the right trade-off for a learning-focused demo.

## What it demonstrates

- **The token bucket mechanics** — capacity, refill rate, consume-on-request,
  exactly as the book describes it.
- **The exact response headers the book specifies** — `X-Ratelimit-Limit`,
  `X-Ratelimit-Remaining`, `X-Ratelimit-Retry-After` — so a client can see
  how close it is to being throttled, not just get rejected blindly.
- **Burst absorption** — the bucket starts full, so the first N requests
  go through instantly; only after that does throttling kick in.
- **Middleware placement** — the limiter sits in front of the route handler,
  never inside it, matching the book's "rate limiter middleware" pattern
  rather than baking the check into each endpoint.

## What it deliberately leaves out

This is the **single-process** version — one Node process, one in-memory
`Map` of buckets. The book's own next section (_Rate limiter in a
distributed environment_) raises two problems this version doesn't solve:

- **Race conditions** — concurrent requests reading/writing the same
  bucket without atomicity. The book's fix: a Lua script executed via
  Redis `EVAL`, so the read-check-write happens as one atomic unit.
- **Synchronization across multiple rate limiter instances** — if you run
  more than one instance of this server, each has its own private buckets
  and a client could dodge the limit by hitting a different instance. The
  book's fix: move the bucket state into a shared Redis instance so every
  rate limiter reads/writes the same counters.

Both are natural next steps if you want to extend this into the
distributed version the book describes.

## Run it

Requires Node 18+ (uses the built-in `fetch` in `test.js`).

```bash
npm install
npm start        # runs the server on :3000
```

In a second terminal:

```bash
npm test         # fires 10 rapid requests at /api/data
```

Expected output — burst of 5 succeed, then throttling kicks in:

```
Request 1: status 200, remaining=4
Request 2: status 200, remaining=3
Request 3: status 200, remaining=2
Request 4: status 200, remaining=1
Request 5: status 200, remaining=0
Request 6: status 429, remaining=0, retry-after=1s
Request 7: status 429, remaining=0, retry-after=1s
...
```

Wait a few seconds (tokens refill at 1/sec) and run `npm test` again —
you'll see the bucket has partially or fully recovered, depending on how
long you waited.

Try `curl http://localhost:3000/api/unlimited` repeatedly alongside it —
that route has no limiter attached at all, as a control for comparison.

## Reference

Based on [_System Design Interview Vol. 1_, Ch. 5 — Design A Rate
Limiter](https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter)
by Alex Xu.
