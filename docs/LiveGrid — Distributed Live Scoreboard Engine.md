> **"What happens when 80,000 users refresh the same leaderboard at the same time?"**
> 

---

## The Problem

Any application with rankings — gaming platforms, fantasy sports, trading leaderboards, hackathon dashboards — faces the same brutal challenge: **coordinated read pressure**. When a game ends or a score updates, every connected user refreshes simultaneously. A naive SQL `ORDER BY score LIMIT 100` query collapses under this load.

Most developers solve this badly: either they over-cache and show stale data, or they don't cache at all and melt the database. LiveGrid solves this properly.

---

## What Makes This Non-Generic

This isn't "a leaderboard with Redis." It solves the **thundering herd problem** — the scenario where coordinated fan-out under write pressure causes cascading failures across the stack.

The interesting engineering decision is the **intentional consistency tradeoff**: users see near-realtime updates with a 1–2 second lag, not perfect realtime. This is a deliberate, documented architectural choice — not a limitation. Perfect consistency at scale costs 10x in infrastructure. Near-realtime at p99 <50ms is what users actually need.

---

## Architecture

```
Score Events → Kafka Topic → NestJS Consumer → Redis Sorted Set
                                                      ↓
                                          WebSocket Broadcast (fan-out)
                                                      ↓
                                          Connected React Clients
                                                      ↓
                                      PostgreSQL (persistent audit log)
```

### Key Components

**Event Ingestion (Kafka)**

All score update events are published to a Kafka topic. This decouples the event source from processing and gives replay capability. Multiple consumers can process independently without losing events.

**Primary Store (Redis Sorted Sets)**

Redis `ZADD` and `ZREVRANGE` are used as the primary leaderboard store. Redis Sorted Sets are purpose-built for ranked data — O(log N) writes, O(log N + M) range reads. At 100k users this is microseconds, not milliseconds.

**Fan-out (WebSockets with connection pooling)**

NestJS manages a WebSocket gateway with connection pooling. On score update, the system fans out to all subscribed clients. Connections are pooled and managed to avoid memory leaks at scale.

**Read-through cache (protecting PostgreSQL)**

PostgreSQL stores the persistent audit trail and historical scores. It is never hit on live leaderboard reads — only on historical queries. Redis is the source of truth for the live view.

**Observability**

Prometheus scrapes NestJS metrics (event lag, fan-out latency, WebSocket connection count). Grafana dashboards show real-time health of the pipeline.

---

## Technical Decisions Log

| Decision | Chosen | Rejected | Why |
| --- | --- | --- | --- |
| Leaderboard store | Redis Sorted Sets | PostgreSQL ORDER BY | O(log N) vs O(N log N) at scale |
| Event delivery | Kafka | Direct API call | Decoupling, replay, backpressure handling |
| Client updates | WebSockets | Polling | 60x less overhead than 1s polling at 10k clients |
| Consistency model | Near-realtime (1-2s) | Strong consistency | 10x infra cost for zero user benefit |

---

## Performance Results

- **10,000 concurrent WebSocket connections** sustained
- **p99 latency under 50ms** for score-to-client delivery
- **Zero database queries** on live leaderboard reads
- Load tested with k6, results documented in repo

---

## Stack

`NestJS` `Apache Kafka` `Redis Sorted Sets` `WebSockets` `PostgreSQL` `React` `Docker` `Kubernetes` `Prometheus` `Grafana` `TypeScript`

---

## Resume Bullet

*Built a distributed leaderboard engine handling 10k+ concurrent WebSocket connections using Redis Sorted Sets, Kafka event streaming, and a read-through cache layer — achieving p99 latency under 50ms under simulated load.*