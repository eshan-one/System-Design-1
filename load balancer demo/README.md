# Load balancer demo

A minimal round-robin load balancer with health checks and failover — built
to make the load balancing, horizontal scaling, and stateless web tier
sections of *System Design Interview Vol. 1* (Ch. 1: Scale from Zero to
Millions of Users) concrete, not just theoretical.

No database, no CRUD — just three interchangeable backend servers and a
load balancer routing traffic between them.

```mermaid
flowchart LR
    Client -->|round robin| LB[Load balancer]
    LB --> S1[Backend 4001]
    LB --> S2[Backend 4002]
    LB --> S3[Backend 4003]
```

## What it demonstrates

- **Horizontal scaling** — three identical backend servers instead of one bigger one
- **Load balancing** — round-robin distribution across the healthy pool
- **Health checks + failover** — a dead backend is polled every 3s and
  dropped from rotation automatically; a recovered one rejoins
- **Stateless web tier** — no session or request state lives on any one
  backend, so any server can handle any request

## Run it

Requires Node 18+ (uses the built-in `fetch`).

Open four terminals:

```bash
npm run backend1   # node backend.js 4001
npm run backend2   # node backend.js 4002
npm run backend3   # node backend.js 4003
npm run lb         # node load-balancer.js
```

Then hit the load balancer repeatedly:

```bash
curl localhost:3000
curl localhost:3000
curl localhost:3000
```

Watch `handledBy` rotate across `server-4001`, `server-4002`, `server-4003`.

### Try failover

Kill one of the backend terminals (Ctrl+C), then keep curling
`localhost:3000`. Within 3 seconds the load balancer's next health check
detects the dead server and stops routing to it — no errors on the client
side, no manual intervention.

Bring the backend back up and it rejoins the rotation on the next health
check.

## Reference

Based on the load balancer, horizontal scaling, and stateless architecture
sections of [*System Design Interview Vol. 1*, Ch. 1 — Scale From Zero To
Millions Of Users](https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users)
by Alex Xu.
