# Back-of-the-envelope calculator

A small, dependency-free Node.js tool for practicing the estimation math from
*System Design Interview Vol. 1*, Ch. 2 — Back-of-the-Envelope Estimation:
DAU, QPS, peak QPS, and storage, derived from a handful of assumptions
instead of memorized numbers.

```mermaid
flowchart LR
    P["App profile\n(MAU, daily active %,\nactions/day, media %,\navg size, retention)"] --> D[calculateDAU]
    D --> Q[calculateQPS]
    Q --> PK[calculatePeakQPS]
    D --> S[calculateStorage]
```

## How it's built (Steps 1–6)

1. **Power-of-two table** — KB/MB/GB/TB/PB as plain constants, so every
   storage number reduces to the same units.
2. **`calculateDAU(mau, dailyActivePercent)`** — monthly active users to
   daily active users.
3. **`calculateQPS(dau, actionsPerUserPerDay)`** — total daily actions
   divided by seconds in a day.
4. **`calculatePeakQPS(qps)`** — QPS × 2, the book's standard peak
   multiplier.
5. **`calculateStorage(...)`** — daily storage, then projected across a
   retention period.
6. **Validation** — every function was checked against the book's own
   Twitter example (300M MAU, 50% daily active, 2 tweets/day, 10% media,
   1 MB avg) before trusting it on anything else.

## Step 7 — making it reusable

Steps 1–6 hardcoded one product's numbers into the script. Step 7 splits
that into two pieces:

- **`estimate.js`** exports pure functions plus one `estimate(profile)`
  function that runs the full pipeline for *any* profile object.
- **`profiles.js`** holds a plain array of app assumptions — no logic, just
  data. Adding a new app means adding an object, not touching the math.
- **`run.js`** loops over every profile and prints the results as a table.

```js
// the shape every profile follows
{
  name: 'Instagram',
  mau: 2_000_000_000,
  dailyActivePercent: 0.40,
  actionsPerUserPerDay: 4,
  mediaPercent: 0.50,
  avgMediaSizeBytes: 2_000_000,
  retentionYears: 5,
}
```

This is the actual interview skill: plugging *different* assumptions into
the *same* formula quickly, not re-deriving the math each time.

## Run it

```bash
node run.js
```

## Worked examples

MAU figures are anchored to approximate public 2026 numbers; daily-active
%, actions/day, and media assumptions are illustrative for this exercise —
same caveat the book itself gives for its Twitter numbers, which aren't
real Twitter data either.

| App | MAU | Daily active % | Action modeled | DAU | QPS | Peak QPS | Storage (5 yr) |
|---|---|---|---|---|---|---|---|
| Twitter *(book example)* | 300M | 50% | tweets/day (2) | 150M | ~3,472 | ~6,944 | ~54.8 PB |
| Instagram | 2B | 40% | posts/stories/reels (4/day) | 800M | ~37K | ~74K | ~5.84 EB |
| WhatsApp | 3B | 75% | messages sent (40/day) | 2.25B | ~1.04M | ~2.08M | ~821 PB *(1 yr retention)* |
| YouTube — views | 2.5B | 40% | video views (5/day) | 1B | ~57.9K | ~115.7K | — |
| YouTube — uploads | 2.5B | 40% | videos uploaded (~0.1% of DAU) | 1B | ~12 | ~23 | ~547.5 PB |
| LinkedIn | 1.3B | 25% | feed interactions (3/day) | 325M | ~11.3K | ~22.6K | ~26.7 PB |
| Gmail | 1.8B | 60% | emails sent (10/day) | 1.08B | ~125K | ~250K | ~788.4 PB |
| Google Maps | 2B | 35% | searches/navigation (4/day) | 700M | ~32.4K | ~64.8K | — *(tile/imagery data, not user-driven)* |
| Swiggy | 15.1M | 15% | browsing + orders (8/day) | 2.27M | ~210 | ~419 | ~10 TB |

### What the spread teaches

- **Twitter's numbers match the book almost exactly** (~3,472 vs. the
  book's ~3,500; ~54.8 PB vs. ~55 PB) — that's the calculator validating
  itself against a known-correct answer before trusting it elsewhere.
- **Same formula, wildly different outcomes.** WhatsApp's message volume
  pushes QPS into the millions; Swiggy's occasional-use pattern keeps it
  in the low hundreds. The formula didn't change — the assumptions did.
- **Not every action needs a storage estimate.** Google Maps' storage
  story is dominated by static map tile and satellite imagery, not user
  actions — a reminder that the DAU × action × size formula only applies
  when users are the ones generating the stored data.
- **QPS and storage can need different "actions."** YouTube views drive
  QPS; YouTube uploads drive storage. Reusing one action for both (like
  the Twitter example does, where a tweet is both the QPS driver and the
  storage driver) is a simplification that doesn't hold for every product.
- **Scale varies by orders of magnitude, and that's the point.** Swiggy's
  ~10 TB over 5 years and Instagram's ~5.84 EB are both "correct" answers
  for their respective products — the estimation process is what matters,
  not hitting a specific number.

## Reference

Based on [*System Design Interview Vol. 1*, Ch. 2 — Back-of-the-Envelope
Estimation](https://bytebytego.com/courses/system-design-interview/back-of-the-envelope-estimation)
by Alex Xu.
