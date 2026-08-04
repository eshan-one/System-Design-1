function createRateLimiter({ capacity, refillRate }) {
  const buckets = new Map(); // clientId -> { tokens, lastRefill }

  function getBucket(clientId) {
    if (!buckets.has(clientId)) {
      buckets.set(clientId, { tokens: capacity, lastRefill: Date.now() });
    }
    return buckets.get(clientId);
  }

  return function rateLimiterMiddleware(req, res, next) {
    const clientId = req.ip;
    const bucket = getBucket(clientId);

    const now = Date.now();
    const elapsedSeconds = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(
      capacity,
      bucket.tokens + elapsedSeconds * refillRate,
    );
    bucket.lastRefill = now;

    res.set("X-Ratelimit-Limit", String(capacity));

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      res.set("X-Ratelimit-Remaining", String(Math.floor(bucket.tokens)));
      return next();
    }

    const secondsUntilNextToken = Math.ceil((1 - bucket.tokens) / refillRate);
    res.set("X-Ratelimit-Remaining", "0");
    res.set("X-Ratelimit-Retry-After", String(secondsUntilNextToken));
    return res.status(429).json({ error: "Too many requests" });
  };
}

module.exports = { createRateLimiter };
